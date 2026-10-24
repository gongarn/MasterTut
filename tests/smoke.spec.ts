import { expect, test } from "@playwright/test";

test("login, create, publish, public lead and admin lead", async ({ page }) => {
  const slug = `smoke-${Date.now()}`;
  await page.goto("/admin/login");
  await page.getByLabel("Пароль администратора").fill("admin");
  await page.getByRole("button", { name: "Войти", exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);

  await page.locator("#new-site-name").fill("Сантехник Дымов");
  await page.locator("#new-site-slug").fill(slug);
  await page.getByRole("button", { name: /Создать/ }).click();
  await expect(page).toHaveURL(/\/admin\/sites\/[^/]+$/);

  await page.locator("#biz-phone").fill("8 900 000-00-00");
  await page.locator("#biz-city").fill("Москва");
  await page.getByRole("tab", { name: "Услуги" }).click();
  await page.getByRole("button", { name: "+ Добавить услугу" }).click();
  await page.locator("#service-title-0").fill("Устранение протечки");
  await page.locator("#service-desc-0").fill("Найдём место протечки и заменим повреждённый участок");
  await page.locator("#service-price-0").fill("1200");

  await page.getByRole("tab", { name: "SEO" }).click();
  await page.locator("#seo-title").fill("Сантехник в {city} — устранение протечек");
  await page.locator("#seo-description").fill("Приедем в {city} через 40 минут. Выезд бесплатный.");
  await page.getByRole("button", { name: "Сохранить изменения" }).click();
  await expect(page.getByRole("status")).toContainText("сохран", { ignoreCase: true });

  await page.getByRole("button", { name: "Опубликовать", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Сайт опубликован");
  const response = await page.goto(`/s/${slug}`);
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.getByText("+7 900 000-00-00").first()).toBeVisible();
  const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
  expect(jsonLd).toContain('"@type":"Plumber"');

  await page.locator("#lead-form input[name=name]").fill("Марина");
  await page.locator("#lead-form input[name=phone]").fill("+7 900 111-22-33");
  await page.locator("#lead-form textarea[name=message]").fill("Течёт труба под раковиной");
  await page.locator("#lead-form button[type=submit]").click();
  await expect(page.getByText("Заявка отправлена")).toBeVisible();

  await page.goto("/admin");
  const lead = page.locator("tr", { hasText: "Марина" }).first();
  await expect(lead).toBeVisible();
  await expect(lead).toContainText("+7 900 111-22-33");
});
