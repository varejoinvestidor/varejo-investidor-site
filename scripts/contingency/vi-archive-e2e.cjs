const {chromium}=require(process.cwd()+'/node_modules/playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--renderer-process-limit=1']});
 try {
  const paths=process.argv.slice(2);
  for (const [theme,width] of [['light',390],['dark',390],['light',1366],['dark',1366]]) {
    const c=await browser.newContext({viewport:{width,height:1000},reducedMotion:'reduce'});
    await c.addInitScript(t=>localStorage.setItem('varejo_site_theme',t),theme);
    const p=await c.newPage();
    let n=0;
    for (const slug of paths) {
      const response=await p.goto(`http://127.0.0.1:3197${slug}`,{timeout:100000,waitUntil:'load'});
      assert.equal(response.status(),200,slug);
      await p.waitForSelector('.vi-article-archive'); await p.waitForTimeout(450);
      assert.equal(await p.locator('html').getAttribute('data-site-theme'),theme);
      const figure=p.locator('[data-market-scene-slug=archive]').first();
      const buttons=figure.locator('button');
      assert.ok(await buttons.count()>=2,slug);
      await buttons.nth(1).click();
      assert.equal(await buttons.nth(1).getAttribute('aria-pressed'),'true');
      assert.equal(await buttons.first().getAttribute('aria-pressed'),'false');
      assert.ok(await figure.locator('dl dt').count()>=2);
      const layout=await p.evaluate(()=>({w:document.documentElement.scrollWidth,inner:innerWidth,main:getComputedStyle(document.querySelector('main')).backgroundColor,p:getComputedStyle(document.querySelector('.insight-prose > p')).color,scene:getComputedStyle(document.querySelector('[data-market-scene-slug=archive]')).backgroundColor}));
      assert.ok(layout.w<=width+1,JSON.stringify(layout));
      await p.locator('.vi-archive-cover img').scrollIntoViewIfNeeded();
      await p.locator('.vi-archive-cover img').evaluate(async (i)=>{if(!i.complete||!i.naturalWidth) await i.decode()});
      const image=await p.locator('.vi-archive-cover img').getAttribute('src');
      if(theme==='dark') assert.ok(image.includes('-dark.webp'),image);
      await figure.scrollIntoViewIfNeeded();
      if(n===0) await p.screenshot({path:`/tmp/vi-archive-${theme}-${width}.jpg`,quality:76});
      console.log(theme,width,slug,layout,await p.locator('main').getAttribute('lang'));
      n++;
    }
    await c.close();
  }
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
