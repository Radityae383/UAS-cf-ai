
/**
 * SCRIPT SISTEM PAKAR PENYAKIT PENCERNAAN
 * Metode Certainty Factor
 *
 * Terintegrasi dengan:
 * - index.html menggunakan ID kebab-case
 * - knowledge-base.js
 *
 * Sumber:
 * Suarnatha & Gunawan (2022)
 */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // ==========================================
  // 1. BASIS PENGETAHUAN
  // ==========================================

  const KB = window.KNOWLEDGE_BASE;

  if (!KB) {
    console.error(
      "Basis pengetahuan tidak ditemukan. Pastikan knowledge-base.js dipanggil sebelum script.js."
    );
    return;
  }

  // ==========================================
  // 2. ELEMEN HTML
  // ==========================================

  const symptomList = document.getElementById("symptom-list");
  const symptomSearch = document.getElementById("search-symptom");
  const selectedCount = document.getElementById("selected-count");
  const selectionInfo = document.getElementById("selection-info");

  const resetButton = document.getElementById("reset-button");
  const diagnoseButton = document.getElementById("diagnose-button");
  const repeatButton = document.getElementById("repeat-button");

  const resultSection = document.getElementById("result-section");
  const resultContent = document.getElementById("result-content");

  const requiredElements = {
    symptomList,
    selectedCount,
    resetButton,
    diagnoseButton,
    resultSection,
    resultContent
  };

  const missingElements = Object.entries(requiredElements)
    .filter(([, element]) => !element)
    .map(([name]) => name);

  if (missingElements.length > 0) {
    console.error(
      "Elemen HTML tidak ditemukan:",
      missingElements.join(", ")
    );
    return;
  }

  // ==========================================
  // 3. PENYIMPANAN GEJALA
  // ==========================================

  // Contoh:
  // G001 => 0.8
  // G002 => 1.0

  const selectedEvidence = new Map();

  // ==========================================
  // 4. FUNGSI BANTUAN
  // ==========================================

  function formatPercentage(value) {
    return Number(value)
      .toFixed(2)
      .replace(/\.?0+$/, "");
  }

  function getSymptomName(code) {
    const symptom = KB.SYMPTOMS.find(
      item => item.code === code
    );

    return symptom ? symptom.name : code;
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
    const target =
      symptomList.closest(".panel") ||
      symptomList.closest("section") ||
      symptomList;

    target.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  // ==========================================
  // 5. UPDATE JUMLAH GEJALA
  // ==========================================

  function updateSelectedCount() {
    const total = selectedEvidence.size;

    selectedCount.textContent = `${total} dipilih`;

    if (total === 0) {
      showMessage("Silakan pilih gejala yang dirasakan.");
      return;
    }

    const incomplete = [...selectedEvidence.values()]
      .filter(value => value === null).length;

    if (incomplete > 0) {
      showMessage(
        `${total} gejala dipilih. ${incomplete} belum diberi tingkat keyakinan.`
      );
    } else {
      showMessage(
        `${total} gejala dipilih dan siap dianalisis.`
      );
    }
  }

  // ==========================================
  // 6. MEMBUAT DROPDOWN KEYAKINAN
  // ==========================================

  function createConfidenceSelect(symptom, selectedValue, isSelected) {
    const select = document.createElement("select");

    select.className = "confidence-control";

    // PERBAIKAN:
    // Dropdown aktif ketika gejala dipilih,
    // meskipun nilai keyakinannya belum dipilih.
    select.disabled = !isSelected;

    select.setAttribute(
      "aria-label",
      `Tingkat keyakinan untuk ${symptom.name}`
    );

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Pilih keyakinan";

    select.appendChild(placeholder);

    KB.CONFIDENCE_LEVELS.forEach(level => {
      const option = document.createElement("option");

      option.value = String(level.value);
      option.textContent =
        `${level.label} (${level.value.toFixed(1)})`;

      select.appendChild(option);
    });

    if (
      isSelected &&
      selectedValue !== undefined &&
      selectedValue !== null
    ) {
      select.value = String(selectedValue);
    } else {
      select.value = "";
    }

    return select;
  }

  // ==========================================
  // 7. MENAMPILKAN DAFTAR GEJALA
  // ==========================================

  function renderSymptoms(keyword = "") {
    symptomList.replaceChildren();

    const normalizedKeyword = keyword
      .trim()
      .toLowerCase();

    const filteredSymptoms = KB.SYMPTOMS.filter(symptom => {
      return (
        symptom.name.toLowerCase().includes(normalizedKeyword) ||
        symptom.code.toLowerCase().includes(normalizedKeyword)
      );
    });

    if (filteredSymptoms.length === 0) {
      const emptyMessage = document.createElement("p");

      emptyMessage.className = "empty-search";
      emptyMessage.textContent = "Gejala tidak ditemukan.";

      symptomList.appendChild(emptyMessage);
      return;
    }

    filteredSymptoms.forEach(symptom => {
      const isSelected = selectedEvidence.has(symptom.code);

      const selectedValue = isSelected
        ? selectedEvidence.get(symptom.code)
        : undefined;

      const item = document.createElement("div");
      item.className = "symptom-item";

      if (isSelected) {
        item.classList.add("selected");
      }

      // Bagian utama gejala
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

      // Bagian tingkat keyakinan
      const confidenceWrapper = document.createElement("div");
      confidenceWrapper.className = "confidence-wrapper";

      const confidenceLabel = document.createElement("label");
      confidenceLabel.className = "confidence-label";
      confidenceLabel.textContent = "Tingkat keyakinan";

      const confidenceSelect = createConfidenceSelect(
        symptom,
        selectedValue,
        isSelected
      );

      confidenceWrapper.appendChild(confidenceLabel);
      confidenceWrapper.appendChild(confidenceSelect);

      item.appendChild(main);
      item.appendChild(confidenceWrapper);

      symptomList.appendChild(item);
    });
  }

  // ==========================================
  // 8. MEMBERSIHKAN HASIL DIAGNOSIS
  // ==========================================

  function clearResult() {
    resultSection.hidden = true;
    resultContent.replaceChildren();
  }

  // ==========================================
  // 9. EVENT PILIH GEJALA DAN KEYAKINAN
  // ==========================================

  symptomList.addEventListener("change", event => {
    const target = event.target;

    // ----------------------------------------
    // A. Checkbox gejala
    // ----------------------------------------

    if (target.classList.contains("symptom-checkbox")) {
      const code = target.value;

      if (target.checked) {
        // Gejala dipilih, keyakinan belum ditentukan.
        selectedEvidence.set(code, null);
      } else {
        // Gejala dibatalkan.
        selectedEvidence.delete(code);
      }

      renderSymptoms(symptomSearch?.value || "");
      updateSelectedCount();
      clearResult();

      return;
    }

    // ----------------------------------------
    // B. Dropdown tingkat keyakinan
    // ----------------------------------------

    if (target.classList.contains("confidence-control")) {
      const item = target.closest(".symptom-item");

      const checkbox = item?.querySelector(
        ".symptom-checkbox"
      );

      if (!checkbox || !checkbox.checked) return;

      const code = checkbox.value;

      if (target.value === "") {
        selectedEvidence.set(code, null);
      } else {
        const confidenceValue = Number(target.value);

        const validConfidence = KB.CONFIDENCE_LEVELS.some(
          level => level.value === confidenceValue
        );

        if (!validConfidence) {
          showMessage(
            "Tingkat keyakinan tidak valid.",
            "error"
          );
          return;
        }

        selectedEvidence.set(code, confidenceValue);
      }

      updateSelectedCount();
      clearResult();
    }
  });

  // ==========================================
  // 10. PENCARIAN GEJALA
  // ==========================================

  if (symptomSearch) {
    symptomSearch.addEventListener("input", () => {
      renderSymptoms(symptomSearch.value);
    });
  }

  // ==========================================
  // 11. VALIDASI INPUT
  // ==========================================

  function collectEvidence() {
    if (selectedEvidence.size === 0) {
      throw new Error(
        "Pilih minimal satu gejala sebelum melakukan diagnosis."
      );
    }

    const incomplete = [...selectedEvidence.entries()]
      .filter(([, value]) => value === null);

    if (incomplete.length > 0) {
      throw new Error(
        "Silakan pilih tingkat keyakinan untuk semua gejala yang dipilih."
      );
    }

    const evidence = Object.fromEntries(selectedEvidence);

    return evidence;
  }

  // ==========================================
  // 12. DETAIL PERHITUNGAN RULE
  // ==========================================

  function renderRuleDetails(activeRules) {
    const wrapper = document.createElement("div");
    wrapper.className = "result-details";

    const heading = document.createElement("h4");
    heading.textContent = "Detail Perhitungan";

    wrapper.appendChild(heading);

    activeRules.forEach(rule => {
      const detail = document.createElement("div");
      detail.className = "rule-detail";

      const title = document.createElement("strong");

      title.textContent =
        `${rule.ruleId} (${rule.operator})`;

      const symptoms = document.createElement("p");

      // Ambil gejala yang benar-benar dipilih.
      // Ini penting untuk rule OR karena tidak semua
      // gejala dalam rule harus dipilih.
      const selectedSymptoms = rule.symptomCodes
        .filter(code => selectedEvidence.has(code))
        .map(code => {
          const value = selectedEvidence.get(code);

          return `${getSymptomName(code)} (${value})`;
        });

      symptoms.textContent = selectedSymptoms.join(", ");

      const calculation = document.createElement("p");

      calculation.textContent =
        `CF kondisi: ${rule.conditionCF.toFixed(4)} × ` +
        `CF pakar: ${rule.expertCF.toFixed(2)} = ` +
        `${rule.ruleCF.toFixed(4)}`;

      detail.appendChild(title);
      detail.appendChild(symptoms);
      detail.appendChild(calculation);

      wrapper.appendChild(detail);
    });

    return wrapper;
  }

  // ==========================================
  // 13. MENAMPILKAN HASIL DIAGNOSIS
  // ==========================================

  function renderResults(output) {
    resultContent.replaceChildren();

    if (
      !output ||
      !output.hasResult ||
      !Array.isArray(output.results) ||
      output.results.length === 0
    ) {
      const message = document.createElement("div");

      message.className = "no-result";

      message.textContent =
        output?.message ||
        "Belum ditemukan hasil berdasarkan aturan yang tersedia.";

      resultContent.appendChild(message);
      resultSection.hidden = false;

      resultSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });

      return;
    }

    // Judul hasil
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

    // Kartu setiap hasil penyakit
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

      score.textContent =
        `${formatPercentage(result.percentage)}%`;

      // Progress bar
      const progressTrack = document.createElement("div");
      progressTrack.className = "progress-track";

      const progressFill = document.createElement("div");
      progressFill.className = "progress-fill";

      progressFill.style.width =
        `${Math.min(100, Math.max(0, result.percentage))}%`;

      progressTrack.appendChild(progressFill);

      card.appendChild(rank);
      card.appendChild(diseaseName);
      card.appendChild(diseaseCode);
      card.appendChild(score);
      card.appendChild(progressTrack);

      // Detail rule
      const ruleDetails = renderRuleDetails(
        result.activeRules
      );

      card.appendChild(ruleDetails);

      resultContent.appendChild(card);
    });

    // Disclaimer
    const disclaimer = document.createElement("p");

    disclaimer.className = "result-disclaimer";

    disclaimer.textContent =
      output.message ||
      "Hasil ini merupakan estimasi sistem dan bukan diagnosis medis.";

    resultContent.appendChild(disclaimer);

    resultSection.hidden = false;

    resultSection.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  // ==========================================
  // 14. TOMBOL DIAGNOSIS
  // ==========================================

  diagnoseButton.addEventListener("click", () => {
    try {
      clearMessage();

      const evidence = collectEvidence();

      const output = KB.diagnose(evidence);

      renderResults(output);

      clearMessage();

    } catch (error) {
      showMessage(error.message, "error");

      if (selectionInfo) {
        selectionInfo.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
      }

      console.error("Kesalahan diagnosis:", error);
    }
  });

  // ==========================================
  // 15. RESET KONSULTASI
  // ==========================================

  function resetConsultation(shouldScroll = true) {
    selectedEvidence.clear();

    if (symptomSearch) {
      symptomSearch.value = "";
    }

    renderSymptoms();
    updateSelectedCount();
    clearResult();
    clearMessage();

    if (shouldScroll) {
      scrollToConsultation();
    }
  }

  resetButton.addEventListener("click", () => {
    resetConsultation();
  });

  // ==========================================
  // 16. TOMBOL ULANGI DIAGNOSIS
  // ==========================================

  if (repeatButton) {
    repeatButton.addEventListener("click", () => {
      resetConsultation();
    });
  }

  // ==========================================
  // 17. INISIALISASI
  // ==========================================

  renderSymptoms();
  updateSelectedCount();
  clearResult();

  console.log(
    "Sistem Pakar Penyakit Pencernaan berhasil diinisialisasi."
  );

});
