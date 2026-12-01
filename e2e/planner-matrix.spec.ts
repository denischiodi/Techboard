import { expect, test } from "@playwright/test";

test("matriz por projeto mostra profissionais, detalhes e respeita o período", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("./techboard/planner");
  await page
    .getByRole("button", { name: "Projeto × Módulo", exact: true })
    .click();
  const matrix = page.getByRole("table", {
    name: "Alocação por projeto e módulo",
  });
  await expect(matrix).toBeVisible();
  for (const name of ["Projetos", "SD", "MM", "FI", "CO", "PP/PM/QM"]) {
    await expect(
      matrix.getByRole("columnheader", { name, exact: true })
    ).toBeVisible();
  }
  const alpha = matrix.getByRole("row").filter({
    has: page.getByRole("rowheader", { name: "Projeto Alpha", exact: true }),
  });
  await expect(
    alpha.getByRole("button", { name: "Pedro Silva", exact: true })
  ).toHaveCount(1);
  await alpha.getByRole("button", { name: "Pedro Silva", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Detalhes da alocação" });
  await expect(dialog).toContainText("Projeto Alpha · MM");
  await expect(dialog).toContainText("2 h/dia");
  await dialog.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Mês", exact: true }).click();
  await expect(
    matrix.getByRole("button", { name: "Pedro Silva", exact: true }).first()
  ).toBeVisible();
  await page.getByRole("button", { name: "Semana", exact: true }).click();
  await page
    .getByRole("button", { name: "Próximo período", exact: true })
    .click();
  await expect(
    matrix.getByRole("button", { name: "Pedro Silva", exact: true })
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Hoje", exact: true }).click();
  await expect(
    alpha.getByRole("button", { name: "Pedro Silva", exact: true })
  ).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    width: document.documentElement.scrollWidth,
  }));
  expect(dimensions.width).toBeLessThanOrEqual(dimensions.viewport + 1);
  expect(errors).toEqual([]);
  await page.screenshot({
    path: `/tmp/planner-matrix-${test.info().project.name}.png`,
    fullPage: true,
  });
});
