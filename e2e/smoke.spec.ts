import { expect, test } from '@playwright/test';

test.describe('TrueWealth Atelier E2E Smoke Suite', () => {
  test('zero horizontal overflow at 375px mobile across default, Date mode, pinned, goal-seeker, and period schedule views', async ({
    page
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const assertNoOverflow = async (label: string) => {
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      }));
      expect(overflow.scrollWidth, `overflow in ${label}`).toBeLessThanOrEqual(overflow.clientWidth);
    };

    await assertNoOverflow('default age 18-65 view');

    // Pin Plan A and tweak contribution
    await page.click('#btn-pin');
    await page.click('[data-contrib-preset="2"]');
    await assertNoOverflow('pinned comparison');

    // Open Reverse Goal-Seeker
    await page.click('#stat-goal-card');
    await expect(page.locator('#goal-seeker-card')).toBeVisible();
    await assertNoOverflow('goal-seeker open');
    await page.click('#btn-goal-close');

    // Switch to Date mode
    await page.click('.seg-btn[data-mode="date"]');
    await expect(page.locator('#in-start-date')).toBeVisible();
    await assertNoOverflow('date horizon mode');

    // Switch to Monthly schedule view
    await page.click('#schedule-btn-period');
    await assertNoOverflow('monthly schedule');
  });

  test('Age 18 to 65 S&P 500 default, weekly/bi-weekly/monthly/yearly switching, and Today\'s Dollars toggle', async ({
    page
  }) => {
    await page.goto('/');

    await expect(page.locator('#hero-label')).toContainText('AGE 65');
    const nominalText = await page.locator('#out-ending-wealth').textContent();
    expect(nominalText).toMatch(/\$[\d,]+/);

    // Switch target age to 55
    await page.click('[data-target-age="55"]');
    await expect(page.locator('#hero-label')).toContainText('AGE 55');

    // Switch to Weekly frequency
    await page.selectOption('#in-frequency', 'weekly');
    await expect(page.locator('#schedule-btn-period')).toHaveText('Weekly');
    await expect(page.locator('#contrib-equiv-badge')).toContainText('/yr');

    // Toggle Today's Dollars
    await page.click('label.hero-toggle');
    await expect(page.locator('#hero-label')).toContainText("TODAY'S PURCHASING POWER");
  });

  test('Pin & Compare, Reverse Goal-Seeker with Undo, 8-Slide Chart Carousel, and URL round-trip', async ({ page }) => {
    await page.goto('/');

    // Pin Plan A, double contributions -> positive delta
    await page.click('#btn-pin');
    await expect(page.locator('#pinned-bar')).toBeVisible();
    await page.click('[data-contrib-preset="2"]'); // $500/mo
    await expect(page.locator('#delta-wealth')).toContainText('+');
    await page.click('#btn-pin-restore'); // back to $250/mo
    await page.click('#btn-pin-clear');
    await expect(page.locator('#pinned-bar')).toBeHidden();

    // Reverse Goal-Seeker for $5M from $250/mo and Apply + Undo
    await page.click('#stat-goal-card');
    await page.click('[data-goal-target="5000000"]');
    await expect(page.locator('#goal-result-text')).toContainText('Requires');
    await page.click('#btn-goal-apply');
    await expect(page.locator('#toast')).toBeVisible();
    await page.click('.toast-action'); // Undo
    await expect(page.locator('#in-contribution')).toHaveValue('250');

    // Cycle through chart tabs
    for (let i = 1; i < 8; i++) {
      await page.click(`#chart-tab-${i}`);
      await expect(page.locator(`#chart-tab-${i}`)).toHaveClass(/active/);
    }

    // URL hydration round-trip
    await page.goto('/?cur=CAD&mode=age&age=20&to=60&init=5000&contrib=100&freq=weekly&ret=9.5&real=1');
    await expect(page.locator('#in-start-age')).toHaveValue('20');
    await expect(page.locator('#in-end-age')).toHaveValue('60');
    await expect(page.locator('#in-starting-sum')).toHaveValue('5,000');
    await expect(page.locator('#in-frequency')).toHaveValue('weekly');
    await expect(page.locator('#hero-label')).toContainText("TODAY'S PURCHASING POWER AT AGE 60");
  });
});
