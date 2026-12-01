async (page) => {
  const view = page.frameLocator("iframe#codex-visualization");
  const preview = view.locator("#ph-branding-preview");
  const field = view.getByRole("textbox", { name: "Site Name" });
  const file = view.locator("#ph-sidebar-asset");
  const width = view.locator("#ph-logo-size");
  const unit = view.locator("[data-width-unit]");
  const upload = view.locator("[data-upload]");
  const remove = view.locator("[data-remove-file]");
  const image = view.locator("[data-brand-image]");
  const iconPath = "D:/Laragon/www/laravel-13-phoenix/public/assets/logos/laraphoenix_onlybird_colored.png";
  const logoPath = "D:/Laragon/www/laravel-13-phoenix/public/assets/logos/laraphoenix_colored.png";
  const checks = [];

  function assert(condition, description) {
    if (!condition) throw new Error(description);
    checks.push(description);
  }

  function selectMode(mode) {
    return view.locator('[name="ph-brand-mode"][value="' + mode + '"] + span').click();
  }

  function sidebar(name) {
    return view.getByRole("button", { name, exact: true }).click();
  }

  async function text(selector) {
    return (await view.locator(selector).textContent()).trim();
  }

  async function verifyBrand(kind, name = null, initial = null) {
    const actual = await view.locator("[data-brand]").evaluate(async (node) => {
      const image = node.querySelector("[data-brand-image]");
      const name = node.querySelector("[data-brand-name]");
      const initial = node.querySelector("[data-brand-initial]");
      if (!image.hidden) await image.decode();
      return {
        kind: node.dataset.show,
        name: name.hidden ? null : name.textContent,
        initial: initial.hidden ? null : initial.textContent,
        image: !image.hidden
      };
    });
    const expectedImage = ["logo", "icon", "icon-name"].includes(kind);
    assert(actual.kind === kind && actual.name === name && actual.initial === initial && actual.image === expectedImage,
      "Tampilan sidebar sesuai " + JSON.stringify({ kind, name, initial }));
  }

  async function awaitFile(fileName) {
    await view.getByText(fileName, { exact: true }).waitFor({ state: "visible" });
  }

  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 768, height: 1050 });
  await selectMode("icon");
  await sidebar("Expanded");
  await view.getByRole("radio", { name: "Ikon + nama situs" }).check();
  assert(await view.locator("[data-width-readout]").isVisible(), "Lebar dan hasil ukur tampil di mode Ikon");
  assert(await text("[data-width-readout]") === "100% · 34 px di preview", "100% memakai patokan lama 34 px");
  assert(await text("[data-file-status]") === "Bawaan" && await remove.isDisabled(), "File bawaan terlihat dan tombol Hapus nonaktif");
  assert((await text("[data-active-asset]")).includes("Logo bawaan Phoenix"), "Preview menyebut aset Phoenix yang aktif");
  assert(await view.getByRole("button", { name: "Submit", exact: true }).isVisible(), "Aksi Submit tetap tersedia di preview");
  for (const label of ["Visit Site", "Dashboard", "Messages", "ALL MENUS", "Manage Articles", "Manage Cover Image", "File Manager", "ADVANCED MENUS", "Log"]) {
    assert(await view.locator(".ph-menu").getByText(label, { exact: true }).isVisible(), "Menu preview memuat " + label);
  }
  await preview.screenshot({ path: "preview-ikon-desktop.png" });

  await field.fill("  élara studio  ");
  await selectMode("name");
  await verifyBrand("name", "élara studio");
  assert(!(await view.locator("[data-asset-fields]").isVisible()) && !(await width.isVisible()), "Nama situs menyembunyikan pengaturan gambar");
  await sidebar("Collapsed");
  await verifyBrand("initial", null, "É");
  await field.fill("   ");
  await verifyBrand("initial", null, "L");
  await field.fill("élara studio");

  await selectMode("logo");
  await verifyBrand("initial", null, "É");
  assert((await text("[data-width-readout]")).includes("Tampil saat Expanded"), "Lebar logo tertera saat yang terlihat hanya inisial");
  await sidebar("Expanded");
  await verifyBrand("logo");
  const logoChooser = page.waitForEvent("filechooser");
  await view.getByRole("button", { name: "Ganti logo", exact: true }).click();
  await (await logoChooser).setFiles(logoPath);
  await awaitFile("laraphoenix_colored.png");
  const logoSource = await image.getAttribute("src");
  assert(logoSource.startsWith("blob:") && await text("[data-file-status]") === "Kustom", "Pilih logo memuat file lokal sebagai logo kustom");
  assert(/KB.*2.572 × 792 px.*Siap diunggah/.test(await text("[data-file-meta]")), "Nama, ukuran, dimensi, dan status unggahan terlihat");
  assert((await text("[data-active-asset]")).includes("laraphoenix_colored.png"), "Logo kustom tertera di live preview");
  await unit.selectOption("px");
  await width.fill("90");
  assert(await text("[data-width-readout]") === "90px · 90 px di preview", "Lebar logo berubah langsung ke 90 px");
  await width.fill("500");
  assert(await image.evaluate((node) => node.getBoundingClientRect().width < 256), "Logo lebar dibatasi ruang di sidebar");
  await unit.selectOption("%");
  assert(await unit.locator("option").allTextContents().then((units) => units.join("|") === "%|px|em|rem|pt"), "Kelima satuan lebar tersedia");
  assert(await width.inputValue() === "100", "Persentase dibatasi 100%");
  assert(await text("[data-width-readout]") === "100% · 34 px di preview", "Mode Logo mempertahankan arti persentase lama");
  await unit.selectOption("rem");
  await width.fill("5");
  await preview.screenshot({ path: "preview-logo-kustom.png" });
  await view.getByRole("button", { name: "Submit", exact: true }).click();
  assert((await text("[data-save-message]")).includes("tersimpan untuk sesi preview"), "Submit memberi umpan balik penyimpanan simulasi");
  assert((await text("[data-file-meta]")).includes("Tersimpan di preview"), "File kustom berpindah dari siap diunggah ke tersimpan");
  await remove.click();
  assert(await text("[data-file-status]") === "Bawaan" && await remove.isDisabled(), "Hapus logo mengaktifkan kembali aset bawaan Phoenix");
  await verifyBrand("logo");
  assert(await width.inputValue() === "5" && await unit.inputValue() === "rem", "Menghapus file tidak mereset pengaturan lebar");
  await sidebar("Collapsed");
  await verifyBrand("initial", null, "É");

  await selectMode("icon");
  await view.getByRole("radio", { name: "Ikon saja", exact: true }).check();
  assert(await unit.inputValue() === "%" && await width.inputValue() === "100", "Ikon mempertahankan pengaturan lebarnya sendiri");
  await verifyBrand("icon");
  const collapseWidth = await image.evaluate((node) => node.getBoundingClientRect().width);
  await width.fill("75");
  assert(await text("[data-width-readout]") === "75% · 28 px otomatis saat Collapsed", "Collapsed menampilkan ukuran ikon otomatis meski lebar diubah");
  await sidebar("Expanded");
  await verifyBrand("icon");
  assert(await text("[data-width-readout]") === "75% · 25,5 px di preview", "Lebar pilihan berlaku saat Expanded");
  const iconChooser = page.waitForEvent("filechooser");
  await upload.click();
  await (await iconChooser).setFiles(iconPath);
  await awaitFile("laraphoenix_onlybird_colored.png");
  assert(await text("[data-file-status]") === "Kustom", "Area upload juga membuka pemilih file");
  assert((await image.getAttribute("src")).startsWith("blob:"), "Ganti ikon langsung mengganti gambar sidebar");

  await view.getByRole("radio", { name: "Ikon + nama situs" }).check();
  await verifyBrand("icon-name", "élara studio");
  await sidebar("Collapsed");
  await verifyBrand("icon");
  assert(collapseWidth === 28 && await image.evaluate((node) => node.getBoundingClientRect().width === 28), "Kedua pilihan ikon otomatis memakai wadah 28 px saat Collapsed");

  await upload.evaluate(async (target) => {
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 96;
    const drawing = canvas.getContext("2d");
    drawing.fillStyle = "#5b43ba";
    drawing.fillRect(0, 0, 96, 96);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp"));
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File([blob], "ikon-drop.webp", { type: blob.type }));
    target.dispatchEvent(new DragEvent("dragover", { dataTransfer, bubbles: true, cancelable: true }));
    if (!target.classList.contains("is-dragging")) throw new Error("Drop zone tidak memberi umpan balik");
    target.dispatchEvent(new DragEvent("drop", { dataTransfer, bubbles: true, cancelable: true }));
  });
  await awaitFile("ikon-drop.webp");
  assert((await text("[data-file-meta]")).includes("96 × 96 px"), "Drag-and-drop WebP memperbarui gambar dan info file");
  const validIcon = await image.getAttribute("src");
  await file.setInputFiles({ name: "salah.txt", mimeType: "text/plain", buffer: Buffer.from("bukan gambar") });
  assert((await text("[data-file-error]")).includes("PNG, JPG, atau WebP"), "Validasi menolak format lain");
  await file.setInputFiles({ name: "lebih.png", mimeType: "image/png", buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
  assert((await text("[data-file-error]")).includes("5 MB"), "Validasi menolak file lebih dari 5 MB");
  await file.setInputFiles({ name: "rusak.jpg", mimeType: "image/jpeg", buffer: Buffer.from("gambar rusak") });
  await view.getByText("Gambar tidak bisa dibuka. Coba pilih file lain.", { exact: true }).waitFor({ state: "visible" });
  assert(await image.getAttribute("src") === validIcon, "File tidak valid tidak mengganti ikon aktif");
  await remove.click();
  await verifyBrand("icon");
  assert(await text("[data-file-status]") === "Bawaan" && await remove.isDisabled(), "Hapus ikon mengaktifkan kembali ikon bawaan");

  await selectMode("logo");
  assert(await width.inputValue() === "5" && await unit.inputValue() === "rem", "Lebar logo kembali saat berpindah mode");
  await view.getByRole("button", { name: "Gunakan contoh logo", exact: true }).click();
  assert(await text("[data-file-status]") === "Contoh", "Contoh horizontal bisa diuji kembali");
  await sidebar("Expanded");
  await verifyBrand("logo");
  await page.emulateMedia({ colorScheme: "dark" });
  await preview.screenshot({ path: "preview-logo-gelap.png" });

  for (const available of [320, 390, 665, 666, 736, 1024]) {
    await page.setViewportSize({ width: available + 32, height: 1250 });
    const layout = await preview.evaluate((node) => {
      const form = node.querySelector(".ph-form").getBoundingClientRect();
      const live = node.querySelector(".ph-live-panel").getBoundingClientRect();
      return {
        width: window.innerWidth,
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        overlap: form.right > live.left && form.bottom > live.top
      };
    });
    assert(layout.width === available && !layout.overflow && !layout.overlap, "Layout " + available + " px tetap terbaca");
  }
  await page.setViewportSize({ width: 352, height: 1400 });
  await page.emulateMedia({ colorScheme: "light" });
  await selectMode("icon");
  await field.fill("LaraPhoenix CMS");
  await sidebar("Collapsed");
  await preview.screenshot({ path: "preview-ikon-mobile.png" });

  return { total: checks.length, checks };
}
