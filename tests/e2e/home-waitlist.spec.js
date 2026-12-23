import { test, expect } from '@playwright/test';

for (const width of [375, 1440]) {
  test('homepage waitlist at ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    let finish;
    const pending = new Promise(resolve => { finish = resolve; });
    const sent = [];
    await page.route('**/api/deploy', async route => {
      sent.push(route.request().postDataJSON());
      if (sent.length === 1) return route.fulfill({status: 503, json: {error:'offline'}});
      if (sent.length === 2) return route.fulfill({status: 400, json: {error:'invalid'}});
      await pending;
      return route.fulfill({json: {ok: true}});
    });
    await page.goto('/', {waitUntil: 'domcontentloaded'});
    const buttons = page.locator('[data-join]');
    await expect(page.getByText('Start now', {exact: true})).toHaveCount(0);
    await expect(buttons).toHaveText(['Workspaces','Join the waitlist','Join the waitlist']);
    const dialog = page.getByRole('dialog');
    const email = page.getByLabel('Email address');
    const submit = dialog.getByRole('button', {name:'Join the waitlist'});
    await buttons.first().click();
    await expect(email).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(buttons.first()).toBeFocused();
    await buttons.nth(1).click();
    await expect(email).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(buttons.nth(1)).toBeFocused();
    await buttons.last().click();
    await email.fill('broken');
    await submit.click();
    expect(sent).toHaveLength(0);
    await email.fill('owner@example.com');
    await submit.click();
    await expect(dialog.getByRole('alert')).toContainText('try again');
    await expect(email).toHaveValue('owner@example.com');
    await submit.click();
    await expect(dialog.getByRole('alert')).toContainText('valid email');
    await email.fill('founder@example.com');
    await submit.click();
    await expect(dialog.getByRole('button',{name:'Joining…'})).toBeDisabled();
    finish();
    await expect(dialog.getByRole('heading')).toHaveText('You’re on the waitlist');
    expect(sent).toHaveLength(3);
    expect(sent[2]).toEqual({email:'founder@example.com',source:'home-invite'});
    await expect(dialog).toContainText('email you a LogicPacks invite');
    await expect(dialog.locator('input')).toBeHidden();
    await dialog.getByRole('button',{name:'Close'}).click();
    await expect(dialog).toBeHidden();
    await buttons.first().click();
    await expect(dialog.getByRole('heading')).toHaveText('You’re on the waitlist');
    expect(page.url()).not.toContain('example.com');
  });
}
