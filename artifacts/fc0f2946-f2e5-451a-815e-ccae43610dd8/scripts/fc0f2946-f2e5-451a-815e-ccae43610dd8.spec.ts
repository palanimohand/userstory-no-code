import { test, expect } from '@playwright/test';

test.describe('Create Lead in Leaftaps Application', () => {

  test('Verify user can create a new lead successfully', async ({ page }) => {
    // When I enter username as "Democsr2"
    await page.getByLabel('Username').fill('Democsr2');
    // And I enter password as "crmsfa"
    await page.getByLabel('Password').fill('crmsfa');
    // And I click the login button
    await page.getByRole('button', { name: 'Login' }).click();
    // When I click on the "CRM/SFA" link
    await page.getByRole('link', { name: 'CRM/SFA' }).click();
    // And I click on the "Leads" tab
    await page.getByRole('link', { name: 'Leads' }).click();
    // And I click on the "Create Lead" link
    await page.getByRole('link', { name: 'Create Lead' }).click();
    // When I enter the company name as "TestLeaf"
    await page.getByLabel('Company Name').fill('TestLeaf');
    // And I enter the First Name as "Babu"
    await page.getByLabel('First name').fill('Babu');
    // And I enter the Last Name as "Manickam"
    await page.getByLabel('Last name').fill('Manickam');
    // And I select the Source as "Employee"
    await page.getByLabel('Source').selectOption('Employee');
    // And I select the Marketing Campaign as "Automobile"
    await page.getByLabel('Marketing Campaign').selectOption('Automobile');
    // And I click the Create Lead button
    await page.getByRole('button', { name: 'Create Lead' }).click();
    // Then I should verify the Status is displayed as "Assigned"
    await expect(page.getByRole('cell', { name: 'Assigned' })).toBeVisible();
  });
});
