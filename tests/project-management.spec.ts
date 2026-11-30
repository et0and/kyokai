import { expect, test } from "@playwright/test";

test("manage work from sign in through issue transition", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Sign in with GitHub" }).click();

  await expect(page.getByText("Projects", { exact: true }).first()).toBeVisible();

  await page.getByRole("textbox", { name: "Project name" }).fill("Website");
  await page.getByRole("button", { name: "Add Project" }).click();
  await expect(page.getByText("Website").first()).toBeVisible();

  await page.getByRole("button", { name: "Board" }).click();
  await expect(page.getByText("Backlog").first()).toBeVisible();

  await page.getByRole("button", { name: "List" }).click();
  await page.getByRole("textbox", { name: "Work item title" }).fill("Fix login");
  await page.getByRole("button", { name: "Add work item" }).click();
  await expect(page.getByText("Fix login").first()).toBeVisible();

  await page.getByText("Fix login").first().click();
  await expect(page.getByText("Work item", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("button", { name: "Board" }).click();
  await expect(page.getByText("In Progress").first()).toBeVisible();
});
