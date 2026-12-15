import { test, expect, type Page } from '@playwright/test';

async function visit(page: Page, path: string) {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  expect(response?.status()).toBe(200);
  await page.waitForFunction(() => localStorage.getItem('juztmirrors_cart') !== null, undefined, {timeout:30000});
  await expect(page.locator('form[aria-busy=true]')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/Application error:|This page could not be found/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2);
}

test.beforeEach(async ({ page }) => {
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://127.0.0.1:3000' && !['cdn.shopify.com','images.unsplash.com'].includes(url.hostname)) return route.abort();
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
  await expect(page.getByText('Checkout Email')).toHaveCount(0);
  await page.getByPlaceholder('#1001').fill('#1005');
  await page.getByRole('button',{name:/Find & Track Order/i}).click();
  await expect(page.getByText('Order received',{exact:true})).toBeVisible({timeout:30000});
  await page.getByRole('link',{name:'Track with AWB'}).click();
  await page.getByLabel('Tracking number (AWB)').fill('SFDEMO1043');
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
  const dialog=page.getByRole('dialog',{name:/Unlock/i});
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
