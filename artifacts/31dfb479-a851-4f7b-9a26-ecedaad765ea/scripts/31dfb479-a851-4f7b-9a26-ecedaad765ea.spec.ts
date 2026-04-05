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
    // When I enter the company name as "TestLeaf" into the text box with locator "//input[@id='createLeadForm_companyName']"
    await page.getByLabel('First name:').fill('TestLeaf');
    // And I enter the forename as "Palanimohan" into the text box with locator "//input[@id='createLeadForm_firstName']"
    await page.getByLabel('First name:').fill('Palanimohan');
    // And I enter the Surname as "D" into the text box with locator "//input[@id='createLeadForm_lastName']"
    await page.getByLabel('First name:').fill('D');
    // And I select the Source as "Employee"
    await page.getByLabel('Source').selectOption('Employee');
    // And I select the Marketing Campaign as "Automobile"
    await page.getByLabel('Marketing Campaign').selectOption('Automobile');
    // And I click the Create Lead button
    await page.getByRole('button', { name: 'Create Lead' }).click();
  });
});
