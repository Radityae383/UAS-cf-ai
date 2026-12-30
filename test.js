
const test = require("node:test");
const assert = require("node:assert/strict");

const KB = require("./knowledge-base.js");

// Toleransi untuk perbandingan angka desimal.
function closeTo(actual, expected, epsilon = 1e-12) {
  assert.ok(
    Math.abs(actual - expected) <= epsilon,
    `Diharapkan ${expected}, tetapi diperoleh ${actual}`
  );
}

// ==========================================
// TEST 1: JUMLAH DATA
// ==========================================

test("Jumlah penyakit, gejala, dan rule sesuai spesifikasi", () => {
  assert.equal(KB.DISEASES.length, 6);
  assert.equal(KB.SYMPTOMS.length, 30);
  assert.equal(KB.RULES.length, 16);
});

// ==========================================
// TEST 2: KODE UNIK
// ==========================================

test("Semua kode penyakit, gejala, dan rule unik", () => {
  assert.equal(
    new Set(KB.DISEASES.map(x => x.code)).size,
    6
  );

  assert.equal(
    new Set(KB.SYMPTOMS.map(x => x.code)).size,
    30
  );

  assert.equal(
    new Set(KB.RULES.map(x => x.id)).size,
    16
  );
});

// ==========================================
// TEST 3: KODE GEJALA DALAM RULE
// ==========================================

test("Semua kode gejala dalam rule tersedia", () => {
  const knownCodes = new Set(
    KB.SYMPTOMS.map(x => x.code)
  );

  for (const rule of KB.RULES) {
    for (const code of rule.symptomCodes) {
      assert.ok(
        knownCodes.has(code),
        `${rule.id} memakai kode ${code} yang tidak tersedia`
      );
    }
  }
});

// ==========================================
// TEST 4: SETIAP PENYAKIT MEMILIKI RULE
// ==========================================

test("Setiap penyakit memiliki aturan diagnosis", () => {
  for (const disease of KB.DISEASES) {
    assert.ok(
      KB.RULES.some(
        rule => rule.diseaseCode === disease.code
      )
    );
  }
});

// ==========================================
// TEST 5: SKALA KEYAKINAN
// ==========================================

test("Skala keyakinan sesuai spesifikasi", () => {
  assert.deepEqual(
    KB.CONFIDENCE_LEVELS.map(x => x.value),
    [0.4, 0.6, 0.8, 1.0]
  );
});

// ==========================================
// TEST 6: OPERATOR AND
// ==========================================

test("Operator AND menggunakan nilai minimum", () => {
  const result = KB.calculateCondition(
    [1.0, 0.8, 0.6],
    "AND"
  );

  closeTo(result, 0.6);
});

// ==========================================
// TEST 7: OPERATOR OR
// ==========================================

test("Operator OR menggunakan nilai maksimum", () => {
  const result = KB.calculateCondition(
    [0.4, 0.8, 0.6],
    "OR"
  );

  closeTo(result, 0.8);
});

// ==========================================
// TEST 8: AND TIDAK LENGKAP
// ==========================================

test("Rule AND tidak aktif jika gejala belum lengkap", () => {
  const rule = KB.RULES.find(
    x => x.id === "R2-1"
  );

  const result = KB.evaluateRule(
    rule,
    { G024: 1.0 }
  );

  assert.equal(result, null);
});

// ==========================================
// TEST 9: OR AKTIF
// ==========================================

test("Rule OR aktif jika satu gejala dipilih", () => {
  const rule = KB.RULES.find(
    x => x.id === "R5-3"
  );

  const result = KB.evaluateRule(
    rule,
    { G012: 0.8 }
  );

  assert.ok(result);

  closeTo(result.conditionCF, 0.8);
  closeTo(result.ruleCF, 0.24);
});

// ==========================================
// TEST 10: CF RULE
// ==========================================

test("CF rule merupakan hasil perkalian CF kondisi dan pakar", () => {
  const rule = KB.RULES.find(
    x => x.id === "R2-1"
  );

  const result = KB.evaluateRule(
    rule,
    {
      G024: 1.0,
      G004: 1.0
    }
  );

  closeTo(result.conditionCF, 1.0);
  closeTo(result.ruleCF, 0.8);
});

// ==========================================
// TEST 11: KOMBINASI CF
// ==========================================

test("Rumus kombinasi CF positif berjalan benar", () => {
  closeTo(
    KB.combinePositiveCF(0.8, 0.48),
    0.896
  );

  closeTo(
    KB.combinePositiveCF(0.88, 0.24),
    0.9088
  );
});

// ==========================================
// TEST 12: GOLDEN TEST JURNAL
// ==========================================

test("Golden test menghasilkan Tipes 90,88% dan Diare 89,60%", () => {
  const evidence = {
    G024: 1.0,
    G004: 1.0,
    G012: 0.8,
    G008: 1.0,
    G015: 0.8,
    G023: 1.0,
    G005: 1.0,
    G006: 0.8
  };

  const output = KB.diagnose(evidence);

  const diarrhea = output.results.find(
    x => x.diseaseCode === "P002"
  );

  const typhoid = output.results.find(
    x => x.diseaseCode === "P005"
  );

  assert.ok(output.hasResult);
  assert.ok(diarrhea);
  assert.ok(typhoid);

  closeTo(diarrhea.cf, 0.896);
  closeTo(typhoid.cf, 0.9088);

  assert.equal(diarrhea.percentage, 89.6);
  assert.equal(typhoid.percentage, 90.88);

  assert.equal(
    output.results[0].diseaseCode,
    "P005"
  );
});

// ==========================================
// TEST 13: ENAM PENYAKIT DAPAT DIJANGKAU
// ==========================================

test("Semua enam penyakit dapat menghasilkan output", () => {
  const cases = [
    {
      code: "P001",
      evidence: { G013: 1, G019: 1 },
      expected: 0.85
    },
    {
      code: "P002",
      evidence: { G024: 1, G004: 1 },
      expected: 0.80
    },
    {
      code: "P003",
      evidence: { G021: 1, G009: 1 },
      expected: 0.85
    },
    {
      code: "P004",
      evidence: { G029: 1, G030: 1, G017: 1 },
      expected: 0.80
    },
    {
      code: "P005",
      evidence: { G005: 1, G023: 1 },
      expected: 0.80
    },
    {
      code: "P006",
      evidence: { G016: 1, G019: 1 },
      expected: 0.85
    }
  ];

  for (const item of cases) {
    const output = KB.diagnose(item.evidence);

    const result = output.results.find(
      x => x.diseaseCode === item.code
    );

    assert.ok(result, `${item.code} tidak ditemukan`);

    closeTo(result.cf, item.expected);
  }
});

// ==========================================
// TEST 14: INPUT KOSONG
// ==========================================

test("Input kosong tidak menghasilkan diagnosis paksa", () => {
  const output = KB.diagnose({});

  assert.equal(output.hasResult, false);
  assert.deepEqual(output.results, []);
});

// ==========================================
// TEST 15: KODE TIDAK VALID
// ==========================================

test("Kode gejala tidak dikenal ditolak", () => {
  assert.throws(
    () => KB.diagnose({ G999: 1 }),
    /tidak dikenal/
  );
});

// ==========================================
// TEST 16: NILAI DI LUAR RENTANG
// ==========================================

test("Nilai CF di luar rentang 0 sampai 1 ditolak", () => {
  assert.throws(
    () => KB.diagnose({ G005: 1.2 }),
    /0 sampai 1/
  );

  assert.throws(
    () => KB.diagnose({ G005: -0.1 }),
    /0 sampai 1/
  );
});

// ==========================================
// TEST 17: FORMAT INPUT TIDAK VALID
// ==========================================

test("Input bukan object ditolak", () => {
  assert.throws(
    () => KB.diagnose(null),
    /object/
  );
});

// ==========================================
// TEST 18: URUTAN HASIL
// ==========================================

test("Hasil diagnosis diurutkan dari CF tertinggi", () => {
  const output = KB.diagnose({
    G024: 1,
    G004: 1,
    G005: 1,
    G023: 1
  });

  for (
    let i = 1;
    i < output.results.length;
    i++
  ) {
    assert.ok(
      output.results[i - 1].cf >=
      output.results[i].cf
    );
  }
});
