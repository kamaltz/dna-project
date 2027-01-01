import { test, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";

import { DatabaseSync } from "node:sqlite";

for (const target of ["Contact", "About", "Portofolio", "Jasa"] as const)
  test(target, async ({ page, request }, info) => {
    test.setTimeout(75000);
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
    db.close();

    const server = spawn(
      process.execPath,
      [
        "node_modules/next/dist/bin/next",
        "start",
        "-H",
        "127.0.0.1",
        "-p",
        "0",
      ],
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
      const field = (name: string) =>
        page.locator('form [name="' + name + '"]');
      const click = (name: string | RegExp) =>
        page.getByRole("button", { name }).click();
      await field("code").fill(code);
      await field("password").fill(password);
      await field("confirm").fill(password);
      await click("Aktifkan dan masuk");
      const section = ["Contact", "About"].includes(target),
        work = target === "Portofolio";
      const publicPage = await page.context().newPage();
      const route = target === "Jasa" ? "/jasa" : "/";
      await publicPage.goto(site + route);
      const region = publicPage.locator(
        {
          Contact: "#contact",
          About: "#profil",
          Portofolio: "#karya",
          Jasa: "body",
        }[target],
      );
      const button = (s: string) =>
        page
          .locator(".content-tabs")
          .getByRole("button", { name: new RegExp(s) })
          .click();
      await button(target);
      if (section) {
        await click("Tambah item");
        await page.getByLabel("Nama item").fill("Demo " + target);
      } else {
        await click(work ? "Tambah karya" : "Tambah jasa");
        await field("category").fill("Design");
        await field("summary").fill("Demo untuk pengujian lokal");
        if (work) {
          await field("cover").setInputFiles("public/sculpture-0.webp");
          await page.getByLabel("Tambah gambar detail").setInputFiles([
            "public/sculpture-1.webp",
            "public/sculpture-2.webp",
          ]);
          await field("galleryCaption").first().fill("Sketsa");
          await field("galleryCaption").last().fill("Hasil akhir");
          await click("Naikkan gambar 2");
          await field("tags").fill("a".repeat(41));
          await expect(page.getByRole("button", {name:"Simpan perubahan"})).toBeDisabled();
          await field("tags").fill("React Native, UI/UX, Expo, TypeScript, expo");
          await expect(page.locator('.preview ul li')).toHaveText(["React Native","UI/UX","Expo","TypeScript"]);
        } else {
          await field("prompt").fill("Apa kebutuhan Anda?");
          await field("kind").selectOption("fixed");
          await field("min").fill("50000");
        }
        await field("published").check();
      }
      const newTab = page.waitForEvent("popup");
      await page.getByRole("link", { name: /Pratinjau di/ }).click();
      const previewTab = await newTab;
      const input = section
        ? page.getByLabel("Keterangan", { exact: true })
        : field("name");
      const preview = page.locator(section ? ".section-preview" : ".preview");
      const save = async () => {
        await click("Simpan perubahan");
        await expect(page.getByText(/Tersimpan/).first()).toBeVisible({ timeout: 15000 });
      };
      let detailUrl = "";
      for (const state of ["create", "update", "remove"]) {
        const value = target + "-" + state + "-QA";
        if (state === "remove") {
          if (section) {
            page.once("dialog", (d) => d.accept());
            await click("Hapus");
          } else await field("published").uncheck();
        } else {
          await input.fill(value);
          await expect(preview).toContainText(value);
          await expect(region).not.toContainText(value);
          await expect(previewTab.locator("body")).toContainText(value);
          if (state === "create") {
            for (const width of [1366, 390]) {
              await page.setViewportSize({ width, height: 844 });
              await page
                .locator(".editor-title")
                .screenshot({
                  path: info.outputPath("editor" + width + ".png"),
                });
              expect(
                await page.evaluate(
                  () => document.body.scrollWidth <= innerWidth,
                ),
              ).toBeTruthy();
            }
            await page.setViewportSize({ width: 1366, height: 844 });
          }
        }
        if (work && state === "update") {
          await expect(field("tags")).toHaveValue("React Native, UI/UX, Expo, TypeScript");
          await field("tags").fill("Expo, React Native");
          await click("Hapus gambar 2");
          await field("galleryCaption").fill("Revisi");
        }
        await save();
        if (work) {
          const path = "/portfolio/" + (await field("id").inputValue());
          if (state === "remove") {
            expect((await request.get(detailUrl)).status()).toBe(404);
          } else {
            const detail = await page.context().newPage();
            await detail.goto(site + path);
            const tags = detail.locator('ul[aria-label="Tag dan skill"] li');
            await expect(tags).toHaveText(state === "create"
              ? ["React Native", "UI/UX", "Expo", "TypeScript"]
              : ["Expo", "React Native"]);
            if (state === "create") {
              for (const width of [1366, 390]) {
                await detail.setViewportSize({ width, height: 844 });
                await tags.first().evaluate(el => el.scrollIntoView({block:"center", behavior:"instant"}));
                await detail.screenshot({path:info.outputPath("tags"+width+".png")});
                expect(await detail.evaluate(()=>document.body.scrollWidth)).toBeLessThanOrEqual(width);
              }
            }
            const gallery = detail.getByRole("region", { name: "Galeri proyek" });
            await expect(gallery.locator("figcaption span")).toHaveText(
              state === "create" ? ["Hasil akhir", "Sketsa"] : ["Revisi"],
            );
            detailUrl = site + await gallery.locator("img").first().getAttribute("src");
            expect((await request.get(detailUrl)).status()).toBe(200);
            await detail.close();
          }
        }
        if (state === "remove")
          await expect(region).not.toContainText(target + "-update-QA");
        else await expect(region).toContainText(value);
        await publicPage.reload();
        if (work && state !== "remove") {
          await expect(region.locator('ul[aria-label="Tag dan skill"] li')).toHaveText(
            state === "create" ? ["React Native", "UI/UX", "Expo", "+1"] : ["Expo", "React Native"],
          );
        }
        if (state === "remove")
          await expect(region).not.toContainText(target + "-update-QA");
        else await expect(region).toContainText(value);
      }
      if (!section) {
        const name = target + "-update-QA";
        await expect(page.locator(".service-list")).toContainText(name);
        page.once("dialog", (d) => d.dismiss());
        await click("Hapus permanen");
        await expect(field("name")).toHaveValue(name);
        await field("published").check();
        await save();
        await expect(region).toContainText(name);
        page.once("dialog", (d) => d.accept());
        await click("Hapus permanen");
        await expect(region).not.toContainText(name);
        if (work) {
          const check = new DatabaseSync(info.outputPath("catalog.sqlite"));
          expect(check.prepare("SELECT count(*) AS n FROM work_images").get()?.n).toBe(0);
          expect(check.prepare("SELECT count(*) AS n FROM work_tags").get()?.n).toBe(0);
          check.close();
        }
        await page.reload();
        await button(target);
        await expect(page.locator(".service-list")).not.toContainText(name);
        const original = await field("name").inputValue();
        expect(original).toBeTruthy();
        page.once("dialog", (d) => d.accept());
        await click("Hapus permanen");

        await expect(page.getByRole("status")).toContainText("dihapus");
        await page.reload();
        await button(target);
        await expect(page.locator(".service-list")).not.toContainText(original);
      }
    } finally {
      server.kill();
    }
  });
