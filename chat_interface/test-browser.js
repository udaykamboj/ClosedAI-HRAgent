const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.error('BROWSER ERROR:', err));
  await page.goto('http://localhost:3000');
  console.log('Navigated to localhost:3000');
  await page.waitForTimeout(5000);
  await browser.close();
})();
