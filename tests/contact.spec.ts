import { test, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";

import { DatabaseSync } from "node:sqlite";
import { defaults } from "../app/lib/sections";

test("Contact menampilkan draf privat dan memperbarui beranda setelah disimpan", async ({
  page,
}, info) => {
  // Use an isolated database and the regular activation flow, even if the
  // developer already has a logged-in server running on a different port.
  const code = randomBytes(24).toString("hex"),
    password = randomBytes(24).toString("hex");
  const db = new DatabaseSync(info.outputPath("catalog.sqlite"));
  db.exec(
    "CREATE TABLE activation(id INTEGER PRIMARY KEY, digest TEXT NOT NULL)",
  );
  db.prepare("INSERT INTO activation VALUES (1,?)").run(
    createHash("sha256").update(code).digest("hex"),
  );
  db.exec(
    "CREATE TABLE sections(id TEXT PRIMARY KEY, data TEXT NOT NULL, revision INTEGER NOT NULL)",
  );
  const { rows, title, description } = defaults.contact;
  db.prepare("INSERT INTO sections VALUES ('contact', ?, 2)").run(
    JSON.stringify({
      title,
      description,
      rows: rows.map((row) =>
        row.icon === "email"
          ? {
              ...row,
              detail: "old@example.org",
              link: "mailto:contact@dnaproject.id",
            }
          : row,
      ),
    }),
  );
  db.close();

  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "0"],
    {
      env: {
        ...process.env,
        TURSO_DATABASE_URL: "",
        TURSO_AUTH_TOKEN: "",
        DNA_DATA_DIR: info.outputDir,
      },
      windowsHide: true,
    },
  );
  try {
    let log = "";
    server.stdout.on("data", (chunk) => {
      log += chunk;
    });
    server.stderr.pipe(process.stderr);
    await expect
      .poll(() => log, { timeout: 12000 })
      .toMatch(/http:\/\/127\.0\.0\.1:\d+/);
    const site = log.match(/http:\/\/127\.0\.0\.1:\d+/)![0];
    await page.goto(site + "/dashboard/jobs");
    await expect(page).toHaveURL(site + "/login");
    const field = (name: string) => page.locator('form [name="' + name + '"]');
    const click = (name: string | RegExp) =>
      page.getByRole("button", { name }).click();
    await field("code").fill(code);
    await field("password").fill(password);
    await field("confirm").fill(password);
    await click("Aktifkan dan masuk");
    await click("Contact");
    await click(/\d+\. Email/);
    const publicTab = await page.context().newPage();
    await publicTab.goto(site + "/#contact");
    await expect(
      publicTab.locator('#contact a[href="mailto:contact@dnaproject.id"]'),
    ).toContainText("contact@dnaproject.id");
    await expect(page.locator(".section-preview")).not.toContainText(
      "old@example.org",
    );
    const opened = page.waitForEvent("popup");
    await page.getByRole("link", { name: "Pratinjau di beranda" }).click();
    const preview = await opened;
    await expect(preview.getByText("Pratinjau draf Contact")).toBeVisible();
    const address = "contact@example.org";
    const link = page.getByPlaceholder("https://…");
    await link.fill("");
    await link.fill("mailto:info@example.org");
    await expect(page.getByLabel("Keterangan", { exact: true })).toHaveValue(
      "info@example.org",
    );
    await page.getByLabel("Judul Contact").fill("Hubungi kami.");
    await page.getByLabel("Keterangan", { exact: true }).fill(address);
    await expect(
      page.locator(".section-preview .row-copy").last(),
    ).toContainText(address);
    await expect(preview.locator("#contact h2").first()).toHaveText(
      "Hubungi kami.",
    );
    await expect(
      preview.locator("#contact a").filter({ hasText: address }),
    ).toHaveAttribute("href", "mailto:" + address);
    await expect(publicTab.locator("#contact")).not.toContainText(address);
    for (const width of [1366, 390]) {
      for (const tab of [page, preview])
        await tab.setViewportSize({ width, height: 844 });
      await page
        .locator(".section-preview")
        .screenshot({ path: info.outputPath("editor" + width + ".png") });
      await preview
        .locator(".contact-content")
        .screenshot({ path: info.outputPath("home" + width + ".png") });
    }
    await click("Simpan perubahan");
    await expect(
      page.getByText("Tersimpan dan tampil di beranda."),
    ).toBeVisible();
    await expect(publicTab.locator("#contact")).toContainText(address);
    await page.getByLabel("Deskripsi Contact").fill("Kirim pertanyaan Anda.");
    await expect(preview.locator("#contact")).toContainText(
      "Kirim pertanyaan Anda.",
    );
    await publicTab.reload();
    await expect(publicTab.locator("#contact")).toContainText(address);
    await expect(publicTab.locator("#contact")).not.toContainText(
      "Kirim pertanyaan Anda.",
    );
  } finally {
    server.kill();
  }
});
