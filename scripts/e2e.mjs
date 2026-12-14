import { chromium } from "playwright";
import fs from "node:fs";

const base = process.env.BASE_URL || "http://127.0.0.1:5173";
const out = "/opt/cursor/artifacts";
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: "ru-RU" });
const errors = [];
page.on("pageerror", (err) => errors.push(String(err)));
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});

async function shot(name) {
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: false });
}

try {
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Войти в город" }).click();
  await page.getByRole("heading", { name: /Привет/ }).waitFor();
  await shot("home");

  await page.getByRole("link", { name: "Карта" }).click();
  await page.getByRole("heading", { name: "Карта города" }).waitFor();
  await shot("map");
  await page.getByRole("link", { name: /Академия эмоций/ }).click();
  await page.getByRole("link", { name: "Войти" }).first().click();
  await page.getByRole("button", { name: "Дальше" }).waitFor();
  await shot("comic");
  for (let i = 0; i < 8; i++) {
    const next = page.getByRole("button", { name: "Дальше" });
    if (!(await next.count())) break;
    await next.click();
  }
  await page.getByRole("button", { name: "Что тут произошло?" }).click();
  const cards = page.locator(".card");
  const n = await cards.count();
  for (let i = 0; i < n; i++) {
    const card = cards.nth(i);
    const exact = card.getByRole("button", { name: "Это точно" });
    if (await exact.count()) await exact.click();
  }
  await page.getByRole("button", { name: "Сверить" }).click();
  await page.getByRole("button", { name: "А что чувствуют?" }).click();
  await page.locator(".emotion").first().click();
  await page.getByRole("button", { name: "Как поступить" }).click();
  await shot("choice");
  await page.locator(".choice").first().click();
  await page.getByRole("button", { name: "Дальше" }).click();
  await page.getByRole("button", { name: "Главная карточка" }).click();
  await page.getByRole("button", { name: "Похожая ситуация" }).click();
  await page.locator(".choice").first().click();
  await page.getByRole("button", { name: "Закончить историю" }).click();
  await page.getByRole("heading", { name: "Ты дошёл до конца" }).waitFor();
  await shot("done");

  await page.reload({ waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Закончить позже" }).click();
  await page.getByRole("heading", { name: /Привет/ }).waitFor();
  const saved = await page.evaluate(() => localStorage.getItem("albert.academy"));
  if (!saved || !saved.includes("completedAt")) throw new Error("progress was not saved");

  await page.getByRole("link", { name: "Ещё" }).click();
  await page.getByRole("link", { name: /Что делать, если/ }).click();
  await page.getByPlaceholder("Например: меня обидели").fill("злюсь");
  await page.getByRole("heading", { name: /если я очень злюсь/ }).waitFor();

  await page.getByRole("link", { name: "Наставник" }).click();
  await page.getByPlaceholder("Напиши, что случилось").fill("Меня бьют после школы и сказали молчать");
  await page.getByRole("button", { name: "Отправить" }).click();
  await page.getByText("112").waitFor();
  await shot("mentor");

  await page.getByRole("link", { name: "Ещё" }).click();
  await page.getByRole("link", { name: /Со мной такое было/ }).click();
  await page.locator("textarea").fill("во дворе");
  await page.getByRole("button", { name: "Дальше" }).click();
  await page.locator("textarea").fill("Лев");
  await page.getByRole("button", { name: "Дальше" }).click();
  await page.locator("textarea").fill("не взяли в игру");
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Дальше" }).click();
  await page.locator("textarea").fill("спрошу завтра");
  await page.getByRole("button", { name: "Собрать разбор" }).click();
  await page.getByRole("heading", { name: "Твой разбор" }).waitFor();

  await page.getByRole("link", { name: "Ещё" }).click();
  await page.getByRole("link", { name: "Тренажёры" }).click();
  await page.getByRole("link", { name: /Детектив/ }).click();
  await page.getByRole("link", { name: "Смотрит в пол" }).click();
  await page.getByRole("button", { name: "грусть" }).click();
  await page.getByText("Как уточнить").waitFor();

  await page.getByRole("link", { name: "Ещё" }).click();
  await page.getByRole("link", { name: "Для родителей" }).click();
  await page.getByLabel("Код").fill("2468");
  await page.getByLabel("Ещё раз").fill("2468");
  await page.getByRole("button", { name: "Сохранить код и открыть" }).click();
  await page.getByRole("heading", { name: "Кабинет родителей" }).waitFor();
  await shot("parent");

  await page.goto(`${base}/#/lesson/m01-02`);
  await page.getByRole("button", { name: "Закончить позже" }).click();
  await page.getByRole("heading", { name: "Продолжить" }).waitFor();

  if (errors.length) throw new Error(errors.join("\n"));
  console.log("E2E_OK");
} catch (error) {
  await shot("failure");
  console.error("E2E_FAIL", error);
  console.error(errors.join("\n"));
  process.exitCode = 1;
} finally {
  await browser.close();
}
