import { expect, test } from "@playwright/test";
import { stubOtherHosts, watchProblems } from "./support";

interface Popup {
  name: string;
  trigger: string;
  panel: string;
  button?: "right";
}

const POPUPS: Popup[] = [
  { name: "Menu", trigger: ".so-menu-trigger", panel: ".so-menu" },
  { name: "Popover", trigger: ".so-popover-trigger", panel: ".so-popover" },
  { name: "ContextMenu", trigger: ".so-context-menu-region", panel: ".so-context-menu", button: "right" },
  { name: "Combobox", trigger: "[role=combobox]", panel: ".so-combobox__list" },
  { name: "MultiSelect", trigger: "[role=combobox]", panel: ".so-multi-select__list" },
  { name: "DatePicker", trigger: "[role=combobox]", panel: ".so-date-picker__panel" },
  { name: "DateRangePicker", trigger: "[role=combobox]", panel: ".so-date-range-picker__panel" },
  { name: "TimePicker", trigger: "[role=combobox]", panel: ".so-time-picker__list" },
  { name: "ColorPicker", trigger: "[role=combobox]", panel: ".so-color-picker__panel" },
  { name: "Dialog", trigger: "button", panel: "[role=dialog]" },
  { name: "ConfirmDialog", trigger: "button", panel: "[role=dialog]" },
  { name: "Drawer", trigger: "button", panel: "[role=dialog]" },
  { name: "CommandPalette", trigger: "button", panel: "[role=dialog]" },
];

for (const width of [1280, 375]) {
  test(`popups open on screen and give focus back on Escape at ${width}px`, async ({ page }) => {
    const problems = watchProblems(page);
    await stubOtherHosts(page);
    await page.setViewportSize({ width, height: 700 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/soluid/components");

    for (const { name, trigger, panel, button } of POPUPS) {
      await test.step(name, async () => {
        const opener = page.locator(`#component-${name} .component-demo`).locator(trigger).first();
        await opener.click({ button: button ?? "left" });

        const opened = page.locator(panel).filter({ visible: true });
        await expect(opened).toBeInViewport({ ratio: 1 });

        await page.keyboard.press("Escape");
        await expect(opened).toHaveCount(0);
        await expect.poll(() => opener.evaluate((el) => el.contains(document.activeElement))).toBe(true);
      });
    }

    expect(problems).toEqual([]);
  });
}

test("Tooltip shown by hover is dismissed with Escape", async ({ page }) => {
  await stubOtherHosts(page);
  await page.goto("/soluid/components");
  await page.locator("#component-Tooltip .component-demo .so-tooltip-wrapper").first().hover();
  const tip = page.locator(".so-tooltip--shown");
  await expect(tip).toBeInViewport({ ratio: 1 });

  await page.keyboard.press("Escape");
  await expect(tip).toHaveCount(0);
});
