import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

for (const width of [390, 1280]) {
  test(`search and responsive contents remain accessible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/XP8/boot-chain/');
    const open = page.getByRole('button', { name: 'Search', exact: true });
    await open.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Search', exact: true });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('textbox')).toBeFocused({ timeout: 15000 });
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(open).toBeFocused();
    const toc = page.getByRole('navigation', { name: width < 1152 ? 'On this page — contents menu' : 'On this page', exact: true });
    await expect(toc).toBeVisible();
    await expect(page.locator('#_top')).toHaveCount(1);
  });
}

test('code lines preserve layout and copy their exact multiline content', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/XP8/boot-chain/');
  const block = page.locator('.expressive-code').first();
  const button = block.getByRole('button', { name: 'Copy to clipboard', exact: true });
  const snippets = [...readFileSync('../boot-chain.md', 'utf8').matchAll(/^```([^\n]*)\n([\s\S]*?)^```/gm)];
  const expected = snippets.find(match => match[1] !== 'mermaid')![2].replace(/\n$/, '');
  const lines = block.locator('code > .ec-line');
  expect(await lines.count()).toBeGreaterThan(1);
  expect(await lines.evaluateAll(nodes => nodes.every(node => node.tagName === 'SPAN' && getComputedStyle(node).display === 'grid'))).toBe(true);
  await button.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
});
