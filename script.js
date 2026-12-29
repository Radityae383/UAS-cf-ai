
"use strict";

/* =====================================================
   SISTEM PAKAR DIAGNOSIS KERUSAKAN LAPTOP
   Metode Certainty Factor
   6 Kategori | 18 Gejala
   Versi 2.3 - Perbaikan Formula dan Validasi
   ===================================================== */


/* =====================================================
   1. SUMBER JURNAL
   ===================================================== */

const SOURCE = {
  author: "Anwar Sadat",
  year: 2014,
  title: "Aplikasi Sistem Pakar Diagnosa Kerusakan Komputer Berbasis WEB dengan Menggunakan Metode Forward Chaining dan Certainty Factor",
  journal: "Jurnal TSI, Vol. 5 No. 1, Januari 2014",
  url: "https://journal.stmikbandungbali.ac.id/index.php/tsi/article/download/16/12"
};


/* =====================================================
   2. KATEGORI DIAGNOSIS
   ===================================================== */

const DIAGNOSES = {
  D1: {
    name: "Gangguan Sistem Pendingin",
    solution: "Periksa kipas, ventilasi udara, heatsink, dan thermal paste."
  },

  D2: {
    name: "Gangguan RAM/Memori",
    solution: "Periksa pemasangan RAM, konektor, dan lakukan pengujian memori."
  },

  D3: {
    name: "Gangguan Media Penyimpanan",
    solution: "Periksa kesehatan SSD/HDD, koneksi penyimpanan, dan cadangkan data."
  },

  D4: {
    name: "Gangguan Sistem Operasi dan Driver",
    solution: "Periksa sistem operasi, driver, dan riwayat pembaruan."
  },

  D5: {
    name: "Gangguan Baterai dan Pengisian Daya",
    solution: "Periksa adaptor, kabel charger, konektor pengisian, dan kondisi baterai."
  },

  D6: {
    name: "Gangguan Perangkat dan Konektivitas",
    solution: "Periksa driver, konektor, pengaturan sistem, dan kondisi perangkat."
  }
};


/* =====================================================
   3. DAFTAR 18 GEJALA
   ===================================================== */

const SYMPTOMS = [
  { id: "G01", category: "D1", name: "Kipas laptop berputar sangat kencang atau berisik" },
  { id: "G02", category: "D1", name: "Laptop terasa sangat panas" },
  { id: "G03", category: "D1", name: "Performa laptop menurun ketika panas" },
  { id: "G04", category: "D1", name: "Laptop mati mendadak ketika panas" },

  { id: "G05", category: "D2", name: "Pemeriksaan memori menunjukkan kesalahan RAM" },
  { id: "G06", category: "D2", name: "Muncul pesan kesalahan yang mengarah ke RAM" },

  { id: "G07", category: "D3", name: "SSD atau HDD tidak terdeteksi BIOS/UEFI" },
  { id: "G08", category: "D3", name: "Muncul peringatan kesehatan SSD/HDD" },
  { id: "G09", category: "D3", name: "Terjadi kesalahan membaca atau menulis data berulang" },

  { id: "G10", category: "D4", name: "Windows gagal masuk setelah pembaruan" },
  { id: "G11", category: "D4", name: "Driver menunjukkan kesalahan di Device Manager" },
  { id: "G12", category: "D4", name: "Perangkat tidak berfungsi setelah pembaruan driver" },

  { id: "G13", category: "D5", name: "Baterai laptop cepat habis" },
  { id: "G14", category: "D5", name: "Baterai tidak terisi ketika dihubungkan dengan charger", rule: "R14" },
  { id: "G15", category: "D5", name: "Laptop mati ketika charger dilepas" },

  { id: "G16", category: "D6", name: "Hardware Wi-Fi tidak terbaca di Windows", rule: "R16" },
  { id: "G17", category: "D6", name: "Perangkat audio tidak terdeteksi" },
  { id: "G18", category: "D6", name: "Kursor tidak bergerak ketika menggunakan touchpad", rule: "R18" }
];


/* =====================================================
   4. PILIHAN KEYAKINAN PENGGUNA
   ===================================================== */

const CONFIDENCE_OPTIONS = [
  { label: "Tidak yakin", value: 0.2 },
  { label: "Kurang yakin", value: 0.4 },
  { label: "Cukup yakin", value: 0.6 },
  { label: "Yakin", value: 0.8 },
  { label: "Sangat yakin", value: 1.0 }
];


/* =====================================================
   5. BASIS PENGETAHUAN BERDASARKAN JURNAL
   ===================================================== */

/*
  ATURAN R14:
  Diagnosis asli: Charger Laptop Rusak
  Tabel 3.12

  ATURAN R18:
  Diagnosis asli: Touchpad Rusak
  Tabel 3.13

  ATURAN R16:
  Diagnosis asli: Driver Wi-Fi Hilang
  Tabel 3.15

  Kode G pada aplikasi berbeda dari kode G
  pada jurnal. Kode asli dipertahankan.
*/

const RULES = {

  R14: {
    parent: "D5",
    name: "Charger Laptop Rusak",
    primary: "G14",
    originalDiagnosis: "K008",
    table: "Tabel 3.12",
    page: 176,

    evidence: [
      {
        originalId: "G017",
        name: "Laptop dihidupkan normal?",
        mb: 0.4,
        md: 0.2,
        primary: false
      },
      {
        originalId: "G018",
        name: "Battery laptop tidak mau terisi saat dihubungkan dengan charger?",
        mb: 1.0,
        md: 0.0,
        primary: true
      },
      {
        originalId: "G019",
        name: "Lampu indikator battery tidak berubah warna saat dihubungkan ke charger?",
        mb: 1.0,
        md: 0.0,
        primary: false
      }
    ]
  },

  R18: {
    parent: "D6",
    name: "Touchpad Rusak",
    primary: "G18",
    originalDiagnosis: "K009",
    table: "Tabel 3.13",
    page: 176,

    evidence: [
      {
        originalId: "G017",
        name: "Laptop dihidupkan normal?",
        mb: 0.5,
        md: 0.2,
        primary: false
      },
      {
        originalId: "G020",
        name: "Kursor tidak bergerak?",
        mb: 1.0,
        md: 0.0,
        primary: true
      },
      {
        originalId: "G021",
        name: "Tombol Start pada keyboard berfungsi?",
        mb: 1.0,
        md: 0.0,
        primary: false
      }
    ]
  },

  R16: {
    parent: "D6",
    name: "Driver Wi-Fi Hilang",
    primary: "G16",
    originalDiagnosis: "K011",
    table: "Tabel 3.15",
    page: 176,

    evidence: [
      {
        originalId: "G017",
        name: "Laptop dihidupkan normal?",
        mb: 0.5,
        md: 0.2,
        primary: false
      },
      {
        originalId: "G024",
        name: "Laptop tidak dapat mengakses internet?",
        mb: 1.0,
        md: 0.1,
        primary: false
      },
      {
        originalId: "G025",
        name: "Hardware Wi-Fi tidak terbaca di Windows?",
        mb: 1.0,
        md: 0.0,
        primary: true
      }
    ]
  }

};


/* =====================================================
   6. STATUS VALIDASI
   ===================================================== */

const RULE_STATUS = {
  G01: "Belum tersedia sumber bobot",
  G02: "Belum tersedia sumber bobot",
  G03: "Belum tersedia sumber bobot",
  G04: "Belum tersedia sumber bobot",
  G05: "Belum tersedia sumber bobot",
  G06: "Belum tersedia sumber bobot",
  G07: "Belum tersedia sumber bobot",
  G08: "Belum tersedia sumber bobot",
  G09: "Belum tersedia sumber bobot",
  G10: "Belum tersedia sumber bobot",
  G11: "Belum tersedia sumber bobot",
  G12: "Belum tersedia sumber bobot",
  G13: "Belum tersedia sumber bobot",
  G14: "Sumber literatur tersedia",
  G15: "Belum tersedia sumber bobot",
  G16: "Sumber literatur tersedia",
  G17: "Belum tersedia sumber bobot",
  G18: "Sumber literatur tersedia"
};


/* =====================================================
   7. STATE
   ===================================================== */

let selectedSymptoms = new Set();
let userConfidence = {};
let evidenceAnswers = {};
let currentResults = [];

let activeCategory = "ALL";
let searchKeyword = "";
let currentMode = "ringkas";

let historyData = loadHistory();


/* =====================================================
   8. HELPER
   ===================================================== */

const $ = id => document.getElementById(id);

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function formatPercent(value) {
  return (value * 100).toFixed(2).replace(".", ",") + "%";
}

function getSymptom(id) {
  return SYMPTOMS.find(item => item.id === id);
}

function getSelectedCount() {
  return selectedSymptoms.size;
}

function confidenceOptions(value = "") {
  return `
    <option value="">Pilih tingkat keyakinan</option>
    ${CONFIDENCE_OPTIONS.map(option => `
      <option
        value="${option.value}"
        ${String(value) === String(option.value) ? "selected" : ""}
      >
        ${option.label} (${option.value.toFixed(1)})
      </option>
    `).join("")}
  `;
}

function showToast(message) {
  const toast = $("toast");

  if (!toast) {
    alert(message);
    return;
  }

  toast.textContent = message;
  toast.classList.remove("hidden");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3000);
}


/* =====================================================
   9. RENDER GEJALA
   ===================================================== */

function renderSymptoms() {
  const container = $("symptoms-list");

  if (!container) return;

  const filtered = SYMPTOMS.filter(item => {
    const categoryMatch =
      activeCategory === "ALL" ||
      item.category === activeCategory;

    const text =
      (item.id + " " + item.name).toLowerCase();

    return categoryMatch && text.includes(searchKeyword);
  });

  if (!filtered.length) {
    container.innerHTML =
      '<p class="muted">Gejala tidak ditemukan.</p>';
    return;
  }

  container.innerHTML = filtered.map(item => {
    const checked = selectedSymptoms.has(item.id);
    const rule = item.rule ? RULES[item.rule] : null;

    let supportHTML = "";

    if (checked && rule) {
      supportHTML = `
        <div class="evidence-support">
          <h4>Bukti pendukung jurnal</h4>

          ${rule.evidence
            .filter(ev => !ev.primary)
            .map(ev => {
              const key = item.id + "_" + ev.originalId;

              return `
                <div class="evidence-item">
                  <label>${escapeHTML(ev.name)}</label>

                  <select
                    class="evidence-confidence"
                    data-evidence="${key}"
                  >
                    ${confidenceOptions(evidenceAnswers[key])}
                  </select>
                </div>
              `;
            }).join("")}
        </div>
      `;
    }

    return `
      <article class="symptom-item ${checked ? "selected" : ""}">

        <div class="symptom-main">

          <label class="symptom-check">

            <input
              type="checkbox"
              class="symptom-checkbox"
              data-id="${item.id}"
              ${checked ? "checked" : ""}
            >

            <span>
              <strong>${item.id}</strong>
              ${escapeHTML(item.name)}
            </span>

          </label>

          <div class="source-status">

            ${
              rule
                ? `
                  <span class="badge">
                    Referensi tersedia
                  </span>

                  <button
                    type="button"
                    class="btn-outline btn-sm"
                    data-reference="${item.id}"
                  >
                    Lihat Referensi
                  </button>
                `
                : `
                  <span class="badge">
                    Bobot belum tersedia
                  </span>
                `
            }

          </div>

          ${
            checked
              ? `
                <div class="confidence-area">

                  <label>Tingkat keyakinan pengguna</label>

                  <select
                    class="symptom-confidence"
                    data-id="${item.id}"
                  >
                    ${confidenceOptions(userConfidence[item.id])}
                  </select>

                </div>
              `
              : ""
          }

          ${supportHTML}

        </div>

      </article>
    `;
  }).join("");

  updateSelectedUI();
}


/* =====================================================
   10. REFERENSI JURNAL
   ===================================================== */

function createReferenceModal() {
  if ($("reference-modal")) return;

  const modal = document.createElement("div");

  modal.id = "reference-modal";
  modal.className = "modal-backdrop hidden";

  modal.innerHTML = `
    <div class="modal-box">

      <div class="modal-head">

        <h3>Referensi Jurnal</h3>

        <button
          type="button"
          id="close-reference-btn"
          class="btn-secondary btn-sm"
        >
          Tutup
        </button>

      </div>

      <div id="reference-content"></div>

    </div>
  `;

  document.body.appendChild(modal);

  $("close-reference-btn").addEventListener(
    "click",
    closeReference
  );

  modal.addEventListener("click", event => {
    if (event.target === modal) closeReference();
  });
}


function showReference(id) {
  const symptom = getSymptom(id);

  if (!symptom || !symptom.rule) {
    showToast("Referensi belum tersedia.");
    return;
  }

  const rule = RULES[symptom.rule];

  createReferenceModal();

  $("reference-content").innerHTML = `

    <h3>${escapeHTML(rule.name)}</h3>

    <p><strong>Kode gejala aplikasi:</strong> ${id}</p>

    <p><strong>Kode diagnosis jurnal:</strong> ${rule.originalDiagnosis}</p>

    <p><strong>Penulis:</strong> ${SOURCE.author}</p>

    <p><strong>Tahun:</strong> ${SOURCE.year}</p>

    <p><strong>Jurnal:</strong> ${SOURCE.journal}</p>

    <p><strong>Tabel:</strong> ${rule.table}</p>

    <p><strong>Halaman:</strong> ${rule.page}</p>

    <h4>Data asli jurnal</h4>

    <div style="overflow-x:auto">
      <table>

        <thead>
          <tr>
            <th>Kode asli</th>
            <th>Gejala</th>
            <th>MB</th>
            <th>MD</th>
          </tr>
        </thead>

        <tbody>
          ${rule.evidence.map(ev => `
            <tr>
              <td>${ev.originalId}</td>
              <td>${escapeHTML(ev.name)}</td>
              <td>${ev.mb.toFixed(2)}</td>
              <td>${ev.md.toFixed(2)}</td>
            </tr>
          `).join("")}
        </tbody>

      </table>
    </div>

    <p>CF pakar = MB - MD</p>

    <p>
      Kode gejala aplikasi berbeda dengan kode gejala
      pada jurnal. Kode asli dipertahankan untuk
      menjaga keterlacakan sumber.
    </p>

    <p>
      <a
        href="${SOURCE.url}"
        target="_blank"
        rel="noopener noreferrer"
      >
        Buka PDF Jurnal Asli ↗
      </a>
    </p>
  `;

  $("reference-modal").classList.remove("hidden");
}


function closeReference() {
  $("reference-modal")?.classList.add("hidden");
}


/* =====================================================
   11. EVENT GEJALA
   ===================================================== */

function handleSymptomsChange(event) {
  const target = event.target;

  if (target.classList.contains("symptom-checkbox")) {
    const id = target.dataset.id;

    if (target.checked) {
      selectedSymptoms.add(id);
    } else {
      selectedSymptoms.delete(id);

      delete userConfidence[id];

      const symptom = getSymptom(id);

      if (symptom?.rule) {
        RULES[symptom.rule].evidence.forEach(ev => {
          delete evidenceAnswers[id + "_" + ev.originalId];
        });
      }
    }

    renderSymptoms();
    return;
  }

  if (target.classList.contains("symptom-confidence")) {
    userConfidence[target.dataset.id] = target.value;
    updateSelectedUI();
    return;
  }

  if (target.classList.contains("evidence-confidence")) {
    evidenceAnswers[target.dataset.evidence] = target.value;
    updateSelectedUI();
  }
}


function handleReferenceClick(event) {
  const button = event.target.closest("[data-reference]");

  if (!button) return;

  event.preventDefault();
  event.stopPropagation();

  showReference(button.dataset.reference);
}


/* =====================================================
   12. VALIDASI BASIS PENGETAHUAN
   ===================================================== */

function validateKnowledge() {
  if (selectedSymptoms.size === 0) {
    return {
      valid: false,
      message: "Pilih minimal satu gejala terlebih dahulu."
    };
  }

  const selected = SYMPTOMS.filter(item =>
    selectedSymptoms.has(item.id)
  );

  const unsupported = selected.filter(item =>
    !item.rule || !RULES[item.rule]
  );

  if (unsupported.length > 0) {
    return {
      valid: false,
      message:
        "Bobot berbasis jurnal belum tersedia untuk: " +
        unsupported.map(item => item.id).join(", ") +
        ". Gejala tersebut belum dapat dihitung."
    };
  }

  for (const item of selected) {
    if (
      userConfidence[item.id] === undefined ||
      userConfidence[item.id] === ""
    ) {
      return {
        valid: false,
        message: `Tingkat keyakinan ${item.id} belum diisi.`
      };
    }

    const rule = RULES[item.rule];

    for (const ev of rule.evidence) {
      if (ev.primary) continue;

      const key = item.id + "_" + ev.originalId;

      if (
        evidenceAnswers[key] === undefined ||
        evidenceAnswers[key] === ""
      ) {
        return {
          valid: false,
          message: `Bukti pendukung belum diisi: ${ev.name}`
        };
      }
    }
  }

  return {
    valid: true,
    message: ""
  };
}


/* =====================================================
   13. RUMUS KOMBINASI MB DAN MD
   ===================================================== */

/*
  Mengikuti persamaan (2) dan (3)
  Sadat (2014), halaman 170-171.

  MB gabungan:
  MB1 + MB2 * (1 - MB1)

  MD gabungan:
  MD1 + MD2 * (1 - MD1)

  Kondisi khusus:
  Jika MD gabungan = 1, MB gabungan = 0.
  Jika MB gabungan = 1, MD gabungan = 0.
*/

function combineMBMD(state, next) {
  const mbCandidate =
    state.mb + next.mb * (1 - state.mb);

  const mdCandidate =
    state.md + next.md * (1 - state.md);

  let mbCombined = mbCandidate;
  let mdCombined = mdCandidate;

  if (mdCandidate >= 1) {
    mbCombined = 0;
  }

  if (mbCandidate >= 1) {
    mdCombined = 0;
  }

  return {
    mb: mbCombined,
    md: mdCombined
  };
}


/* =====================================================
   14. HITUNG SATU ATURAN
   ===================================================== */

function calculateRule(ruleId, primaryId) {
  const rule = RULES[ruleId];

  let combined = {
    mb: 0,
    md: 0
  };

  const details = [];

  rule.evidence.forEach(ev => {
    const confidence = ev.primary
      ? Number(userConfidence[primaryId])
      : Number(
          evidenceAnswers[
            primaryId + "_" + ev.originalId
          ]
        );

    const mbUser = ev.mb * confidence;
    const mdUser = ev.md * confidence;

    const current = {
      mb: mbUser,
      md: mdUser
    };

    combined = combineMBMD(combined, current);

    details.push({
      originalId: ev.originalId,
      name: ev.name,
      mbPakar: ev.mb,
      mdPakar: ev.md,
      cfPakar: ev.mb - ev.md,
      confidence,
      mbUser,
      mdUser,
      combinedMB: combined.mb,
      combinedMD: combined.md
    });
  });

  const cf = combined.mb - combined.md;

  return {
    id: ruleId,
    parent: rule.parent,
    name: rule.name,
    originalDiagnosis: rule.originalDiagnosis,
    table: rule.table,
    page: rule.page,
    mb: combined.mb,
    md: combined.md,
    cf,
    details,
    solution: getSolution(ruleId)
  };
}


function getSolution(ruleId) {
  const solutions = {
    R14: "Periksa adaptor, kabel charger, konektor pengisian, dan kesesuaian spesifikasi adaptor.",

    R16: "Periksa Device Manager, driver Wi-Fi, dan kompatibilitas driver dengan model laptop.",

    R18: "Periksa pengaturan touchpad, driver, konektor fleksibel, dan kondisi fisik touchpad."
  };

  return solutions[ruleId] || "Lakukan pemeriksaan teknis lebih lanjut.";
}


/* =====================================================
   15. PROSES DIAGNOSIS
   ===================================================== */

function processDiagnosis() {
  const validation = validateKnowledge();

  if (!validation.valid) {
    showValidationWarning(validation.message);
    return;
  }

  const selected = SYMPTOMS.filter(item =>
    selectedSymptoms.has(item.id)
  );

  currentResults = selected.map(item =>
    calculateRule(item.rule, item.id)
  );

  currentResults.sort((a, b) => b.cf - a.cf);

  renderResults();

  addHistory(currentResults);

  $("result-section")?.classList.remove("hidden");

  $("result-section")?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


/* =====================================================
   16. PERINGATAN
   ===================================================== */

function showValidationWarning(message) {
  const warning = $("low-score-warning");

  if (!warning) {
    showToast(message);
    return;
  }

  warning.innerHTML = `
    <strong>Diagnosis belum dapat dihitung.</strong>
    <p>${escapeHTML(message)}</p>
  `;

  warning.classList.remove("hidden");

  $("result-section")?.classList.remove("hidden");

  warning.scrollIntoView({
    behavior: "smooth",
    block: "nearest"
  });
}


/* =====================================================
   17. TAMPILAN HASIL
   ===================================================== */

function renderResults() {
  const topBox = $("top-result-box");
  const resultList = $("result-list");
  const chart = $("bar-chart-box");

  if (!topBox || !resultList || !chart) return;

  const top = currentResults[0];

  if (!top) return;

  topBox.innerHTML = `
    <div class="top-result">

      <span class="badge">Hasil Diagnosis</span>

      <h3>${escapeHTML(top.name)}</h3>

      <p>${escapeHTML(DIAGNOSES[top.parent].name)}</p>

      <div class="result-score">
        ${formatPercent(top.cf)}
      </div>

      <p class="muted">
        Nilai CF merupakan tingkat keyakinan berdasarkan
        bukti dan bobot aturan, bukan probabilitas statistik.
      </p>

      <h4>Rekomendasi</h4>

      <p>${escapeHTML(top.solution)}</p>

      <small>
        Sumber: Sadat (2014), ${top.table}
      </small>

    </div>
  `;

  resultList.innerHTML = currentResults.map((item, index) => `
    <div class="result-item">

      <div>
        <strong>${index + 1}. ${escapeHTML(item.name)}</strong>

        <p class="muted">
          ${escapeHTML(DIAGNOSES[item.parent].name)}
        </p>
      </div>

      <strong>${formatPercent(item.cf)}</strong>

    </div>
  `).join("");

  chart.innerHTML = currentResults.map(item => `
    <div class="chart-item">

      <div class="chart-label">
        <span>${escapeHTML(item.name)}</span>
        <strong>${formatPercent(item.cf)}</strong>
      </div>

      <div class="chart-track">
        <div
          class="chart-fill"
          style="width:${Math.max(0, Math.min(item.cf * 100, 100))}%"
        ></div>
      </div>

    </div>
  `).join("");

  $("low-score-warning")?.classList.add("hidden");

  renderTechnicalPanel();
}


/* =====================================================
   18. RINCIAN TEKNIS
   ===================================================== */

function renderTechnicalPanel() {
  const panel = $("tech-panel");

  if (!panel) return;

  panel.innerHTML = `
    <h3>Rincian Perhitungan CF</h3>

    ${currentResults.map(result => `
      <div class="technical-result">

        <h4>${escapeHTML(result.name)}</h4>

        <p>Referensi: Sadat (2014), ${result.table}</p>

        <div style="overflow-x:auto">

          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Gejala</th>
                <th>MB</th>
                <th>MD</th>
                <th>CF User</th>
                <th>MB User</th>
                <th>MD User</th>
                <th>MB Gabungan</th>
                <th>MD Gabungan</th>
              </tr>
            </thead>

            <tbody>
              ${result.details.map(item => `
                <tr>
                  <td>${item.originalId}</td>
                  <td>${escapeHTML(item.name)}</td>
                  <td>${item.mbPakar.toFixed(2)}</td>
                  <td>${item.mdPakar.toFixed(2)}</td>
                  <td>${item.confidence.toFixed(2)}</td>
                  <td>${item.mbUser.toFixed(4)}</td>
                  <td>${item.mdUser.toFixed(4)}</td>
                  <td>${item.combinedMB.toFixed(4)}</td>
                  <td>${item.combinedMD.toFixed(4)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>

        </div>

        <p>MB kombinasi: ${result.mb.toFixed(4)}</p>
        <p>MD kombinasi: ${result.md.toFixed(4)}</p>

        <p>
          CF akhir =
          ${result.mb.toFixed(4)} -
          ${result.md.toFixed(4)} =
          <strong>${result.cf.toFixed(4)}</strong>
        </p>

      </div>
    `).join("")}

    <div class="formula-note">
      <h4>Rumus yang digunakan</h4>

      <p>CF = MB - MD</p>

      <p>MB user = MB pakar × CF user</p>

      <p>MD user = MD pakar × CF user</p>

      <p>MB kombinasi = MB1 + MB2 × (1 - MB1)</p>

      <p>MD kombinasi = MD1 + MD2 × (1 - MD1)</p>

      <p>
        Kondisi khusus:
        MB = 1 → MD = 0;
        MD = 1 → MB = 0.
      </p>

      <p>CF akhir = MB kombinasi - MD kombinasi</p>
    </div>
  `;

  panel.classList.toggle(
    "hidden",
    currentMode !== "teknis"
  );
}


function setMode(mode) {
  currentMode = mode;

  $("mode-ringkas")?.classList.toggle(
    "active",
    mode === "ringkas"
  );

  $("mode-teknis")?.classList.toggle(
    "active",
    mode === "teknis"
  );

  $("tech-panel")?.classList.toggle(
    "hidden",
    mode !== "teknis"
  );
}


/* =====================================================
   19. BASIS PENGETAHUAN
   ===================================================== */

function renderKnowledgeBase() {
  const diagBody = $("kb-diag-body");
  const rulesBody = $("kb-rules-body");

  if (diagBody) {
    diagBody.innerHTML = Object.entries(DIAGNOSES)
      .map(([id, item]) => `
        <tr>
          <td>${id}</td>
          <td>${escapeHTML(item.name)}</td>
          <td>${escapeHTML(item.solution)}</td>
        </tr>
      `).join("");
  }

  if (rulesBody) {
    rulesBody.innerHTML = SYMPTOMS.map(item => {
      const rule = item.rule ? RULES[item.rule] : null;

      return `
        <tr>
          <td>${item.id}</td>

          <td>${escapeHTML(item.name)}</td>

          <td>${escapeHTML(DIAGNOSES[item.category].name)}</td>

          <td>
            ${
              rule
                ? `
                  <button
                    type="button"
                    class="btn-outline btn-sm"
                    data-reference="${item.id}"
                  >
                    Lihat Referensi
                  </button>
                `
                : "Belum tersedia"
            }
          </td>
        </tr>
      `;
    }).join("");
  }
}


/* =====================================================
   20. UPDATE TAMPILAN
   ===================================================== */

function updateSelectedUI() {
  const count = getSelectedCount();

  if ($("total-selected-badge")) {
    $("total-selected-badge").textContent =
      `${count} / ${SYMPTOMS.length} dipilih`;
  }

  if ($("selected-count")) {
    $("selected-count").textContent =
      `${count} gejala`;
  }

  $("sticky-bar")?.classList.toggle(
    "hidden",
    count === 0
  );
}


/* =====================================================
   21. FILTER GEJALA
   ===================================================== */

function initializeFilters() {
  $("filter-tabs")?.addEventListener("click", event => {
    const tab = event.target.closest("[data-cat]");

    if (!tab) return;

    activeCategory = tab.dataset.cat;

    document.querySelectorAll("#filter-tabs .tab")
      .forEach(item => {
        item.classList.toggle("active", item === tab);
      });

    renderSymptoms();
  });

  $("search-input")?.addEventListener("input", event => {
    searchKeyword = event.target.value.trim().toLowerCase();
    renderSymptoms();
  });
}


/* =====================================================
   22. PRESET PENGUJIAN
   ===================================================== */

function applyPreset(ids) {
  selectedSymptoms = new Set();
  userConfidence = {};
  evidenceAnswers = {};

  ids.forEach(id => {
    const symptom = getSymptom(id);

    if (!symptom) return;

    selectedSymptoms.add(id);

    userConfidence[id] = "1.0";

    if (symptom.rule) {
      RULES[symptom.rule].evidence
        .filter(ev => !ev.primary)
        .forEach(ev => {
          evidenceAnswers[
            id + "_" + ev.originalId
          ] = "1.0";
        });
    }
  });

  renderSymptoms();

  showToast("Preset pengujian dimuat dengan keyakinan 1,00.");
}


/* =====================================================
   23. RESET
   ===================================================== */

function resetApplication() {
  selectedSymptoms = new Set();
  userConfidence = {};
  evidenceAnswers = {};
  currentResults = [];

  if ($("session-label")) {
    $("session-label").value = "";
  }

  if ($("search-input")) {
    $("search-input").value = "";
  }

  searchKeyword = "";
  activeCategory = "ALL";

  document.querySelectorAll("#filter-tabs .tab")
    .forEach(tab => {
      tab.classList.toggle(
        "active",
        tab.dataset.cat === "ALL"
      );
    });

  $("result-section")?.classList.add("hidden");

  $("low-score-warning")?.classList.add("hidden");

  closeReference();

  renderSymptoms();

  showToast("Form berhasil direset.");
}


/* =====================================================
   24. RIWAYAT
   ===================================================== */

function loadHistory() {
  try {
    return JSON.parse(
      localStorage.getItem("cf_laptop_history_v23") || "[]"
    );
  } catch {
    return [];
  }
}


function saveHistory() {
  try {
    localStorage.setItem(
      "cf_laptop_history_v23",
      JSON.stringify(historyData.slice(0, 5))
    );
  } catch (error) {
    console.warn("Riwayat tidak dapat disimpan:", error);
  }
}


function addHistory(results) {
  const entry = {
    id: Date.now(),

    date: new Date().toLocaleString("id-ID"),

    label:
      $("session-label")?.value.trim() ||
      "Tanpa label",

    symptoms: [...selectedSymptoms],

    results: results.map(item => ({
      name: item.name,
      cf: item.cf,
      source: `Sadat (2014), ${item.table}`
    }))
  };

  historyData.unshift(entry);

  historyData = historyData.slice(0, 5);

  saveHistory();

  renderHistory();
}


function renderHistory() {
  const section = $("history-section");
  const container = $("history-list");

  if (!section || !container) return;

  if (!historyData.length) {
    section.classList.add("hidden");
    return;
  }

  section.classList.remove("hidden");

  container.innerHTML = historyData.map(item => `
    <div class="history-item">

      <strong>${escapeHTML(item.label)}</strong>

      <p class="muted">${escapeHTML(item.date)}</p>

      <small>
        Gejala: ${item.symptoms.join(", ")}
      </small>

      ${item.results.map(result => `
        <p>
          ${escapeHTML(result.name)} —
          ${formatPercent(result.cf)}
        </p>
      `).join("")}

    </div>
  `).join("");
}


function clearHistory() {
  if (!confirm("Hapus seluruh riwayat pengujian?")) return;

  historyData = [];

  saveHistory();

  renderHistory();

  showToast("Riwayat berhasil dihapus.");
}


/* =====================================================
   25. EXPORT CSV
   ===================================================== */

function exportCSV() {
  if (!historyData.length) {
    showToast("Belum ada riwayat untuk diekspor.");
    return;
  }

  const rows = [[
    "Tanggal",
    "Label",
    "Gejala",
    "Diagnosis",
    "CF",
    "Sumber"
  ]];

  historyData.forEach(item => {
    item.results.forEach(result => {
      rows.push([
        item.date,
        item.label,
        item.symptoms.join("; "),
        result.name,
        result.cf,
        result.source
      ]);
    });
  });

  const csv = rows.map(row =>
    row.map(value =>
      `"${String(value).replace(/"/g, '""')}"`
    ).join(",")
  ).join("\r\n");

  const blob = new Blob(
    ["\uFEFF" + csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = "riwayat-diagnosis-laptop.csv";

  document.body.appendChild(link);

  link.click();

  link.remove();

  URL.revokeObjectURL(url);

  showToast("CSV berhasil diekspor.");
}


/* =====================================================
   26. SALIN HASIL
   ===================================================== */

async function copyResults() {
  if (!currentResults.length) {
    showToast("Belum ada hasil diagnosis.");
    return;
  }

  const text = currentResults.map((item, index) => `
${index + 1}. ${item.name}
Kategori: ${DIAGNOSES[item.parent].name}
CF: ${formatPercent(item.cf)}
Sumber: Sadat (2014), ${item.table}
Rekomendasi: ${item.solution}
  `.trim()).join("\n\n");

  try {
    await navigator.clipboard.writeText(text);
    showToast("Ringkasan berhasil disalin.");
  } catch {
    showToast("Gagal menyalin ringkasan.");
  }
}


/* =====================================================
   27. CETAK PDF
   ===================================================== */

function printResults() {
  if (!currentResults.length) {
    showToast("Belum ada hasil untuk dicetak.");
    return;
  }

  const meta = $("print-meta");

  if (meta) {
    meta.innerHTML = `
      <h2>Hasil Diagnosis Kerusakan Laptop</h2>

      <p>
        Label:
        ${escapeHTML(
          $("session-label")?.value.trim() ||
          "Tanpa label"
        )}
      </p>

      <p>
        Tanggal:
        ${new Date().toLocaleString("id-ID")}
      </p>

      <p>Metode: Certainty Factor</p>
      <hr>
    `;
  }

  window.print();
}


/* =====================================================
   28. MODAL BASIS PENGETAHUAN
   ===================================================== */

function initializeModal() {
  $("open-kb-btn")?.addEventListener("click", () => {
    renderKnowledgeBase();
    $("kb-modal")?.classList.remove("hidden");
  });

  $("close-kb-btn")?.addEventListener("click", () => {
    $("kb-modal")?.classList.add("hidden");
  });

  $("kb-modal")?.addEventListener("click", event => {
    if (event.target.id === "kb-modal") {
      $("kb-modal").classList.add("hidden");
    }
  });
}


/* =====================================================
   29. EVENT UTAMA
   ===================================================== */

function initializeEvents() {
  $("symptoms-list")?.addEventListener(
    "change",
    handleSymptomsChange
  );

  $("symptoms-list")?.addEventListener(
    "click",
    handleReferenceClick
  );

  $("kb-modal")?.addEventListener(
    "click",
    handleReferenceClick
  );

  $("diagnose-btn")?.addEventListener(
    "click",
    processDiagnosis
  );

  $("sticky-reset")?.addEventListener(
    "click",
    resetApplication
  );

  $("reset-btn")?.addEventListener(
    "click",
    resetApplication
  );

  $("preset-overheat")?.addEventListener("click", () => {
    applyPreset(["G01", "G02", "G03", "G04"]);
  });

  $("preset-ram")?.addEventListener("click", () => {
    applyPreset(["G05", "G06"]);
  });

  $("preset-daya")?.addEventListener("click", () => {
    applyPreset(["G13", "G14", "G15"]);
  });

  $("mode-ringkas")?.addEventListener("click", () => {
    setMode("ringkas");
  });

  $("mode-teknis")?.addEventListener("click", () => {
    setMode("teknis");
  });

  $("copy-btn")?.addEventListener(
    "click",
    copyResults
  );

  $("print-btn")?.addEventListener(
    "click",
    printResults
  );

  $("export-csv-btn")?.addEventListener(
    "click",
    exportCSV
  );

  $("clear-history-btn")?.addEventListener(
    "click",
    clearHistory
  );

  initializeFilters();
  initializeModal();
}


/* =====================================================
   30. UJI OTOMATIS PERHITUNGAN G14
   ===================================================== */

function testG14Calculation() {
  const testState = {
    mb: 0,
    md: 0
  };

  const testEvidence = [
    { mb: 0.4, md: 0.2 },
    { mb: 1.0, md: 0.0 },
    { mb: 1.0, md: 0.0 }
  ];

  let state = testState;

  testEvidence.forEach(ev => {
    state = combineMBMD(state, ev);
  });

  const cf = state.mb - state.md;

  console.assert(
    Math.abs(cf - 1.0) < 0.000001,
    "Pengujian G14 gagal"
  );

  console.info("Uji G14:", {
    MB: state.mb,
    MD: state.md,
    CF: cf,
    percentage: formatPercent(cf)
  });

  return state;
}


/* =====================================================
   31. INISIALISASI APLIKASI
   ===================================================== */

function initializeApplication() {
  renderSymptoms();

  renderKnowledgeBase();

  renderHistory();

  initializeEvents();

  testG14Calculation();

  console.info("Sistem Pakar CF Laptop v2.3 aktif.");

  console.info("Jumlah kategori:", Object.keys(DIAGNOSES).length);

  console.info("Jumlah gejala:", SYMPTOMS.length);

  console.info("Aturan dengan sumber:", Object.keys(RULES).length);
}


if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeApplication
  );
} else {
  initializeApplication();
}
