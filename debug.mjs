import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('console', msg => {
    if(msg.type() === 'error') {
       console.log('BROWSER ERROR:', msg.text());
    }
  });

  page.on('pageerror', err => {
    console.log('PAGE ERROR STR:', err.toString());
  });

  await page.goto('http://localhost:5173/login');
  
  await page.type('input[type="email"]', 'test@test.c');
  await page.type('input[type="password"]', 'password');
  await page.click('button[type="submit"]');
  
  await page.waitForNavigation();
  
  console.log('Navigating to analytics...');
  await page.goto('http://localhost:5173/analytics');
  
  await new Promise(r => setTimeout(r, 3000));
  
  await browser.close();
})();
