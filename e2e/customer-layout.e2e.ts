import { expect, test } from "@playwright/test";

for (const [width, height] of [
  [320, 640],
  [390, 844],
  [1440, 900],
]) {
  test(`customer layout fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const fits = () =>
      page.evaluate(async () => {
        await document.fonts.ready;
        const root = document.documentElement;
        return root.scrollWidth <= root.clientWidth;
      });

    const hero = page.locator(".hero-section");
    const menu = hero.getByRole("link", { name: "View Menu" });
    await expect(menu).toBeVisible();
    await expect.poll(fits).toBe(true);
    await menu.click();

    await expect(page.getByText(/Macchiato/).first()).toBeVisible();
    await expect.poll(fits).toBe(true);
    await page.getByRole("button", { name: "Amharic" }).click();
    await expect(page.locator("#menu-title")).toHaveText("የምግብና መጠጥ ዝርዝር");
    await expect.poll(fits).toBe(true);
  });
}
