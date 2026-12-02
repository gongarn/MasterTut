import { expect, test } from "@playwright/test";

const pixel = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==",
  "base64",
);

test("login, create renovation site with object, publish, public lead and admin lead", async ({ page }) => {
  const slug = `smoke-${Date.now()}`;
  await page.goto("/admin/login");
  await page.getByLabel("Пароль администратора").fill("admin");
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.locator("#new-site-name").fill("Ремонт Дымова");
  await page.locator("#new-site-slug").fill(slug);
  await page.locator("#new-site-vertical").selectOption("renovation");
  await page.getByRole("button", { name: /Создать/ }).click();
  await expect(page).toHaveURL(/\/admin\/sites\/[^/]+$/);

  await page.locator("#biz-phone").fill("8 900 000-00-00");
  await page.locator("#biz-city").fill("Москва");

  await page.getByRole("tab", { name: "Объекты" }).click();
  await page.getByRole("button", { name: "+ Добавить объект" }).click();
  await page.locator("#project-title-0").fill("Ремонт двушки в Центральном");
  await page.locator("#project-budget-from-0").fill("850000");
  await page.locator("#project-area-0").fill("54");
  await page.locator('input[type="file"]').first().setInputFiles({ name: "cover.png", mimeType: "image/png", buffer: pixel });
  await expect(page.locator("#project-cover-0")).toHaveValue(/^\/uploads\//);

  await page.getByRole("tab", { name: "SEO" }).click();
  await page.locator("#seo-title").fill("Ремонт квартир в {city} — под ключ");
  await page.locator("#seo-description").fill("Ремонт под ключ в {city}: смета, договор, гарантия 3 года.");
  await page.getByRole("button", { name: "Сохранить изменения" }).click();
  await expect(page.getByRole("status")).toContainText("сохран", { ignoreCase: true });

  await page.getByRole("button", { name: "Опубликовать", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Сайт опубликован");

  const response = await page.goto(`/s/${slug}`);
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByText("Ремонт двушки в Центральном").first()).toBeVisible();
  await expect(page.getByText("+7 900 000-00-00").first()).toBeVisible();

  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(jsonLd).toContain('"@type":"GeneralContractor"');

  await page.getByRole("link", { name: "Смотреть объект" }).first().click();
  await expect(page.locator("h1")).toContainText("Ремонт двушки в Центральном");

  await page.locator("#lead-form input[name=name]").fill("Марина");
  await page.locator("#lead-form input[name=phone]").fill("+7 900 111-22-33");
  await page.locator("#lead-form textarea[name=message]").fill("Нужен ремонт двушки");
  await page.locator("#lead-form button[type=submit]").click();
  await expect(page.getByText("Заявка отправлена")).toBeVisible();

  await page.goto("/admin");
  const lead = page.locator("tr", { hasText: "Марина" }).first();
  await expect(lead).toBeVisible();
  await expect(lead).toContainText("+7 900 111-22-33");
});
