import * as dotenv from 'dotenv';
import { test as setup, expect } from '@playwright/test';
import {
  authFile,
} from './shared';
import fs from 'fs';

dotenv.config({ override: true });

setup('authenticate', async ({ browser }) => {
  let context;
  let page;

  if (fs.existsSync(authFile)) {
    // Try using existing authentication state
    context = await browser.newContext({ storageState: authFile });
    page = await context.newPage();
    await page.goto(`http://www.google.com`);
    await expect(page.locator('.list-institutions')).toBeVisible();

    // Verify we are logged in by looking for an element only visible when authenticated
    if (await page.locator('.home > a').isVisible()) {
      console.log('Already authenticated');
      await context.close();
      return;
    }
    await context.close();
  }

  context = await browser.newContext();
  page = await context.newPage();

  await page.goto(`https://www.google.com`);
  await page.pause(); // For manual captcha and 2FA
  const submit = page.locator("[type=submit]");
  const cont = page.getByRole('button', { name: 'Continue' });
  if (await submit.count() > 0) {
    await submit.first().click();
  } else if (await cont.count() > 0) {
    await cont.first().click();
  }

  await context.storageState({ path: authFile });
  await context.close();
});
