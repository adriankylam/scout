// Extra smoke checks for Scout: a guide page renders with its side
// navigation, search finds pages, and the phone menu opens.
export default async function (page, { name, colorScheme, fail }) {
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
