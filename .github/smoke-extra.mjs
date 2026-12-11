// Extra smoke checks for Scout: a guide page renders with its side
// navigation, search finds pages, the phone menu opens, and the app switcher
// sits in the top-right corner, and the Scout icon + name link to all guides
// (no GitHub link in the header).
export default async function (page, { name, colorScheme, fail }) {
  const apps = await page.locator('.mini-apps > summary').boundingBox();
  if (!apps || Math.round(apps.y) !== 14 || Math.round(page.viewportSize().width - apps.x - apps.width) !== 8) fail(`app switcher is not in the top-right corner (${JSON.stringify(apps)})`);
  const icon = page.locator('.brand img.mini-brand-icon');
  if (!(await icon.isVisible())) fail('the Scout icon is not shown beside the name');
  else if (!(await icon.evaluate((img) => img.complete && img.naturalWidth > 0))) fail('the Scout icon did not load');
  if ((await page.locator('.brand').getAttribute('href')) !== '/') fail('the Scout icon + name should link to all guides');
  if (await page.locator('a[href*="github.com/adriankylam"]').count()) fail('the page still links to the GitHub repo');
  if (colorScheme !== 'light') return;
  const base = page.url().replace(/\/$/, '');
  await page.goto(base + '/18f/content-guide/our-style/active-voice/', { waitUntil: 'networkidle' });
  if ((await page.locator('h1').textContent()).trim() !== 'Active voice') fail('guide page title is wrong');
  if (!(await page.locator('.side [aria-current="page"]').count())) fail('side navigation does not mark the current page');
  if (name === 'desktop') {
    await page.keyboard.press('/');
    await page.keyboard.type('plain language');
    await page.waitForSelector('.results a', { timeout: 5000 }).catch(() => fail('search showed no results'));
    const first = (await page.locator('.results strong').first().textContent()) || '';
    if (!/plain language/i.test(first)) fail(`search's first result was "${first}"`);
    await page.keyboard.press('Enter');
    await page.waitForURL(/plain-language/, { timeout: 5000 }).catch(() => fail('Enter did not open the first result'));
  } else {
    await page.click('[data-menu]');
    await page.waitForTimeout(300);
    const x = await page.locator('#side').evaluate((el) => el.getBoundingClientRect().left);
    if (x < -5) fail('phone menu did not open');
  }
}
