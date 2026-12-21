import { expect, test } from '@playwright/test';
import { signInAsOwner } from './auth';

const lockfile = JSON.stringify({
  version: 2,
  skills: {
    'frontend-design': {
      source: 'anthropics/skills',
      sourceType: 'github',
      skillPath: 'skills/frontend-design/SKILL.md',
      computedHash: 'abc',
      commit: 'deadbeef',
    },
  },
});

test('shows the landing page publicly and gates the library', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'A shelf for the skills you keep.' })).toBeVisible();
  await page.goto('/library');
  await expect(page).toHaveURL(/\/sign-in/);
  await expect(page.getByRole('button', { name: 'Continue with GitHub' })).toBeVisible();
});

test('an invalid reference shows an inline error instead of crashing', async ({ page }) => {
  await signInAsOwner(page);
  await page.goto('/save');
  await page.getByLabel('Skill URL or ID').fill('https://example.com/not-a-skill');
  await page.getByRole('button', { name: 'Resolve' }).click();
  await expect(page.getByText('Invalid skill reference')).toBeVisible();
  await expect(page.getByLabel('Skill URL or ID')).toHaveValue('https://example.com/not-a-skill');
});

test('an owner imports a lockfile, finds the skill, and opens its detail page', async ({ page }) => {
  await signInAsOwner(page);
  await page.goto('/library');
  await expect(page.getByText('Nothing on the shelf yet.')).toBeVisible();

  await page.goto('/settings');
  await page.getByLabel('Lockfile contents').fill(lockfile);
  await page.getByRole('button', { name: 'Import', exact: true }).click();
  await expect(page.getByText(/Imported 1 skills/)).toBeVisible();

  await page.goto('/library');
  const link = page.getByRole('link', { name: 'frontend-design' });
  await expect(link).toBeVisible();
  await link.click();
  await expect(page.getByRole('heading', { name: 'frontend-design' })).toBeVisible();
  await expect(page.getByText('Install', { exact: true })).toBeVisible();
});
