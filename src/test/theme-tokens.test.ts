import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const theme = readFileSync('src/styles/theme.css', 'utf8');
const globals = readFileSync('src/app/globals.css', 'utf8');
const dark = theme.slice(theme.indexOf('.dark'));

const value = (name: string): string | undefined =>
  dark.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]?.trim();

describe('design tokens', () => {
  it.each([
    '--background', '--foreground', '--card', '--card-foreground', '--popover', '--popover-foreground',
    '--primary', '--primary-foreground', '--secondary', '--secondary-foreground', '--muted', '--muted-foreground',
    '--accent', '--accent-foreground', '--border', '--input', '--ring', '--pill-active-bg',
    '--brand', '--brand-deep', '--brand-soft', '--destructive', '--destructive-foreground',
    '--success', '--success-foreground', '--warning', '--warning-foreground', '--error', '--error-foreground',
    '--info', '--info-foreground', '--sidebar', '--sidebar-foreground', '--sidebar-accent',
    '--sidebar-accent-foreground', '--sidebar-border', '--sidebar-ring', '--chart-1', '--chart-5',
  ])('defines %s in the dark theme', (name) => {
    expect(value(name)).toBeTruthy();
  });

  it('maps skills.sh values onto Space UI variables', () => {
    expect(value('--background')).toBe('#000000');
    expect(value('--foreground')).toBe('#ededed');
    expect(value('--card')).toBe('#1a1a1a');
    expect(value('--border')).toBe('#292929');
    expect(value('--primary')).toBe('#ededed');
    expect(value('--primary-foreground')).toBe('#000000');
    expect(value('--ring')).toBe('#0090ff');
    expect(value('--brand')).toBe('#0090ff');
  });

  it('imports the theme and exposes brand and sidebar utilities', () => {
    expect(globals).toContain('@import "../styles/theme.css"');
    expect(globals).toContain('--color-brand: var(--brand)');
    expect(globals).toContain('--color-sidebar: var(--sidebar)');
  });
});
