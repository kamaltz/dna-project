import { expect, test } from "@playwright/test";

test("Resume bilingual dapat dibagikan dan dicetak", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:3123/#profil");
  await page.getByRole("link", { name: "View Résumé" }).click();
  await expect(page).toHaveURL(/\/resume$/);
  for (const [lang, width] of [
    ["en", 390],
    ["id", 1440],
  ] as const) {
    await page.setViewportSize({ width, height: 844 });
    await page.locator('nav a[hreflang="' + lang + '"]').click();
    await expect(page).toHaveURL(new RegExp("resume\\?lang=" + lang + "$"));
    await page.reload();
    await expect(page.locator("main")).toHaveAttribute("lang", lang);
    await expect(
      page.getByRole("heading", {
        name: lang === "en" ? "Soft Skills" : "Keterampilan Nonteknis",
      }),
    ).toBeVisible();
    await expect(
      page.getByText(lang === "en" ? /Project history/i : /Daftar proyek/i),
    ).toBeVisible();
    const project = page.getByRole("listitem").filter({ hasText: "URBarber" });
    await expect(project).toContainText("React Native");
    await expect(project).toContainText(/Midtrans Sandbox.*Black-Box/i);
    await expect(project.getByRole("link")).toHaveCount(0);
    await expect(page.locator("h1")).toHaveText("Dena Kamal D.");
    const email = page.locator('a[href^="mailto:"]');
    await expect(email).toHaveCount(1);
    await expect(page.locator("footer").locator(email)).toHaveCount(0);
    await expect(email).toContainText("contact@dnaproject.id");
    const portfolio = page.locator('a[href="https://dnaproject.id/"]').filter({ hasText: "dnaproject.id" });
    await expect(portfolio).toBeHidden();
    await page.emulateMedia({ media: "print" });
    await expect(portfolio).toBeVisible();
    for (const address of [
      "https://linkedin.com/in/dena-kamal",
      "https://github.com/kamaltz",
      "contact@dnaproject.id",
    ]) {
      await expect(
        page.getByRole("link", { name: address, exact: true }),
      ).toBeVisible();
    }
    await page.emulateMedia({ media: "screen" });
    await expect(page).toHaveTitle(/Dena Kamal D.*IT Generalist/);
    await expect(page.locator("h1 + p")).toContainText(
      lang === "en" ? "curiosity" : "Rasa ingin tahu",
    );
    await expect(page.locator("h1 + p + p")).toContainText(
      lang === "en" ? "visual design" : "aspek estetikanya",
    );
    await expect(page.locator("h1").locator("..")).not.toContainText(
      /URBarber|PPID|Keepsmemo|Asupankita/,
    );
    await expect(page.getByRole("article").filter({ hasText: "PT Pindad" })).toContainText(
      lang === "en" ? "Jan–Mar 2019 · Internship" : "Jan–Mar 2019 · Magang",
    );
    await expect(page.getByRole("listitem")).toHaveCount(5);
    for (const [name, date] of [
      ["Tirtonic Tennis Store", "2023"],
      ["Keepsmemo", "2021–2022"],
      ["AsupanKita", "2020–2021"],
    ]) {
      await expect(page.getByRole("listitem").filter({ hasText: name })).toContainText(date);
    }
    await expect(page.getByRole("listitem").filter({ hasText: "Tirtonic" })).toContainText(
      lang === "en" ? "custom WordPress plugin" : "plugin khusus",
    );
    for (const text of [
      "BNSP · 2020",
      "RND Tech",
      lang === "en" ? "IT Technician" : "Teknisi IT",
      lang === "en" ? "Jul–Sep 2026 · Part-time" : "Jul–Sep 2026 · Paruh waktu",
      "PT Pindad",
      "Geotama",
      "Bagja Design Printing",
      "MikroTik",
      "Certiport",
      "BNSP",
      "EnglishScore 400",
      "Teras Bernalar",
      lang === "en" ? "Community Administrator" : "Pengurus Komunitas",
      lang === "en" ? "hundreds of members discuss" : "ratusan anggota berdiskusi",
      "Dicoding Indonesia · 2025",
      "Community Builder",
      "SMKN 3 Garut · 2018–2019",
      lang === "en" ? "Student Council President" : "Ketua OSIS",
    ]) {
      await expect(page.locator("main")).toContainText(text);
    }
    await expect(page.locator("main")).not.toContainText(
      /relokasi|relocat|mobilitas|Dermawan|Riwayat sertifikasi|Past certification|JavaScript, CSS, Sass|Proyek pilihan|Selected projects/i,
    );
    await expect(
      page.getByRole("heading", {
        name: lang === "en" ? "Languages" : "Bahasa",
        exact: true,
      }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await page.evaluate(() => {
    window.print = () => document.body.setAttribute("data-print", "yes");
  });
  await page.getByRole("button", { name: "Cetak / PDF" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-print", "yes");
});
