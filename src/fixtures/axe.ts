import AxeBuilder from '@axe-core/playwright';
import { Page, TestInfo, expect } from '@playwright/test';

/**
 * Scans the page with axe-core against WCAG 2.0, 2.1 and 2.2 level A and AA and fails on any violation.
 * The full result is attached to the report. Automated checks find only part of the accessibility
 * problems: keyboard use, reading order and meaning still need a human review.
 */
export async function expectNoAxeViolations(page: Page, testInfo: TestInfo): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  await testInfo.attach('axe-results', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });
  const summary = results.violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.help}, ${v.nodes.length} element(s), first: ${v.nodes[0]?.target.join(' ')}`,
  );
  expect(summary, 'accessibility violations found by axe-core').toEqual([]);
}
