import { expect, test } from '@playwright/test';

test.describe('BAZNAS Digital — Edisi Ramadhan 1448 H (v2.0 Concept) E2E Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
  });

  test('TC-01: Kalkulator Zakat RI (SK No. 15/2026) + Validasi Input Error', async ({ page }) => {
    await page.getByTestId('nav-tab-zakat').click();
    await expect(page.getByText('SK Ketua BAZNAS RI No. 15 Tahun 2026')).toBeVisible();

    const incomeInput = page.getByTestId('zakat-income-input');
    await incomeInput.fill('');
    await page.getByTestId('zakat-pay-cta').click();
    await expect(page.getByTestId('zakat-input-error')).toBeVisible();

    await incomeInput.fill('10000000');
    await expect(page.getByTestId('zakat-result-status')).toContainText('Wajib Zakat Penghasilan');
    await expect(page.getByTestId('zakat-result-amount')).toContainText('Rp250.000');
  });

  test('TC-02: Checkout <= 3 Langkah -> BSZ Digital -> Simpan & Persistensi Riwayat', async ({
    page,
  }) => {
    await page.getByTestId('nav-tab-zakat').click();
    await page.getByTestId('zakat-income-input').fill('10000000');
    await page.getByTestId('zakat-pay-cta').click();

    // Step 1: Error validation for < Rp10.000 then valid amount
    await expect(page.getByTestId('checkout-step-1')).toBeVisible();
    await page.getByTestId('checkout-amount-input').fill('5000');
    await page.getByTestId('checkout-next-btn').click();
    await expect(page.getByTestId('checkout-amount-error')).toBeVisible();

    await page.getByTestId('checkout-amount-input').fill('250000');
    await page.getByTestId('checkout-next-btn').click();

    // Step 2: Default Muzaki name & invalid email rejection
    await expect(page.getByTestId('checkout-step-2')).toBeVisible();
    await expect(page.getByTestId('checkout-name-input')).toHaveValue('Agus Dwi Marsono');

    await page.getByTestId('checkout-email-input').fill('email-tidak-valid');
    await page.getByTestId('checkout-submit-btn').click();
    await expect(page.getByTestId('checkout-step2-error')).toBeVisible();

    await page.getByTestId('checkout-email-input').fill('agus.muzaki@demo.id');
    await page.getByTestId('checkout-submit-btn').click();

    // Step 3: BSZ Digital issued & saved
    await expect(page.getByTestId('checkout-step-3')).toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('bsz-card')).toBeVisible();
    const bszText = (await page.getByTestId('bsz-number').textContent()) ?? '';
    expect(bszText).toContain('BSZ-1448H-DEMO-');

    await page.getByTestId('bsz-close-btn').click();

    // Verify saved in Akun tab & persists across page.reload()
    await page.getByTestId('nav-tab-akun').click();
    await expect(page.getByTestId('akun-bsz-history-list')).toContainText(
      bszText.replace('No. ', '').trim()
    );

    await page.reload();
    await page.getByTestId('nav-tab-akun').click();
    await expect(page.getByTestId('akun-bsz-history-list')).toContainText(
      bszText.replace('No. ', '').trim()
    );
  });

  test('TC-03: Program Donasi — Search, Filter Kategori, Empty State, & Reset Filter', async ({
    page,
  }) => {
    await page.getByTestId('nav-tab-zakat').click();
    await page.getByTestId('zakat-subtab-program').click();

    await page.getByTestId('program-search-input').fill('tidak-ada-xyz');
    await expect(page.getByTestId('program-empty-state')).toBeVisible();

    await page.getByTestId('program-reset-filter-btn').click();
    await expect(page.getByTestId('program-empty-state')).toBeHidden();
    await expect(page.getByTestId('program-card-prog-paket-ramadhan')).toBeVisible();
    await expect(page.getByTestId('program-card-prog-tanggap-bencana')).toBeVisible();
  });

  test('TC-04: Beranda 5 Kubah Waktu Shalat -> Layar Detail Waktu Shalat & Mutabaah', async ({
    page,
  }) => {
    await expect(page.getByTestId('home-prayer-count')).toContainText('2/5 tercatat');
    await page.getByTestId('prayer-pill-maghrib').click();

    await expect(page.getByTestId('prayer-detail-screen')).toBeVisible();
    await expect(page.getByTestId('prayer-detail-title')).toContainText('Maghrib pukul');

    await page.getByTestId('prayer-detail-pill-isya').click();
    await expect(page.getByTestId('prayer-detail-title')).toContainText('Isya pukul');

    await page.getByTestId('prayer-detail-checkin-isya').click();
    await page.getByTestId('prayer-detail-back-btn').click();

    await expect(page.getByTestId('home-prayer-count')).toContainText('3/5 tercatat');
    await expect(page.getByTestId('prayer-status-done-isya')).toBeVisible();
  });

  test("TC-05: Tab Al-Qur'an — Search Surah, Mode Editorial <-> Mushaf, Bookmark, & Audio Bar", async ({
    page,
  }) => {
    await page.getByTestId('nav-tab-quran').click();
    await page.getByTestId('quran-search-input').fill('At-Taubah');

    await expect(page.getByTestId('quran-surah-card-9')).toBeVisible();
    await page.getByTestId('quran-surah-card-9').click();

    await expect(page.getByTestId('quran-editorial-view')).toBeVisible();
    await page.getByTestId('quran-mode-mushaf').click();
    await expect(page.getByTestId('quran-mushaf-view')).toBeVisible();

    await page.getByTestId('quran-mode-editorial').click();
    await page.getByTestId('quran-bookmark-btn-9-60').click();
    await page.getByTestId('quran-audio-toggle').click();
    await expect(page.getByText('Tilawah (Simulasi)')).toBeVisible();
  });

  test('TC-06: Tab Ibadah — Tasbih 3D Interaktif & Tema Butiran + Counter Emas + Kiblat 3 Mode', async ({
    page,
  }) => {
    await page.getByTestId('nav-tab-ibadah').click();
    await page.getByTestId('ibadah-subtab-tasbih').click();
    await expect(page.getByTestId('tasbih-beads-view')).toBeVisible();

    const beforeCount = (await page.getByTestId('tasbih-count-display').textContent()) ?? '';
    // Tap saja pada Mode Tasbih 3D TIDAK boleh menambah hitungan (harus digeser ke kiri!)
    await page.getByTestId('tasbih-tap-btn').click();
    await expect(page.getByTestId('tasbih-count-display')).toHaveText(beforeCount);

    // Geser butiran ke kiri -> harus menambah hitungan
    const stageBox = await page.getByTestId('tasbih-tap-btn').boundingBox();
    expect(stageBox).not.toBeNull();
    if (stageBox) {
      const startX = stageBox.x + stageBox.width * 0.72;
      const y = stageBox.y + stageBox.height * 0.6;
      await page.mouse.move(startX, y);
      await page.mouse.down();
      await page.mouse.move(startX - 110, y, { steps: 8 });
      await page.mouse.up();
    }
    const afterCount = (await page.getByTestId('tasbih-count-display').textContent()) ?? '';
    expect(afterCount).not.toEqual(beforeCount);

    // Switch 3D bead material theme -> Batu Akik
    await page.getByTestId('tasbih-theme-btn').click();
    await expect(page.getByTestId('tasbih-theme-picker')).toBeVisible();
    await page.getByTestId('tasbih-bead-theme-agate').click();

    await page.getByTestId('tasbih-mode-toggle').click();
    await expect(page.getByTestId('tasbih-counter-view')).toBeVisible();
    await page.getByTestId('tasbih-preset-66').click();
    const counterBefore = Number(await page.getByTestId('tasbih-count-display').textContent());
    await page.getByTestId('tasbih-tap-btn').click();
    await expect(page.getByTestId('tasbih-count-display')).toHaveText(String(counterBefore + 1));
    await page.getByTestId('tasbih-counter-minus-btn').click();
    await expect(page.getByTestId('tasbih-count-display')).toHaveText(String(counterBefore));

    await page.getByTestId('ibadah-subtab-kiblat').click();
    await page.getByTestId('qibla-align-btn').click();
    await expect(page.getByTestId('qibla-lock-badge')).toContainText('Menghadap Kiblat');

    await page.getByTestId('qibla-mode-statis').click();
    await page.getByTestId('qibla-mode-peta').click();
    await expect(page.getByTestId('qibla-map-view')).toBeVisible();
  });

  test('TC-07: Tema Light <-> Dark, Dashboard 8 Asnaf, Audit Modal, & Responsive 390x844', async ({
    page,
  }) => {
    // Toggle Light -> Dark on Desktop
    await page.getByTestId('theme-toggle-btn').click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    // Open & close Audit Modal
    await page.getByTestId('open-audit-modal-btn').click();
    await expect(page.getByTestId('audit-modal')).toBeVisible();
    await page.getByTestId('close-audit-modal-btn').click();
    await expect(page.getByTestId('audit-modal')).toBeHidden();

    // Check 8 Asnaf Dashboard in Akun Tab
    await page.getByTestId('nav-tab-akun').click();
    await expect(page.getByTestId('akun-asnaf-chart')).toBeVisible();

    // Verify 390x844 Mobile Native Fullscreen (no Desktop Showcase Wrapper & 0 horizontal overflow)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(page.getByTestId('wrapper-frame-toggle')).toHaveCount(0);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
