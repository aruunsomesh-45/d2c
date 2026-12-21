import { test, expect, type Page } from '@playwright/test';

async function visit(page: Page, path: string) {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  await page.waitForFunction(() => localStorage.getItem('juztmirrors_cart') !== null, undefined, {timeout:30000});
  await expect(page.locator('form[aria-busy=true]')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/Application error:|This page could not be found/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
}

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== baseURL && !['cdn.shopify.com','images.unsplash.com'].includes(url.hostname)) return route.abort();
    if (route.request().method() !== 'GET' && url.pathname !== '/api/track/order') return route.abort();
    return route.continue();
  });
  await page.addLocatorHandler(page.getByRole('button', { name: 'Close modal' }), async button => button.click());
});

for (const path of ['/', '/collections/all','/about','/blogs','/contact','/checkout',
  '/pages/privacy-policy','/pages/refund-policy','/pages/shipping-policy','/pages/terms-of-service']) {
  test('renders '+path, async ({page}) => { await visit(page,path); });
}

test('order status and delivery timeline', async ({page}) => {
  await visit(page,'/orders');
  await expect(page.getByLabel(/Checkout email/i)).toBeVisible();
  await page.getByPlaceholder('#1001').fill('#1005');
  await page.getByRole('button',{name:/Find & Track Order/i}).click();
  await expect(page.getByText('Order received',{exact:true})).toBeVisible({timeout:30000});
  await page.getByRole('link',{name:'Track with AWB'}).click();
  await page.getByLabel('Tracking number (AWB)').fill('JMDEMO1043');
  await page.getByRole('button',{name:'Track shipment',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Out for delivery',exact:true}).first()).toBeVisible();
  await expect(page.locator('#delivery-timeline')).toBeVisible();
  await expect(page.locator('#shipment-map')).toBeVisible();
});

test('shop, change quantity, apply one coupon, pay and verify', async ({page}) => {
  const codes = ['SAVE10','JUZT20','MIRROR30'];
  await page.route('**/api/offers',r=>r.fulfill({json:{offers:codes.map(code=>({code,label:'Test offer'}))}}));
  await page.route('**/api/discount/check',r=>{
    const {code}=r.request().postDataJSON();
    return r.fulfill({json:{valid:codes.includes(code),code,totalPaise:90000,savingPaise:10000}});
  });
  await page.route('**/magic-checkout.js',r=>r.fulfill({contentType:'application/javascript',body:
    'window.Razorpay=class {constructor(o){this.o=o}on(){}open(){this.o.handler({razorpay_order_id:this.o.order_id,razorpay_payment_id:"pay_demo",razorpay_signature:"fixture"})}}'}));
  await page.route('**/api/razorpay/order',r=>r.fulfill({json:{keyId:'rzp_test_fixture',amount:90000,currency:'INR',orderId:'order_demo'}}));
  await page.route('**/api/razorpay/verify',r=>r.fulfill({json:{verified:true,orderName:'#TEST1043'}}));
  await visit(page,'/collections/all');
  await page.locator('a[href="/products/diet-coke-mirror"]:visible').first().click();
  await page.getByRole('button',{name:'Add to cart',exact:true}).first().click();
  await page.getByRole('button',{name:'Increase quantity'}).last().click();
  await expect(page.getByText('2 items',{exact:true}).first()).toBeVisible();
  await page.getByRole('button',{name:'Decrease quantity'}).last().click();
  await page.getByRole('button',{name:/proceed to checkout/i}).click();
  await expect(page).toHaveURL(/checkout/);
  await expect(page.getByRole('button',{name:/Apply code/})).toHaveCount(3);
  await page.getByRole('button',{name:/Apply code SAVE10/}).click();
  await expect(page.getByText('SAVE10',{exact:true}).first()).toBeVisible();
  await page.getByRole('button',{name:'Remove',exact:true}).click();
  await page.getByRole('button',{name:/Apply code JUZT20/}).click();
  const order=page.waitForRequest('**/api/razorpay/order');
  await page.getByRole('button',{name:/Pay securely/i}).click();
  expect((await order).postDataJSON()).toMatchObject({discountCode:'JUZT20',items:[{quantity:1}]});
  await expect(page.locator('dd').filter({hasText:'#TEST1043'})).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>localStorage.getItem('juztmirrors_cart'))).toBe('[]');
});

test('custom quote validates phone, submits and resets', async ({ page }) => {
  await page.route('**/api/contact', r=>r.fulfill({json:{success:true}}));
  await visit(page,'/contact');
  await page.getByPlaceholder('yourname@domain.com').fill('qa@example.org');
  const phone=page.getByPlaceholder('+91 98765 43210',{exact:true}).first();
  await phone.fill('123');
  await page.getByPlaceholder(/Describe size/).fill('Test round mirror');
  const submit=page.getByRole('button',{name:'Request Custom Quote'});
  await submit.click();
  await expect(page.getByText(/valid 10-digit/)).toBeVisible();
  await phone.fill('9876543210');
  const sent=page.waitForRequest('**/api/contact');
  await submit.click();
  expect((await sent).postDataJSON()).toMatchObject({source:'custom-quote',email:'qa@example.org'});
  await page.getByRole('button',{name:'Submit another inquiry'}).click();
  await expect(page.getByPlaceholder('yourname@domain.com')).toHaveValue('');
});

test('interrupted verification keeps cart and blocks a second payment', async ({page})=>{
  await page.addInitScript(()=> localStorage.setItem('juztmirrors_cart',JSON.stringify([{
    variantId:'gid://shopify/ProductVariant/42', title:'Test mirror', quantity:1, price:1000,
  }])));
  await page.route('**/api/offers',r=>r.fulfill({status:503,json:{offers:[]}}));
  await page.route('**/magic-checkout.js',r=>r.fulfill({contentType:'application/javascript',body:
    'window.Razorpay=class {constructor(o){this.o=o}on(){}open(){this.o.handler({razorpay_payment_id:"pay_interrupted"})}}'}));
  await page.route('**/api/razorpay/order',r=>r.fulfill({json:{keyId:'rzp_test_fixture',amount:100000,currency:'INR',orderId:'order_demo'}}));
  await page.route('**/api/razorpay/verify',r=>r.abort());
  await visit(page,'/checkout');
  await expect(page.getByText(/Offers are temporarily unavailable/)).toBeVisible();
  await page.getByRole('button',{name:/Pay securely/i}).click();
  await expect(page.getByText(/pay_interrupted/)).toBeVisible();
  await expect(page.getByRole('button',{name:/payment needs confirmation/i})).toBeDisabled();
  await expect(page.getByText('Test mirror',{exact:true}).first()).toBeVisible();
});
test('welcome voucher can be claimed without sending a live lead', async ({page}) => {
  await page.removeLocatorHandler(page.getByRole('button',{name:'Close modal'}));
  await page.route('**/api/contact',r=>r.fulfill({json:{success:true,couponCode:'WELCOME10-FIXTURE'}}));
  await visit(page,'/');
  const dialog=page.getByRole('dialog',{name:/10% Off Your First Mirror/i});
  await expect(dialog).toBeVisible({timeout:25000});
  await dialog.getByPlaceholder('e.g. Maya Roy').fill('QA Visitor');
  await dialog.getByPlaceholder('e.g. maya@studio.com').fill('qa@example.org');
  await dialog.getByRole('button',{name:/CLAIM MY/}).click();
  await expect(page.getByRole('dialog',{name:/Voucher is Ready/i}).getByText('WELCOME10-FIXTURE',{exact:true})).toBeVisible();
});

test('search by product title, sort and clear a missing result', async ({page})=>{
  await visit(page,'/');
  const search = async (value:string) => {
    await page.getByRole('button',{name:'Search mirror collection'}).click();
    const field=page.getByRole('textbox',{name:'Search products'});
    await field.fill(value);
    await field.press('Enter');
    await expect(page.getByRole('heading',{name:new RegExp('Results for .*'+value)})).toBeVisible({timeout:30000});
  };
  await search('Diet Coke');
  await expect(page.locator('a[href="/products/diet-coke-mirror"]:visible').first()).toBeVisible();
  const sort=page.locator('select:visible').first();
  await sort.selectOption('price-asc');
  await expect(sort).toHaveValue('price-asc');
  await search('zzunmatched9988');
  await expect(page.getByText(/No matches\. Try another/)).toBeVisible();
  await page.locator('a[href="/collections/all"]:visible').filter({hasText:/all/i}).first().click();
  await expect(page).toHaveURL(/collections\/all$/);
});
test('featured mirror order matches on home and collections', async ({page}) => {
  const expected = ['diet-coke-mirror','instagram-custom-mirror','custom-quote-convex-mirror',
    'the-weeknd-artist-edition-convex-mirror','bts-artist-edition-convex-mirror',
    'sabrina-carpenter-artist-edition-convex-mirror','classic-convex-mirror'];
  for (const path of ['/', '/collections/all']) {
    await visit(page,path);
    const categories = ['beverage-silhouettes','the-custom-edit','on-repeat-artist-edition','convex-selfie'];
    const tiles = page.locator((path === '/' ? '#collections ' : 'main ')+'a[href^="/collections/"]');
    const tabs = await tiles.evaluateAll(links => links.map(a=>a.getAttribute('href')!.split('/').pop()));
    expect([...new Set(tabs.filter(h=>categories.includes(h!)))]).toEqual(categories);
    const cards = page.locator((path === '/' ? '#collection ' : '')+'a[aria-label^="View "][href^="/products/"]');
    const handles = await cards.evaluateAll(links => links.map(a => a.getAttribute('href')!.split('/').pop()));
    expect([...new Set(handles)].filter(h => expected.includes(h!))).toEqual(expected);
  }
});

const avatarPng = 'iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAIAAAD8GO2jAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAANklEQVRIie3WuQkAQAwDwem/aV0VhgsWnAuMnjVOTwJ6kVy0gqaqWG2qwVmTKaoQeAkdfU3XDzLD/C7nwdQVAAAAAElFTkSuQmCC';
test('Instagram photo upload completes the design without repeating a failed photo request',async({page})=>{
  let calls=0;
  await page.route('**/api/custom-mirror/profile',r=>{
    calls++;
    return r.fulfill({json:{username:'studio',url:'https://www.instagram.com/studio/',logo:''}});
  });
  await page.route('**/api/custom-mirror/design',r=>r.fulfill({json:{ok:true,designId:'des_'+'b'.repeat(32)}}));
  await visit(page,'/products/instagram-custom-mirror');
  await expect(page.getByText(/Only public Instagram accounts work/)).toBeVisible();
  await page.getByLabel('Instagram link',{exact:true}).fill('https://instagram.com/studio/');
  const generate=page.getByRole('button',{name:'Generate Mirror',exact:true});
  await generate.click();
  await page.getByLabel('Upload your Instagram profile photo').setInputFiles({
    name:'avatar.png',mimeType:'image/png',
    buffer:Buffer.from(avatarPng,'base64')
  });
  await expect(page.getByText(/Photo ready/)).toBeVisible();
  await generate.click();
  await expect(page.getByRole('button',{name:'Mirror saved',exact:true})).toBeVisible();
  expect(calls).toBe(1);
});

test('Instagram artwork survives cart and checkout reload', async ({page}) => {
  const integration = process.env.JM_TEST_GENERATION === '1';
  let designId = 'des_'+'a'.repeat(32);
  let saves = 0;
  const designPath = '/api/custom-mirror/design/'+designId+'?sig=fixture';
  let png: Buffer | undefined;
  if (integration) await page.route('**/api/custom-mirror/profile', r => r.continue());
  else await page.route('**/api/custom-mirror/profile', r => r.fulfill({json:{
    username:'studio',url:'https://www.instagram.com/studio/',
    logo:'data:image/png;base64,'+avatarPng
  }}));
  await page.route('**/api/custom-mirror/design', async r => {
    saves++;
    const body = r.request().postDataBuffer()!;
    expect(body.includes(Buffer.from('"generated":true'))).toBe(true);
    const start = body.indexOf(Buffer.from('89504e470d0a1a0a','hex'));
    const end = body.indexOf(Buffer.from('49454e44ae426082','hex'),start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    png = body.subarray(start,end+8);
    if (integration) return r.continue();
    await r.fulfill({json:{ok:true,designId,designPath,designUrl:'https://www.juztmirrors.in'+designPath}});
  });
  if (!integration) await page.route('**/api/custom-mirror/design/*', r => r.fulfill({contentType:'image/png',body:png}));
  await visit(page,'/products/instagram-custom-mirror');
  const link = page.getByLabel('Instagram link',{exact:true});
  await link.fill('https://example.com/invalid');
  const generate = page.getByRole('button',{name:'Generate Mirror',exact:true});
  await generate.click();
  await expect(page.getByText('Paste an Instagram profile, post or reel link.')).toBeVisible();
  await link.fill('@studio');
  await generate.click();
  await expect(page.getByText('Paste an Instagram profile, post or reel link.')).toBeVisible();
  await link.fill(integration ? 'https://www.instagram.com/juztmirrors/' : 'https://www.instagram.com/studio/');
  await page.getByLabel('Your caption (optional)').fill('Sunday in Chennai');
  await expect(page.locator('svg text').filter({hasText:'Sunday in Chennai'})).toBeVisible();
  await expect(page.getByLabel(/Save my Instagram ID/)).toHaveCount(0);
  await expect(page.locator('#mirror-note')).toContainText('Instagram ID and link');
  expect(saves).toBe(0);
  const upload = page.waitForResponse('**/api/custom-mirror/design');
  await generate.click();
  await expect(page.locator('svg[aria-label="Instagram mirror with clear centre"] image')).toHaveCount(2,{timeout:30000});
  const result = await (await upload).json();
  expect(result.ok, result.error).toBe(true);
  designId = result.designId;
  if (integration) {
    expect(designId).toMatch(/^des_a17f01/);
    const file = await page.request.get(result.designPath);
    expect(file.status()).toBe(200);
    expect((await file.body()).equals(png!)).toBe(true);
    // The header avatar must be rasterized in the print file, not only in the on-screen SVG.
    const colors = await page.evaluate(async path=>{
      const img = new Image();
      img.src = path;
      await img.decode();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img,198,516,180,180,0,0,64,64);
      return new Set(new Uint32Array(ctx.getImageData(0,0,64,64).data.buffer)).size;
    },result.designPath);
    expect(colors).toBeGreaterThan(10);
    expect((await page.request.get(result.designPath+'x')).status()).toBe(403);
    expect.soft(result.recorded,'Sheets acknowledgement').toBe(true);
  }
  await expect(page.getByRole('button',{name:'Mirror saved',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Add to cart',exact:true}).first().click();
  const preview = page.locator('img[src*="'+designId+'"]:visible').first();
  const check = async () => {
    await expect(preview).toBeVisible();
    await expect.poll(()=>preview.evaluate((img:HTMLImageElement)=>[img.naturalWidth,img.naturalHeight])).toEqual([2400,4800]);
  };
  await check();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('juztmirrors_cart')!)[0].customAttributes))
    .toContainEqual({key:'Caption',value:'Sunday in Chennai'});
  await page.getByRole('button',{name:/proceed to checkout/i}).click();
  await expect(page).toHaveURL(/checkout/);
  await check();
  await page.reload();
  await check();
  expect(saves).toBe(1);
  await page.route('**/magic-checkout.js',r=>r.fulfill({contentType:'application/javascript',body:
    'window.Razorpay=class {on(){}open(){}}'}));
  await page.route('**/api/razorpay/order',r=>r.fulfill({json:{keyId:'rzp_test_fixture',amount:100000,currency:'INR',orderId:'order_demo'}}));
  const request = page.waitForRequest('**/api/razorpay/order');
  await page.getByRole('button',{name:/Pay securely/i}).click();
  expect((await request).postDataJSON().items[0].attributes).toEqual(expect.arrayContaining([
    {key:'Print Design ID',value:designId},{key:'Print Design URL',value:result.designUrl}
  ]));
});

test('public Instagram photos render in both portrait slots and the exported PNG', async ({page})=>{
  test.skip(process.env.JM_PUBLIC_PHOTOS !== '1','Requires public Instagram access');
  test.setTimeout(180000);
  await page.route('**/api/custom-mirror/profile',r=>r.continue());
  let artwork = '';
  await page.route('**/api/custom-mirror/design',async r=>{
    const body = r.request().postDataBuffer()!;
    const start = body.indexOf(Buffer.from('89504e470d0a1a0a','hex'));
    const end = body.indexOf(Buffer.from('49454e44ae426082','hex'),start);
    artwork = body.subarray(start,end+8).toString('base64');
    await r.fulfill({json:{ok:true,designId:'des_'+'a'.repeat(32),recorded:true}});
  });
  await visit(page,'/products/instagram-custom-mirror');
  for (const name of ['juztmirrors','instagram','nike','sabrinacarpenter','theweeknd','adidasindia']) {
    await page.getByLabel('Instagram link',{exact:true}).fill('https://www.instagram.com/'+name+'/?igsh=sample');
    artwork = '';
    await page.getByRole('button',{name:'Generate Mirror',exact:true}).click();
    await expect(page.getByRole('button',{name:'Mirror saved',exact:true}),name).toBeVisible({timeout:30000});
    const portraits = page.locator('svg[aria-label="Instagram mirror with clear centre"] image');
    await expect(portraits).toHaveCount(2);
    await expect(portraits.first()).toBeVisible();
    await expect(portraits.last()).toBeVisible();
    const colors = await page.evaluate(async png=>{
      const img = new Image();
      img.src = 'data:image/png;base64,'+png;
      await img.decode();
      const ctx = document.createElement('canvas').getContext('2d')!;
      return [[48,101],[364,766]].map(([x,y])=>{
        ctx.drawImage(img,x*6-60,y*6-60,120,120,0,0,64,64);
        return new Set(new Uint32Array(ctx.getImageData(0,0,64,64).data.buffer)).size;
      });
    },artwork);
    expect(Math.min(...colors),name).toBeGreaterThan(10);
  }
});
