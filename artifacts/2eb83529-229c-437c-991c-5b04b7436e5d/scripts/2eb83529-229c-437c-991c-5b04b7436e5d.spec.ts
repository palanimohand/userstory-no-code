import { test, expect } from '@playwright/test';

test.describe('Search Mobiles in Amazon', () => {

  test('Search for Apple Mobiles', async ({ page }) => {
    // When I type "iphone 16" in the "Search Amazon" field
    await page.getByLabel('Search Amazon').fill('iphone 16');
    // And I click search button
    await page.getByRole('button', { name: 'Go' }).click();
  });
});
