async (page) => {
  const view = page.frameLocator("iframe#codex-visualization");
  const settings = view.locator("#ph-branding-preview");
  const brand = view.locator("[data-brand]");
  const siteName = view.getByRole("textbox", { name: "Site Name" });
  const fileInput = view.locator("#ph-sidebar-asset");
  const logoWidth = view.locator("#ph-logo-size");
  const logoAsset = "D:/Laragon/www/laravel-13-phoenix/public/assets/logos/laraphoenix_colored.png";
  const iconAsset = "D:/Laragon/www/laravel-13-phoenix/public/assets/logos/laraphoenix_onlybird_colored.png";
  const initialIconAsset = "D:/Laragon/www/laravel-13-phoenix/public/assets/logos/laraphoenix_onlybird_colored_2.png";
  const verified = [];

  function check(condition, description) {
    if (!condition) throw new Error(description);
    verified.push(description);
  }

  async function chooseMode(mode) {
    await view.locator('[name="ph-brand-mode"][value="' + mode + '"] + .ph-mode-face').click();
  }

  async function chooseIconStyle(style) {
    await view.getByRole("radio", { name: style, exact: true }).check();
  }

  async function toggleSidebar(label) {
    const button = view.getByRole("button", { name: label, exact: true });
    await button.click();
    if (await button.getAttribute("aria-pressed") !== "true") throw new Error(label + " tidak aktif");
  }

  async function text(selector) {
    return (await view.locator(selector).textContent()).trim();
  }

  async function verifyBrand(expected, name, initial) {
    const actual = await brand.evaluate(async (element) => {
      const image = element.querySelector("[data-brand-image]");
      const nameField = element.querySelector("[data-brand-name]");
      const initialField = element.querySelector("[data-brand-initial]");
      if (!image.hidden) await image.decode();
      return {
        mode: element.dataset.show,
        name: nameField.hidden ? null : nameField.textContent,
        initial: initialField.hidden ? null : initialField.textContent,
        image: image.hidden ? null : {
          width: image.getBoundingClientRect().width,
          height: image.getBoundingClientRect().height,
          source: image.getAttribute("src").split(":")[0],
          objectFit: getComputedStyle(image).objectFit
        }
      };
    });
    const needsImage = ["icon", "icon-name", "logo"].includes(expected);
    check(
      actual.mode === expected && actual.name === name && actual.initial === initial && Boolean(actual.image) === needsImage,
      "Tampilan " + expected + " cocok: " + JSON.stringify({ name, initial, needsImage })
    );
    return actual.image;
  }

  async function awaitFile(name) {
    await view.getByText(name, { exact: true }).waitFor({ state: "visible" });
  }

  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1056, height: 760 });
  await settings.waitFor({ state: "visible" });
  await chooseMode("icon");
  await chooseIconStyle("Ikon + nama situs");
  await toggleSidebar("Expanded");
  await siteName.fill("LaraPhoenix CMS");
  await fileInput.setInputFiles(initialIconAsset);
  await awaitFile("laraphoenix_onlybird_colored_2.png");
  await view.getByRole("button", { name: "Hapus file ikon" }).click();
  await view.getByRole("button", { name: "Gunakan gambar contoh" }).click();
  await verifyBrand("icon-name", "LaraPhoenix CMS", null);
  await settings.screenshot({ path: "preview-desktop.png" });

  await siteName.fill("  élara studio  ");
  await chooseMode("name");
  check(!(await view.locator("[data-asset-fields]").isVisible()), "Nama situs menyembunyikan area file");
  check(!(await view.locator("[data-icon-options]").isVisible()), "Nama situs menyembunyikan pengaturan ikon");
  await verifyBrand("name", "élara studio", null);
  await toggleSidebar("Collapsed");
  await verifyBrand("initial", null, "É");
  check(await text("[data-result]") === "Inisial É", "Status preview menyebut inisial kapital");

  await chooseMode("logo");
  await verifyBrand("initial", null, "É");
  check(!(await view.locator("[data-icon-options]").isVisible()), "Logo menyembunyikan pilihan ikon");
  await toggleSidebar("Expanded");
  await verifyBrand("logo", null, null);
  await fileInput.setInputFiles(logoAsset);
  await awaitFile("laraphoenix_colored.png");
  const logo = await verifyBrand("logo", null, null);
  check(logo.source === "blob" && logo.objectFit === "contain", "Logo lokal tampil dengan proporsi terjaga");
  await view.getByRole("combobox", { name: "Satuan lebar logo" }).selectOption("px");
  await logoWidth.fill("90");
  const resized = await verifyBrand("logo", null, null);
  check(Math.abs(resized.width - 90) < 1, "Lebar logo berubah langsung ke 90 px");
  await logoWidth.fill("500");
  const capped = await verifyBrand("logo", null, null);
  check(capped.width < 236, "Logo lebar tetap berada di dalam sidebar");
  await view.getByRole("combobox", { name: "Satuan lebar logo" }).selectOption("%");
  check(await logoWidth.inputValue() === "100", "Persentase lebar logo dibatasi 100%");
  await toggleSidebar("Collapsed");
  await verifyBrand("initial", null, "É");

  await chooseMode("icon");
  check(!(await view.locator("[data-logo-width]").isVisible()), "Ukuran ikon otomatis tanpa kolom lebar logo");
  await chooseIconStyle("Ikon saja");
  const iconCollapsedOnly = await verifyBrand("icon", null, null);
  await toggleSidebar("Expanded");
  const iconExpandedOnly = await verifyBrand("icon", null, null);
  check(iconCollapsedOnly.width === 28 && iconExpandedOnly.width === 34, "Ikon saja mengisi 28 px collapsed dan 34 px expanded");

  await chooseIconStyle("Ikon + nama situs");
  await verifyBrand("icon-name", "élara studio", null);
  await toggleSidebar("Collapsed");
  const iconCollapsedWithName = await verifyBrand("icon", null, null);
  check(iconCollapsedWithName.width === iconCollapsedOnly.width, "Kedua pilihan ikon memakai ukuran collapsed yang sama");

  await fileInput.setInputFiles(iconAsset);
  await awaitFile("laraphoenix_onlybird_colored.png");
  check((await verifyBrand("icon", null, null)).source === "blob", "PNG pilihan pengguna tampil di sidebar");
  check(await text("[data-file-meta]") === "684 × 680 px", "Dimensi file PNG tampil di area upload");
  await chooseMode("logo");
  check(await text("[data-file-name]") === "laraphoenix_colored.png", "Upload logo dipertahankan saat berpindah tipe");
  await chooseMode("icon");
  check(await text("[data-file-name]") === "laraphoenix_onlybird_colored.png", "Upload ikon dipertahankan saat berpindah tipe");

  const jpeg = await settings.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 144;
    const drawing = canvas.getContext("2d");
    drawing.fillStyle = "#5b43ba";
    drawing.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg").split(",")[1];
  });
  await fileInput.setInputFiles({ name: "ikon-uji-potret.jpg", mimeType: "image/jpeg", buffer: Buffer.from(jpeg, "base64") });
  await awaitFile("ikon-uji-potret.jpg");
  check(await text("[data-file-meta]") === "48 × 144 px", "JPEG potret lolos dan mempertahankan aspek melalui object-fit");

  await view.locator("[data-upload]").evaluate(async (dropzone) => {
    const canvas = document.createElement("canvas");
    canvas.width = 144;
    canvas.height = 48;
    const drawing = canvas.getContext("2d");
    drawing.fillStyle = "#5b43ba";
    drawing.fillRect(0, 0, canvas.width, canvas.height);
    const webp = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp"));
    const transfer = new DataTransfer();
    transfer.items.add(new File([webp], "ikon-uji-lebar.webp", { type: webp.type }));
    dropzone.dispatchEvent(new DragEvent("dragover", { dataTransfer: transfer, bubbles: true, cancelable: true }));
    if (!dropzone.classList.contains("is-dragging")) throw new Error("Keadaan drag tidak terlihat");
    dropzone.dispatchEvent(new DragEvent("drop", { dataTransfer: transfer, bubbles: true, cancelable: true }));
  });
  await awaitFile("ikon-uji-lebar.webp");
  check(await text("[data-file-meta]") === "144 × 48 px", "Drag-and-drop menerima gambar WebP");

  await fileInput.setInputFiles({ name: "salah.txt", mimeType: "text/plain", buffer: Buffer.from("bukan gambar") });
  check(await text("[data-file-error]") === "Gunakan gambar PNG, JPG, atau WebP.", "Format di luar PNG/JPG/WebP ditolak");
  await fileInput.setInputFiles({ name: "kelebihan.png", mimeType: "image/png", buffer: Buffer.alloc(5 * 1024 * 1024 + 1) });
  check(await text("[data-file-error]") === "Ukuran file melebihi 5 MB.", "Gambar di atas 5 MB ditolak");
  await fileInput.setInputFiles({ name: "rusak.png", mimeType: "image/png", buffer: Buffer.from("gambar rusak") });
  await view.getByText("Gambar tidak bisa dibuka. Coba pilih file lain.").waitFor({ state: "visible" });
  check(await text("[data-file-name]") === "ikon-uji-lebar.webp", "File rusak ditolak dan file valid sebelumnya dipertahankan");

  await view.getByRole("button", { name: "Hapus file ikon" }).click();
  await verifyBrand("initial", null, "É");
  await toggleSidebar("Expanded");
  await verifyBrand("name", "élara studio", null);
  await view.getByRole("button", { name: "Gunakan gambar contoh" }).click();
  await verifyBrand("icon-name", "élara studio", null);

  await siteName.fill("    ");
  await toggleSidebar("Collapsed");
  await chooseMode("name");
  await verifyBrand("initial", null, "—");
  await siteName.fill("LaraPhoenix CMS");
  await siteName.press("Tab");
  await view.getByRole("radio", { name: "Nama situs" }).press("ArrowRight");
  check(await view.getByRole("radio", { name: "Logo", exact: true }).isChecked(), "Pilihan tipe bisa diakses dengan keyboard");
  await toggleSidebar("Expanded");
  await view.getByRole("button", { name: "Hapus file logo" }).click();
  await verifyBrand("name", "LaraPhoenix CMS", null);
  await view.getByRole("button", { name: "Gunakan gambar contoh" }).click();
  await verifyBrand("logo", null, null);
  await settings.screenshot({ path: "preview-logo.png" });

  for (const width of [320, 390, 665, 666, 736, 1024]) {
    await page.setViewportSize({ width: width + 32, height: 1200 });
    const layout = await settings.evaluate((element) => {
      const controls = element.querySelector(".ph-form").getBoundingClientRect();
      const preview = element.querySelector(".ph-live-panel").getBoundingClientRect();
      return {
        viewport: window.innerWidth,
        overflowing: document.documentElement.scrollWidth > window.innerWidth + 1,
        overlap: controls.right > preview.left && controls.bottom > preview.top
      };
    });
    check(layout.viewport === width && !layout.overflowing && !layout.overlap, "Layout " + width + " px tanpa overflow horizontal dan panel tumpang tindih");
  }

  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.setViewportSize({ width: 422, height: 1200 });
  await chooseMode("icon");
  await toggleSidebar("Collapsed");
  await verifyBrand("icon", null, null);
  await settings.screenshot({ path: "preview-mobile-dark.png" });
  return { total: verified.length, checks: verified };
}
