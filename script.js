/**
 * SCRIPT SISTEM PAKAR PENYAKIT PENCERNAAN
 * Metode Certainty Factor
 *
 * Terintegrasi dengan:
 * - index.html
 * - knowledge-base.js (TIDAK DIUBAH RUMUS/ATURANNYA)
 *
 * Sumber:
 * Suarnatha & Gunawan (2022)
 */
document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const KB = window.KNOWLEDGE_BASE;
  if (!KB) {
    console.error(
      "Basis pengetahuan tidak ditemukan. Pastikan knowledge-base.js dipanggil sebelum script.js."
    );
    return;
  }
  // ==========================================
  // 1. METADATA EDUKASI & VISUAL (NON-HITUNG)
  // ==========================================
  const DISEASE_INFO = Object.freeze({
    P001: {
      sourceTag: "Catatan edukasi (di luar Tabel 3)",
      explanation:
        "Peradangan pada lapisan mukosa lambung yang sering memicu nyeri ulu hati, kembung, mual, muntah, atau sering bersendawa.",
      prevention:
        "Makan tepat waktu, batasi makanan terlalu pedas/asam/berlemak, kurangi kafein dan alkohol, serta kelola stres.",
      solution:
        "Konsumsi makanan porsi kecil tapi sering, hindari langsung berbaring setelah makan, dan konsultasikan penggunaan antasida/obat lambung ke dokter."
    },
    P002: {
      sourceTag: "Catatan edukasi (di luar Tabel 3)",
      explanation:
        "Kondisi buang air besar encer dengan frekuensi lebih sering, kerap disertai kram perut, mual, muntah, atau tanda dehidrasi.",
      prevention:
        "Biasakan cuci tangan pakai sabun, pastikan air minum matang, serta jaga kebersihan makanan dan sanitasi.",
      solution:
        "Fokus rehidrasi (oralit/cairan elektrolit), pilih makanan lunak rendah serat sementara, dan segera periksa bila ada demam tinggi atau darah pada tinja."
    },
    P003: {
      sourceTag: "Catatan edukasi (di luar Tabel 3)",
      explanation:
        "Naiknya asam lambung ke kerongkongan yang dapat menimbulkan sensasi terbakar di dada (heartburn), sulit menelan, atau suara serak.",
      prevention:
        "Hindari makan larut malam, batasi kopi/cokelat/makanan berlemak, dan pertahankan berat badan ideal.",
      solution:
        "Tinggikan posisi kepala saat tidur, pakai baju yang tidak terlalu ketat, dan konsultasikan terapi penekan asam ke dokter."
    },
    P004: {
      sourceTag: "Catatan edukasi (di luar Tabel 3)",
      explanation:
        "Pembengkakan pembuluh darah di sekitar anus/rektum yang dapat memicu nyeri dubur, gatal, rasa panas, pendarahan ringan, atau tonjolan.",
      prevention:
        "Cukupi serat sayur/buah dan air putih, hindari mengejan berlebihan, serta jangan menunda buang air besar.",
      solution:
        "Lakukan sitz bath (rendam air hangat), jaga kebersihan area dubur, dan periksakan ke dokter bila perdarahan berulang atau nyeri hebat."
    },
    P005: {
      sourceTag: "Rujukan: Gambar 4 jurnal",
      explanation:
        "Tipes atau demam tifoid adalah penyakit yang terjadi karena infeksi bakteri Salmonella typhi yang menyebar melalui makanan dan minuman yang telah terkontaminasi, serta dapat membahayakan nyawa jika tidak ditangani dengan baik dan secepatnya.",
      prevention:
        "Pencegahan dapat dilakukan dengan vaksinasi tifoid (anjuran pemerintah, bukan kategori wajib), menjaga kebersihan makanan dan minuman, menghindari makan di tempat terbuka yang mudah terpapar bakteri, serta mengonsumsi air kemasan.",
      solution:
        "Penanganan paling efektif adalah pemberian terapi antibiotik sedini mungkin serta obat penurun demam bila perlu. Pengobatan dapat dilakukan di rumah sakit, atau di rumah bila gejala masih ringan dan terdeteksi lebih cepat."
    },
    P006: {
      sourceTag: "Catatan edukasi (di luar Tabel 3)",
      explanation:
        "Peradangan akut pada usus buntu yang khas dengan nyeri perut kanan bawah, kembung, penurunan nafsu makan, mual, muntah, atau demam.",
      prevention:
        "Jaga pola makan seimbang dan kebersihan saluran cerna, meski apendisitis akut tidak selalu bisa dicegah sepenuhnya.",
      solution:
        "Cari pertolongan medis darurat (IGD) sesegera mungkin; jangan menunda evaluasi dokter atau menebak obat pereda nyeri sendiri."
    }
  });
  const DISEASE_ART_PALETTE = Object.freeze({
    P001: { a: "#0f172a", b: "#1d4ed8", accent: "#38bdf8", label: "MUKOSA LAMBUNG" },
    P002: { a: "#0f172a", b: "#0e7490", accent: "#22d3ee", label: "SALURAN USUS" },
    P003: { a: "#172554", b: "#2563eb", accent: "#67e8f9", label: "REFLUKS ESOFAGUS" },
    P004: { a: "#0f172a", b: "#1e40af", accent: "#06b6d4", label: "VASKULAR REKTAL" },
    P005: { a: "#0f172a", b: "#1d4ed8", accent: "#a5f3fc", label: "SALMONELLA TYPHI" },
    P006: { a: "#1e1b4b", b: "#1d4ed8", accent: "#22d3ee", label: "APENDIKS AKUT" }
  });
  const JOURNAL_PRESET = Object.freeze({
    G024: 1.0,
    G004: 1.0,
    G012: 0.8,
    G008: 1.0,
    G015: 0.8,
    G023: 1.0,
    G005: 1.0,
    G006: 0.8
  });
  const HISTORY_STORAGE_KEY = "medexpert_cf_history_v1";
  const MAX_HISTORY_ITEMS = 8;
  // ==========================================
  // 2. ELEMEN HTML
  // ==========================================
  const symptomList = document.getElementById("symptom-list");
  const symptomSearch = document.getElementById("search-symptom");
  const selectedCount = document.getElementById("selected-count");
  const selectionInfo = document.getElementById("selection-info");
  const selectedChips = document.getElementById("selected-chips");
  const filterAllBtn = document.getElementById("filter-all");
  const filterSelectedBtn = document.getElementById("filter-selected");
  const presetJournalBtn = document.getElementById("preset-journal-btn");
  const resetButton = document.getElementById("reset-button");
  const diagnoseButton = document.getElementById("diagnose-button");
  const floatingDiagnoseBtn = document.getElementById("floating-diagnose-btn");
  const floatingDiagnoseCount = document.getElementById("floating-diagnose-count");
  const repeatButton = document.getElementById("repeat-button");
  const copySummaryBtn = document.getElementById("copy-summary-btn");
  const printResultBtn = document.getElementById("print-result-btn");
  const resultSection = document.getElementById("result-section");
  const resultContent = document.getElementById("result-content");
  const historyListEl = document.getElementById("history-list");
  const clearHistoryBtn = document.getElementById("clear-history-btn");
  const openKbModalBtn = document.getElementById("open-kb-modal");
  const drawerOpenKbBtn = document.getElementById("drawer-open-kb");
  const closeKbModalBtn = document.getElementById("close-kb-modal");
  const kbModal = document.getElementById("kb-modal");
  const kbModalBody = document.getElementById("kb-modal-body");
  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const closeMobileDrawerBtn = document.getElementById("close-mobile-drawer");
  const requiredElements = {
    symptomList,
    selectedCount,
    resetButton,
    diagnoseButton,
    resultSection,
    resultContent
  };
  const missingElements = Object.entries(requiredElements)
    .filter(([, el]) => !el)
    .map(([name]) => name);
  if (missingElements.length > 0) {
    console.error("Elemen HTML tidak ditemukan:", missingElements.join(", "));
    return;
  }
  // ==========================================
  // 3. STATE
  // ==========================================
  const selectedEvidence = new Map();
  let filterMode = "all";
  let activeKbTab = "diseases";
  let lastDiagnosisOutput = null;
  // ==========================================
  // 4. HELPER
  // ==========================================
  function formatPercentage(value) {
    return Number(value).toFixed(2).replace(/\.?0+$/, "");
  }
  function getSymptomName(code) {
    return KB.SYMPTOMS.find(item => item.code === code)?.name || code;
  }
  function getConfidenceLabel(value) {
    if (value === null || value === undefined) return "Belum dipilih";
    return KB.CONFIDENCE_LEVELS.find(level => level.value === value)?.label || String(value);
  }
  function getSymptomsForDisease(diseaseCode) {
    const codes = new Set();
    KB.RULES
      .filter(rule => rule.diseaseCode === diseaseCode)
      .forEach(rule => rule.symptomCodes.forEach(code => codes.add(code)));
    return [...codes];
  }
  function showMessage(message, type = "info") {
    if (!selectionInfo) return;
    selectionInfo.textContent = message;
    selectionInfo.dataset.type = type;
  }
  function clearMessage() {
    if (!selectionInfo) return;
    selectionInfo.textContent = "";
    delete selectionInfo.dataset.type;
  }
  function scrollToConsultation() {
    const target = symptomList.closest(".panel") || symptomList;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function syncFilterButtons() {
    filterAllBtn?.classList.toggle("is-active", filterMode === "all");
    filterSelectedBtn?.classList.toggle("is-active", filterMode === "selected");
  }
  function syncFloatingDiagnoseBtn() {
    if (!floatingDiagnoseBtn) return;
    const total = selectedEvidence.size;
    if (floatingDiagnoseCount) {
      floatingDiagnoseCount.textContent = String(total);
    }
    const isOverlayOpen = Boolean(
      (kbModal && !kbModal.hidden) ||
      (mobileDrawer && !mobileDrawer.hidden)
    );
    const isResultVisible = Boolean(resultSection && !resultSection.hidden);
    floatingDiagnoseBtn.hidden = total === 0 || isOverlayOpen || isResultVisible;
  }
  // ==========================================
  // 5. SHOWCASE BASIS PENGETAHUAN (FOTO/ART + DETAIL)
  // ==========================================
  function createShowcaseMedia(diseaseCode, diseaseName) {
    const palette = DISEASE_ART_PALETTE[diseaseCode] || {
      a: "#0f172a",
      b: "#1d4ed8",
      accent: "#06b6d4",
      label: "SISTEM PAKAR"
    };
    const media = document.createElement("div");
    media.className = "showcase-media";
    const art = document.createElement("div");
    art.className = "showcase-art";
    art.style.setProperty("--art-a", palette.a);
    art.style.setProperty("--art-b", palette.b);
    art.style.setProperty("--art-accent", palette.accent);
    art.innerHTML = `
      <span class="showcase-art-code">${diseaseCode}</span>
      <span class="showcase-art-label">${palette.label}</span>
      <svg class="showcase-art-wave" viewBox="0 0 320 90" fill="none" aria-hidden="true">
        <path d="M0 58 C 55 24, 105 84, 165 48 C 220 15, 270 68, 320 34 L320 90 L0 90 Z" fill="rgba(255,255,255,0.14)" />
        <circle cx="258" cy="34" r="24" fill="rgba(255,255,255,0.12)" />
      </svg>
    `;
    const candidates = [
      `assets/diseases/${diseaseCode}.jpg`,
      `assets/diseases/${diseaseCode}.png`,
      `assets/diseases/${diseaseCode}.webp`
    ];
    let candidateIndex = 0;
    const img = document.createElement("img");
    img.className = "showcase-photo";
    img.alt = `Ilustrasi ${diseaseName}`;
    img.loading = "lazy";
    img.hidden = true;
    img.addEventListener("load", () => {
      art.hidden = true;
      img.hidden = false;
    });
    img.addEventListener("error", () => {
      candidateIndex += 1;
      if (candidateIndex < candidates.length) {
        img.src = candidates[candidateIndex];
      } else {
        img.remove();
        art.hidden = false;
      }
    });
    media.appendChild(art);
    media.appendChild(img);
    img.src = candidates[0];
    return media;
  }
  function renderDiseaseShowcase() {
    const grid = document.getElementById("disease-showcase-grid");
    if (!grid) return;
    grid.replaceChildren();
    KB.DISEASES.forEach(disease => {
      const info = DISEASE_INFO[disease.code];
      const symptomCodes = getSymptomsForDisease(disease.code);
      const symptomNames = symptomCodes.map(code => getSymptomName(code)).join("; ");
      const card = document.createElement("article");
      card.className = "disease-showcase-card";
      const media = createShowcaseMedia(disease.code, disease.name);
      const body = document.createElement("div");
      body.className = "showcase-card-body";
      const top = document.createElement("div");
      top.className = "showcase-card-top";
      top.innerHTML = `<span class="showcase-code">${disease.code}</span><span class="showcase-tag">Basis pengetahuan</span>`;
      const title = document.createElement("h3");
      title.textContent = disease.name;
      const caption = document.createElement("p");
      caption.className = "showcase-caption";
      caption.textContent = info?.sourceTag || "Referensi: Suarnatha & Gunawan (2022)";
      const chips = document.createElement("div");
      chips.className = "showcase-chips";
      symptomCodes.forEach(code => {
        const chip = document.createElement("span");
        chip.className = "showcase-chip";
        chip.title = getSymptomName(code);
        chip.textContent = code;
        chips.appendChild(chip);
      });
      const details = document.createElement("details");
      details.className = "showcase-details";
      const summary = document.createElement("summary");
      summary.textContent = "Lihat detail penyakit";
      const detailContent = document.createElement("div");
      detailContent.className = "showcase-details-body";
      detailContent.innerHTML = `
        <p><strong>Gejala terkait:</strong> ${symptomNames}</p>
        <p><strong>Penjelasan:</strong> ${info?.explanation || "-"}</p>
        <p><strong>Pencegahan:</strong> ${info?.prevention || "-"}</p>
        <p><strong>Solusi:</strong> ${info?.solution || "-"}</p>
      `;
      details.appendChild(summary);
      details.appendChild(detailContent);
      body.appendChild(top);
      body.appendChild(title);
      body.appendChild(caption);
      body.appendChild(chips);
      body.appendChild(details);
      card.appendChild(media);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }
  function initAboutMedia() {
    const container = document.querySelector(".about-visual-art");
    const img = document.getElementById("about-photo");
    if (!container || !img) return;
    const svg = document.getElementById("about-svg") || container.querySelector("svg");
    const showPhoto = () => {
      if (svg) svg.hidden = true;
      container.classList.add("has-photo");
      img.hidden = false;
    };
    const showFallback = () => {
      img.hidden = true;
      container.classList.remove("has-photo");
      if (svg) svg.hidden = false;
    };
    img.addEventListener("load", showPhoto);
    img.addEventListener("error", showFallback);
    if (img.complete) {
      if (img.naturalWidth > 0) showPhoto();
      else showFallback();
    }
  }
  // ==========================================
  // 6. UPDATE COUNTER & CHIPS
  // ==========================================
  function renderSelectedChips() {
    if (!selectedChips) return;
    selectedChips.replaceChildren();
    if (selectedEvidence.size === 0) {
      const hint = document.createElement("span");
      hint.className = "chips-empty";
      hint.textContent = "Belum ada gejala terpilih. Centang gejala di bawah atau klik Preset Jurnal.";
      selectedChips.appendChild(hint);
      return;
    }
    [...selectedEvidence.entries()].forEach(([code, value]) => {
      const chip = document.createElement("div");
      chip.className = "symptom-chip";
      const title = document.createElement("span");
      title.className = "chip-title";
      title.textContent = `${code} · ${getSymptomName(code)}`;
      const select = createConfidenceSelect(
        { code, name: getSymptomName(code) },
        value,
        true
      );
      select.className = "confidence-control chip-select";
      select.dataset.code = code;
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "chip-remove";
      removeBtn.dataset.removeCode = code;
      removeBtn.setAttribute("aria-label", `Hapus ${getSymptomName(code)}`);
      removeBtn.textContent = "×";
      chip.appendChild(title);
      chip.appendChild(select);
      chip.appendChild(removeBtn);
      selectedChips.appendChild(chip);
    });
  }
  function updateSelectedCount() {
    const total = selectedEvidence.size;
    selectedCount.textContent = `${total} dipilih`;
    if (filterSelectedBtn) {
      filterSelectedBtn.textContent = `Hanya yang dipilih (${total})`;
    }
    renderSelectedChips();
    syncFloatingDiagnoseBtn();
    if (total === 0) {
      showMessage("Silakan pilih gejala yang dirasakan.");
      return;
    }
    const incomplete = [...selectedEvidence.values()].filter(v => v === null).length;
    if (incomplete > 0) {
      showMessage(`${total} gejala dipilih. ${incomplete} belum diberi tingkat keyakinan.`);
    } else {
      showMessage(`${total} gejala dipilih dan siap dianalisis.`);
    }
  }
  // ==========================================
  // 7. DROPDOWN KEYAKINAN & DAFTAR GEJALA
  // ==========================================
  function createConfidenceSelect(symptom, selectedValue, isSelected) {
    const select = document.createElement("select");
    select.className = "confidence-control";
    select.disabled = !isSelected;
    select.setAttribute("aria-label", `Tingkat keyakinan untuk ${symptom.name}`);
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Pilih keyakinan";
    select.appendChild(placeholder);
    KB.CONFIDENCE_LEVELS.forEach(level => {
      const option = document.createElement("option");
      option.value = String(level.value);
      option.textContent = `${level.label} (${level.value.toFixed(1)})`;
      select.appendChild(option);
    });
    select.value = isSelected && selectedValue !== undefined && selectedValue !== null
      ? String(selectedValue)
      : "";
    return select;
  }
  function renderSymptoms(keyword = "") {
    symptomList.replaceChildren();
    const normalizedKeyword = keyword.trim().toLowerCase();
    const filteredSymptoms = KB.SYMPTOMS.filter(symptom => {
      const matchesKeyword =
        symptom.name.toLowerCase().includes(normalizedKeyword) ||
        symptom.code.toLowerCase().includes(normalizedKeyword);
      if (!matchesKeyword) return false;
      if (filterMode === "selected") return selectedEvidence.has(symptom.code);
      return true;
    });
    if (filteredSymptoms.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "empty-search";
      emptyMessage.textContent =
        filterMode === "selected"
          ? "Belum ada gejala yang dipilih pada filter ini."
          : "Gejala tidak ditemukan.";
      symptomList.appendChild(emptyMessage);
      return;
    }
    filteredSymptoms.forEach(symptom => {
      const isSelected = selectedEvidence.has(symptom.code);
      const selectedValue = isSelected ? selectedEvidence.get(symptom.code) : undefined;
      const item = document.createElement("div");
      item.className = "symptom-item";
      if (isSelected) item.classList.add("selected");
      const main = document.createElement("div");
      main.className = "symptom-main";
      const label = document.createElement("label");
      label.className = "symptom-label";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "symptom-checkbox";
      checkbox.value = symptom.code;
      checkbox.checked = isSelected;
      const symptomText = document.createElement("span");
      symptomText.textContent = symptom.name;
      const code = document.createElement("small");
      code.className = "symptom-code";
      code.textContent = symptom.code;
      label.appendChild(checkbox);
      label.appendChild(symptomText);
      main.appendChild(label);
      main.appendChild(code);
      const confidenceWrapper = document.createElement("div");
      confidenceWrapper.className = "confidence-wrapper";
      const confidenceLabel = document.createElement("label");
      confidenceLabel.className = "confidence-label";
      confidenceLabel.textContent = "Tingkat keyakinan";
      const confidenceSelect = createConfidenceSelect(symptom, selectedValue, isSelected);
      confidenceWrapper.appendChild(confidenceLabel);
      confidenceWrapper.appendChild(confidenceSelect);
      item.appendChild(main);
      item.appendChild(confidenceWrapper);
      symptomList.appendChild(item);
    });
  }
  function clearResult() {
    resultSection.hidden = true;
    resultContent.replaceChildren();
    lastDiagnosisOutput = null;
    syncFloatingDiagnoseBtn();
  }
  // ==========================================
  // 8. EVENT GEJALA, CHIPS & FILTER
  // ==========================================
  function applyConfidenceValue(code, rawValue) {
    if (rawValue === "") {
      selectedEvidence.set(code, null);
    } else {
      const confidenceValue = Number(rawValue);
      const validConfidence = KB.CONFIDENCE_LEVELS.some(level => level.value === confidenceValue);
      if (!validConfidence) {
        showMessage("Tingkat keyakinan tidak valid.", "error");
        return;
      }
      selectedEvidence.set(code, confidenceValue);
    }
    updateSelectedCount();
    clearResult();
    renderSymptoms(symptomSearch?.value || "");
  }
  symptomList.addEventListener("change", event => {
    const target = event.target;
    if (target.classList.contains("symptom-checkbox")) {
      const code = target.value;
      if (target.checked) {
        selectedEvidence.set(code, null);
      } else {
        selectedEvidence.delete(code);
      }
      renderSymptoms(symptomSearch?.value || "");
      updateSelectedCount();
      clearResult();
      return;
    }
    if (target.classList.contains("confidence-control")) {
      const item = target.closest(".symptom-item");
      const checkbox = item?.querySelector(".symptom-checkbox");
      if (!checkbox || !checkbox.checked) return;
      applyConfidenceValue(checkbox.value, target.value);
    }
  });
  selectedChips?.addEventListener("change", event => {
    const target = event.target;
    if (target.classList.contains("chip-select") && target.dataset.code) {
      applyConfidenceValue(target.dataset.code, target.value);
    }
  });
  selectedChips?.addEventListener("click", event => {
    const btn = event.target.closest("[data-remove-code]");
    if (!btn) return;
    selectedEvidence.delete(btn.dataset.removeCode);
    renderSymptoms(symptomSearch?.value || "");
    updateSelectedCount();
    clearResult();
  });
  symptomSearch?.addEventListener("input", () => {
    renderSymptoms(symptomSearch.value);
  });
  filterAllBtn?.addEventListener("click", () => {
    filterMode = "all";
    syncFilterButtons();
    renderSymptoms(symptomSearch?.value || "");
  });
  filterSelectedBtn?.addEventListener("click", () => {
    filterMode = "selected";
    syncFilterButtons();
    renderSymptoms(symptomSearch?.value || "");
  });
  presetJournalBtn?.addEventListener("click", () => {
    selectedEvidence.clear();
    Object.entries(JOURNAL_PRESET).forEach(([code, value]) => {
      selectedEvidence.set(code, value);
    });
    filterMode = "all";
    syncFilterButtons();
    if (symptomSearch) symptomSearch.value = "";
    renderSymptoms();
    updateSelectedCount();
    clearResult();
    showMessage("Preset jurnal dimuat (kasus Tipes & Diare). Klik Hitung Hasil Diagnosis.");
  });
  // ==========================================
  // 9. VALIDASI & DETAIL RULE
  // ==========================================
  function collectEvidence() {
    if (selectedEvidence.size === 0) {
      throw new Error("Pilih minimal satu gejala sebelum melakukan diagnosis.");
    }
    const incomplete = [...selectedEvidence.entries()].filter(([, value]) => value === null);
    if (incomplete.length > 0) {
      throw new Error("Silakan pilih tingkat keyakinan untuk semua gejala yang dipilih.");
    }
    return Object.fromEntries(selectedEvidence);
  }
  function renderDiseaseInfoAccordion(diseaseCode, diseaseName) {
    const info = DISEASE_INFO[diseaseCode];
    if (!info) return null;
    const details = document.createElement("details");
    details.className = "disease-info-box";
    const summary = document.createElement("summary");
    summary.textContent = `Lihat detail penyakit (${diseaseName})`;
    const body = document.createElement("div");
    body.className = "disease-info-grid";
    [
      ["Penjelasan", info.explanation],
      ["Pencegahan", info.prevention],
      ["Solusi", info.solution]
    ].forEach(([label, text]) => {
      const card = document.createElement("div");
      card.className = "disease-info-card";
      const heading = document.createElement("strong");
      heading.textContent = label;
      const p = document.createElement("p");
      p.textContent = text;
      card.appendChild(heading);
      card.appendChild(p);
      body.appendChild(card);
    });
    details.appendChild(summary);
    details.appendChild(body);
    return details;
  }
  function renderRuleDetails(activeRules) {
    const wrapper = document.createElement("div");
    wrapper.className = "result-details";
    const heading = document.createElement("h4");
    heading.textContent = "Detail Perhitungan & Perbandingan Rule";
    wrapper.appendChild(heading);
    activeRules.forEach(rule => {
      const detail = document.createElement("div");
      detail.className = "rule-detail";
      const topRow = document.createElement("div");
      topRow.className = "rule-top-row";
      const title = document.createElement("strong");
      title.textContent = `${rule.ruleId} (${rule.sourceRule})`;
      const badge = document.createElement("span");
      badge.className = `rule-badge ${rule.operator === "AND" ? "is-and" : "is-or"}`;
      badge.textContent =
        rule.operator === "AND"
          ? `AND terpenuhi (${rule.selectedValues.length}/${rule.symptomCodes.length})`
          : `OR aktif (${rule.selectedValues.length} gejala)`;
      topRow.appendChild(title);
      topRow.appendChild(badge);
      const symptoms = document.createElement("p");
      const selectedSymptoms = rule.symptomCodes
        .filter(code => selectedEvidence.has(code))
        .map(code => {
          const val = selectedEvidence.get(code);
          return `${getSymptomName(code)} (${val} · ${getConfidenceLabel(val)})`;
        });
      symptoms.textContent = selectedSymptoms.join(", ");
      const calculation = document.createElement("p");
      calculation.textContent =
        `CF kondisi: ${rule.conditionCF.toFixed(4)} × ` +
        `CF pakar: ${rule.expertCF.toFixed(2)} = ` +
        `${rule.ruleCF.toFixed(4)}`;
      detail.appendChild(topRow);
      detail.appendChild(symptoms);
      detail.appendChild(calculation);
      wrapper.appendChild(detail);
    });
    return wrapper;
  }
  // ==========================================
  // 10. RIWAYAT LOKAL (localStorage)
  // ==========================================
  function readHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  function saveHistoryEntry(output, evidenceCount) {
    if (!output?.hasResult || !output.results?.length) return;
    const top = output.results[0];
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short"
      }),
      evidenceCount,
      topDiseaseCode: top.diseaseCode,
      topDiseaseName: top.diseaseName,
      topPercentage: top.percentage,
      candidateCount: output.results.length
    };
    const next = [entry, ...readHistory()].slice(0, MAX_HISTORY_ITEMS);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan jika storage penuh/diblokir
    }
    renderHistory();
  }
  function renderHistory() {
    if (!historyListEl) return;
    historyListEl.replaceChildren();
    const items = readHistory();
    if (items.length === 0) {
      const empty = document.createElement("p");
      empty.className = "history-empty";
      empty.textContent = "Belum ada riwayat konsultasi tersimpan.";
      historyListEl.appendChild(empty);
      return;
    }
    items.forEach(item => {
      const row = document.createElement("div");
      row.className = "history-item";
      const left = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = `${item.topDiseaseName} (${item.topDiseaseCode})`;
      const meta = document.createElement("small");
      meta.textContent = `${item.timestamp} · ${item.evidenceCount} gejala · ${item.candidateCount} kandidat`;
      left.appendChild(title);
      left.appendChild(meta);
      const badge = document.createElement("span");
      badge.className = "history-score";
      badge.textContent = `${formatPercentage(item.topPercentage)}%`;
      row.appendChild(left);
      row.appendChild(badge);
      historyListEl.appendChild(row);
    });
  }
  clearHistoryBtn?.addEventListener("click", () => {
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Abaikan
    }
    renderHistory();
  });
  // ==========================================
  // 11. RENDER HASIL DIAGNOSIS
  // ==========================================
  function renderResults(output) {
    resultContent.replaceChildren();
    lastDiagnosisOutput = output;
    if (!output || !output.hasResult || !Array.isArray(output.results) || output.results.length === 0) {
      const message = document.createElement("div");
      message.className = "no-result";
      message.textContent =
        output?.message || "Belum ditemukan hasil berdasarkan aturan yang tersedia.";
      resultContent.appendChild(message);
      resultSection.hidden = false;
      syncFloatingDiagnoseBtn();
      resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const top = output.results[0];
    const topBanner = document.createElement("div");
    topBanner.className = "top-result-banner";
    const topTag = document.createElement("span");
    topTag.className = "top-result-tag";
    topTag.textContent = "KEMUNGKINAN TERTINGGI (#1)";
    const topName = document.createElement("h3");
    topName.textContent = `${top.diseaseName} (${top.diseaseCode})`;
    const topScore = document.createElement("strong");
    topScore.textContent = `${formatPercentage(top.percentage)}%`;
    const topMeta = document.createElement("p");
    topMeta.textContent = `${top.activeRules.length} aturan aktif · CF gabungan ${top.cf.toFixed(4)}`;
    topBanner.appendChild(topTag);
    topBanner.appendChild(topName);
    topBanner.appendChild(topScore);
    topBanner.appendChild(topMeta);
    resultContent.appendChild(topBanner);
    const heading = document.createElement("div");
    heading.className = "result-heading";
    const title = document.createElement("h3");
    title.textContent = "Hasil Analisis";
    const description = document.createElement("p");
    description.textContent =
      "Berikut hasil perhitungan berdasarkan gejala dan tingkat keyakinan yang dipilih.";
    heading.appendChild(title);
    heading.appendChild(description);
    resultContent.appendChild(heading);
    output.results.forEach((result, index) => {
      const card = document.createElement("article");
      card.className = "result-card";
      const rank = document.createElement("div");
      rank.className = "result-rank";
      rank.textContent = `Peringkat ${index + 1}`;
      const diseaseName = document.createElement("h3");
      diseaseName.textContent = result.diseaseName;
      const diseaseCode = document.createElement("p");
      diseaseCode.textContent = result.diseaseCode;
      const score = document.createElement("div");
      score.className = "result-score";
      score.textContent = `${formatPercentage(result.percentage)}%`;
      const progressTrack = document.createElement("div");
      progressTrack.className = "progress-track";
      const progressFill = document.createElement("div");
      progressFill.className = "progress-fill";
      progressFill.style.width = `${Math.min(100, Math.max(0, result.percentage))}%`;
      progressTrack.appendChild(progressFill);
      card.appendChild(rank);
      card.appendChild(diseaseName);
      card.appendChild(diseaseCode);
      card.appendChild(score);
      card.appendChild(progressTrack);
      const infoAccordion = renderDiseaseInfoAccordion(result.diseaseCode, result.diseaseName);
      if (infoAccordion) card.appendChild(infoAccordion);
      card.appendChild(renderRuleDetails(result.activeRules));
      resultContent.appendChild(card);
    });
    const disclaimer = document.createElement("p");
    disclaimer.className = "result-disclaimer";
    disclaimer.textContent =
      output.message || "Hasil ini merupakan estimasi sistem dan bukan diagnosis medis.";
    resultContent.appendChild(disclaimer);
    resultSection.hidden = false;
    syncFloatingDiagnoseBtn();
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  // ==========================================
  // 12. EXPORT / CETAK & SALIN RINGKASAN
  // ==========================================
  function buildSummaryText() {
    if (!lastDiagnosisOutput?.hasResult) return "";
    const lines = [
      "RINGKASAN DIAGNOSIS MEDEXPERT (CERTAINTY FACTOR)",
      "Sumber: Suarnatha & Gunawan (2022), CoSciTech Vol. 3 No. 2",
      `Tanggal: ${new Date().toLocaleString("id-ID")}`,
      ""
    ];
    lastDiagnosisOutput.results.forEach((item, idx) => {
      lines.push(
        `${idx + 1}. ${item.diseaseName} (${item.diseaseCode}) — ${formatPercentage(item.percentage)}% (CF ${item.cf.toFixed(4)})`
      );
    });
    lines.push("", "Catatan: Estimasi sistem pakar, bukan diagnosis medis.");
    return lines.join("\n");
  }
  copySummaryBtn?.addEventListener("click", async () => {
    const text = buildSummaryText();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const prev = copySummaryBtn.textContent;
      copySummaryBtn.textContent = "Tersalin ✓";
      setTimeout(() => {
        copySummaryBtn.textContent = prev;
      }, 1800);
    } catch {
      showMessage("Gagal menyalin otomatis. Gunakan Cetak / Simpan PDF.", "error");
    }
  });
  printResultBtn?.addEventListener("click", () => {
    window.print();
  });
  // ==========================================
  // 13. MODAL KATALOG KB & DRAWER MOBILE
  // ==========================================
  function renderKbModalContent() {
    if (!kbModalBody) return;
    kbModalBody.replaceChildren();
    if (activeKbTab === "diseases") {
      KB.DISEASES.forEach(d => {
        const info = DISEASE_INFO[d.code];
        const card = document.createElement("div");
        card.className = "kb-card";
        card.innerHTML = `
          <div class="kb-card-head"><strong>${d.name}</strong><span>${d.code}</span></div>
          <p>${info?.explanation || ""}</p>
          <p><strong>Pencegahan:</strong> ${info?.prevention || ""}</p>
          <p><strong>Solusi:</strong> ${info?.solution || ""}</p>
        `;
        kbModalBody.appendChild(card);
      });
      return;
    }
    if (activeKbTab === "rules") {
      KB.RULES.forEach(r => {
        const card = document.createElement("div");
        card.className = "kb-card";
        const symptomsText = r.symptomCodes
          .map(code => `${code} (${getSymptomName(code)})`)
          .join(", ");
        card.innerHTML = `
          <div class="kb-card-head"><strong>${r.id} · ${r.diseaseCode}</strong><span>CF Pakar: ${r.expertCF.toFixed(2)}</span></div>
          <p><strong>Operator ${r.operator}:</strong> ${symptomsText}</p>
        `;
        kbModalBody.appendChild(card);
      });
      return;
    }
    const grid = document.createElement("div");
    grid.className = "kb-symptom-grid";
    KB.SYMPTOMS.forEach(s => {
      const cell = document.createElement("div");
      cell.className = "kb-symptom-cell";
      cell.innerHTML = `<span>${s.code}</span><strong>${s.name}</strong>`;
      grid.appendChild(cell);
    });
    kbModalBody.appendChild(grid);
  }
  function openKbModal(tab = "diseases") {
    activeKbTab = tab;
    kbModal?.querySelectorAll(".modal-tab").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.kbTab === tab);
    });
    renderKbModalContent();
    if (kbModal) kbModal.hidden = false;
    syncFloatingDiagnoseBtn();
  }
  function closeKbModal() {
    if (kbModal) kbModal.hidden = true;
    syncFloatingDiagnoseBtn();
  }
  openKbModalBtn?.addEventListener("click", () => openKbModal("diseases"));
  drawerOpenKbBtn?.addEventListener("click", () => {
    closeMobileDrawer();
    openKbModal("diseases");
  });
  closeKbModalBtn?.addEventListener("click", closeKbModal);
  kbModal?.addEventListener("click", event => {
    if (event.target.matches("[data-close-kb]")) closeKbModal();
    const tabBtn = event.target.closest("[data-kb-tab]");
    if (tabBtn) openKbModal(tabBtn.dataset.kbTab);
  });
  function openMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.hidden = false;
    mobileMenuToggle?.setAttribute("aria-expanded", "true");
    syncFloatingDiagnoseBtn();
  }
  function closeMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.hidden = true;
    mobileMenuToggle?.setAttribute("aria-expanded", "false");
    syncFloatingDiagnoseBtn();
  }
  mobileMenuToggle?.addEventListener("click", openMobileDrawer);
  closeMobileDrawerBtn?.addEventListener("click", closeMobileDrawer);
  mobileDrawer?.addEventListener("click", event => {
    if (event.target.matches("[data-close-drawer]")) closeMobileDrawer();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeKbModal();
      closeMobileDrawer();
    }
  });
  // ==========================================
  // 14. DIAGNOSIS & RESET
  // ==========================================
  diagnoseButton.addEventListener("click", () => {
    try {
      clearMessage();
      const evidence = collectEvidence();
      const output = KB.diagnose(evidence);
      renderResults(output);
      saveHistoryEntry(output, Object.keys(evidence).length);
      clearMessage();
    } catch (error) {
      showMessage(error.message, "error");
      selectionInfo?.scrollIntoView({ behavior: "smooth", block: "center" });
      console.error("Kesalahan diagnosis:", error);
    }
  });
  floatingDiagnoseBtn?.addEventListener("click", () => {
    diagnoseButton.click();
  });
  function resetConsultation(shouldScroll = true) {
    selectedEvidence.clear();
    filterMode = "all";
    syncFilterButtons();
    if (symptomSearch) symptomSearch.value = "";
    renderSymptoms();
    updateSelectedCount();
    clearResult();
    clearMessage();
    if (shouldScroll) scrollToConsultation();
  }
  resetButton.addEventListener("click", () => resetConsultation());
  repeatButton?.addEventListener("click", () => resetConsultation());
  // ==========================================
  // 15. INISIALISASI
  // ==========================================
  syncFilterButtons();
  // renderDiseaseShowcase();
  // initAboutMedia();
  renderSymptoms();
  updateSelectedCount();
  renderHistory();
  clearResult();
});
