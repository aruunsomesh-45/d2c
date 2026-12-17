import { test, expect } from '@playwright/test';

test('product loop stays filled when swiping either way and resizing', async ({page}, info) => {
  await page.addInitScript(()=>sessionStorage.setItem('juztmirrors_lead_dismissed','true'));
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const track = page.locator('.product-loop-track');
  await expect.poll(()=>track.evaluate(t=>t.parentElement!.scrollLeft)).toBeGreaterThan(0);
  await track.evaluate(t=>t.scrollIntoView({block:'center',inline:'nearest'}));
  const mobile = info.project.name === 'mobile';
  for (const width of mobile ? [320,390,430] : [1440]) {
    await page.setViewportSize({width,height:844});
    const result = await track.evaluate(async t=>{
      const view = t.parentElement!;
      const cards = Array.from(t.children);
      const rect = (i:number)=>cards[i].getBoundingClientRect();
      const wait = ()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
      await wait();
      const span = rect(cards.length/3).left-rect(0).left;
      const gap = parseFloat(getComputedStyle(t).columnGap);
      const tops = cards.map(c=>c.querySelector('h3')!.getBoundingClientRect().top);
      let largest = 0;
      for (const fraction of [1,0.51,0.48,0.1,1.1,1.49,1.52,1.94,1]) {
        view.scrollLeft = span*fraction;
        await wait();
        const visible = cards.map(c=>c.getBoundingClientRect()).filter(r=>r.right>0 && r.left<view.clientWidth);
        largest = Math.max(largest,visible[0].left,view.clientWidth-visible.at(-1)!.right,
          ...visible.slice(1).map((r,i)=>r.left-visible[i].right));
      }
      return {gap,largest,offset:Math.max(...tops)-Math.min(...tops),
        first:rect(cards.length/3).left,overflow:document.documentElement.scrollWidth-innerWidth};
    });
    expect(result.offset).toBeLessThan(1);
    expect(result.largest).toBeLessThanOrEqual(result.gap+1);
    expect(Math.abs(result.first-16)).toBeLessThan(1);
    expect(result.overflow).toBeLessThanOrEqual(1);
    if (width === 390) {
      await page.locator('#collection').evaluate(section=>{
        window.scrollBy(0,section.getBoundingClientRect().top-100);
      });
      await page.locator('#collection').screenshot({path:info.outputPath('carousel.png')});
    }
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await track.evaluate(t=>t.scrollIntoView({block:'center',inline:'nearest'}));
  const start = await track.evaluate(t=>t.parentElement!.scrollLeft);
  await expect.poll(()=>track.evaluate(t=>t.parentElement!.scrollLeft)).toBeGreaterThan(start+5);
});
