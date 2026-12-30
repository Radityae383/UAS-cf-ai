
/**
 * BASIS PENGETAHUAN SISTEM PAKAR
 * Diagnosis Penyakit Pencernaan Manusia
 * Metode Certainty Factor
 *
 * Sumber:
 * Suarnatha & Gunawan (2022)
 * DOI: 10.37859/coscitech.v3i2.3872
 */

(function attachKnowledgeBase(root, factory) {
  const api = factory();

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  if (root) {
    root.KNOWLEDGE_BASE = api;
  }
})(
  typeof globalThis !== "undefined" ? globalThis : this,
  function createKnowledgeBase() {
    "use strict";

    // ==========================================
    // 1. IDENTITAS SUMBER
    // ==========================================

    const SOURCE = Object.freeze({
      authors: "I Putu Dody Suarnatha; I Made Agus Oka Gunawan",
      year: 2022,
      title:
        "Implementasi Metode Certainty Factor dalam Sistem Pakar Deteksi Penyakit Pencernaan pada Manusia",
      journal: "CoSciTech",
      volume: "3",
      issue: "2",
      pages: "73–80",
      doi: "10.37859/coscitech.v3i2.3872",
      url: "https://doi.org/10.37859/coscitech.v3i2.3872"
    });

    // ==========================================
    // 2. SKALA KEYAKINAN PENGGUNA
    // ==========================================

    const CONFIDENCE_LEVELS = Object.freeze([
      Object.freeze({ label: "Mungkin", value: 0.4 }),
      Object.freeze({ label: "Cukup yakin", value: 0.6 }),
      Object.freeze({ label: "Yakin", value: 0.8 }),
      Object.freeze({ label: "Sangat yakin", value: 1.0 })
    ]);

    // ==========================================
    // 3. DATA PENYAKIT
    // ==========================================

    const DISEASES = Object.freeze([
      Object.freeze({
        code: "P001",
        name: "Gastritis"
      }),
      Object.freeze({
        code: "P002",
        name: "Diare"
      }),
      Object.freeze({
        code: "P003",
        name: "Asam Lambung (GERD)"
      }),
      Object.freeze({
        code: "P004",
        name: "Wasir"
      }),
      Object.freeze({
        code: "P005",
        name: "Tipes"
      }),
      Object.freeze({
        code: "P006",
        name: "Radang Usus Buntu (Apendisitis)"
      })
    ]);

    // ==========================================
    // 4. DATA GEJALA
    // ==========================================

    const SYMPTOMS = Object.freeze([
      ["G001", "Adanya tonjolan keluar dari dubur"],
      ["G002", "Batuk kering"],
      ["G003", "Berat badan berkurang"],
      ["G004", "Buang air besar encer dan sering"],
      ["G005", "Demam"],
      ["G006", "Sakit kepala"],
      ["G007", "Darah dalam tinja"],
      ["G008", "Kram perut"],
      ["G009", "Kesulitan menelan"],
      ["G010", "Lemas"],
      ["G011", "Mual"],
      ["G012", "Muntah"],
      ["G013", "Nyeri ulu hati"],
      ["G014", "Nyeri dada"],
      ["G015", "Nyeri perut"],
      ["G016", "Nyeri perut bagian kanan bawah"],
      ["G017", "Nyeri pada dubur"],
      ["G018", "Pegal"],
      ["G019", "Perut kembung"],
      ["G020", "Pendarahan ringan"],
      ["G021", "Rasa terbakar di dada"],
      ["G022", "Radang dari dubur"],
      ["G023", "Sembelit"],
      ["G024", "Demam disertai dehidrasi"],
      ["G025", "Sering bersendawa"],
      ["G026", "Suara serak"],
      ["G027", "Selara makan menurun"],
      ["G028", "Sakit pada tenggorokan"],
      ["G029", "Timbul rasa panas"],
      ["G030", "Gatal"]
    ].map(([code, name]) =>
      Object.freeze({ code, name })
    ));

    // ==========================================
    // 5. BASIS ATURAN
    // ==========================================

    const RULES = Object.freeze([
      // GASTRITIS
      {
        id: "R1-1",
        sourceRule: "R1",
        diseaseCode: "P001",
        operator: "AND",
        symptomCodes: ["G013", "G019"],
        expertCF: 0.85
      },
      {
        id: "R1-2",
        sourceRule: "R1",
        diseaseCode: "P001",
        operator: "OR",
        symptomCodes: ["G027", "G011", "G012", "G025"],
        expertCF: 0.30
      },

      // DIARE
      {
        id: "R2-1",
        sourceRule: "R2",
        diseaseCode: "P002",
        operator: "AND",
        symptomCodes: ["G024", "G004"],
        expertCF: 0.80
      },
      {
        id: "R2-2",
        sourceRule: "R2",
        diseaseCode: "P002",
        operator: "AND",
        symptomCodes: ["G015", "G012", "G008"],
        expertCF: 0.60
      },
      {
        id: "R2-3",
        sourceRule: "R2",
        diseaseCode: "P002",
        operator: "OR",
        symptomCodes: ["G010", "G011", "G018", "G007"],
        expertCF: 0.30
      },

      // GERD
      {
        id: "R3-1",
        sourceRule: "R3",
        diseaseCode: "P003",
        operator: "AND",
        symptomCodes: ["G021", "G009"],
        expertCF: 0.85
      },
      {
        id: "R3-2",
        sourceRule: "R3",
        diseaseCode: "P003",
        operator: "AND",
        symptomCodes: ["G014", "G002"],
        expertCF: 0.50
      },
      {
        id: "R3-3",
        sourceRule: "R3",
        diseaseCode: "P003",
        operator: "OR",
        symptomCodes: ["G012", "G026", "G028", "G011"],
        expertCF: 0.30
      },

      // WASIR
      {
        id: "R4-1",
        sourceRule: "R4",
        diseaseCode: "P004",
        operator: "AND",
        symptomCodes: ["G029", "G030", "G017"],
        expertCF: 0.80
      },
      {
        id: "R4-2",
        sourceRule: "R4",
        diseaseCode: "P004",
        operator: "OR",
        symptomCodes: ["G020", "G001", "G022"],
        expertCF: 0.30
      },

      // TIPES
      {
        id: "R5-1",
        sourceRule: "R5",
        diseaseCode: "P005",
        operator: "AND",
        symptomCodes: ["G005", "G023"],
        expertCF: 0.80
      },
      {
        id: "R5-2",
        sourceRule: "R5",
        diseaseCode: "P005",
        operator: "AND",
        symptomCodes: ["G015", "G006"],
        expertCF: 0.50
      },
      {
        id: "R5-3",
        sourceRule: "R5",
        diseaseCode: "P005",
        operator: "OR",
        symptomCodes: [
          "G003", "G027", "G012",
          "G011", "G010", "G018"
        ],
        expertCF: 0.30
      },

      // APENDISITIS
      {
        id: "R6-1",
        sourceRule: "R6",
        diseaseCode: "P006",
        operator: "AND",
        symptomCodes: ["G016", "G019"],
        expertCF: 0.85
      },
      {
        id: "R6-2",
        sourceRule: "R6",
        diseaseCode: "P006",
        operator: "AND",
        symptomCodes: ["G027", "G023"],
        expertCF: 0.50
      },
      {
        id: "R6-3",
        sourceRule: "R6",
        diseaseCode: "P006",
        operator: "OR",
        symptomCodes: ["G011", "G012", "G005"],
        expertCF: 0.30
      }
    ].map(rule =>
      Object.freeze({
        ...rule,
        symptomCodes: Object.freeze([
          ...rule.symptomCodes
        ])
      })
    ));

    // ==========================================
    // 6. VALIDASI INPUT
    // ==========================================

    function validateEvidence(evidence) {
      if (
        !evidence ||
        typeof evidence !== "object" ||
        Array.isArray(evidence)
      ) {
        throw new TypeError(
          "Evidence harus berupa object."
        );
      }

      const knownCodes = new Set(
        SYMPTOMS.map(item => item.code)
      );

      for (const [code, value] of Object.entries(evidence)) {
        if (!knownCodes.has(code)) {
          throw new RangeError(
            `Kode gejala tidak dikenal: ${code}`
          );
        }

        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0 ||
          value > 1
        ) {
          throw new RangeError(
            `Nilai CF ${code} harus berada antara 0 sampai 1.`
          );
        }
      }
    }

    // ==========================================
    // 7. PERHITUNGAN AND DAN OR
    // ==========================================

    function calculateCondition(values, operator) {
      if (!Array.isArray(values) || values.length === 0) {
        throw new TypeError(
          "Nilai kondisi tidak boleh kosong."
        );
      }

      if (
        values.some(
          value =>
            typeof value !== "number" ||
            !Number.isFinite(value) ||
            value < 0 ||
            value > 1
        )
      ) {
        throw new RangeError(
          "Nilai kondisi harus berada antara 0 sampai 1."
        );
      }

      if (operator === "AND") {
        return Math.min(...values);
      }

      if (operator === "OR") {
        return Math.max(...values);
      }

      throw new RangeError(
        `Operator tidak dikenal: ${operator}`
      );
    }

    // ==========================================
    // 8. EVALUASI SETIAP RULE
    // ==========================================

    function evaluateRule(rule, evidence) {
      const selectedValues = rule.symptomCodes
        .filter(code =>
          Object.prototype.hasOwnProperty.call(
            evidence,
            code
          )
        )
        .map(code => evidence[code]);

      // AND: seluruh gejala harus dipilih.
      if (
        rule.operator === "AND" &&
        selectedValues.length !== rule.symptomCodes.length
      ) {
        return null;
      }

      // OR: minimal satu gejala harus dipilih.
      if (
        rule.operator === "OR" &&
        selectedValues.length === 0
      ) {
        return null;
      }

      const conditionCF = calculateCondition(
        selectedValues,
        rule.operator
      );

      return {
        ruleId: rule.id,
        sourceRule: rule.sourceRule,
        diseaseCode: rule.diseaseCode,
        operator: rule.operator,
        symptomCodes: [...rule.symptomCodes],
        selectedValues,
        conditionCF,
        expertCF: rule.expertCF,
        ruleCF: conditionCF * rule.expertCF
      };
    }

    // ==========================================
    // 9. KOMBINASI CF POSITIF
    // ==========================================

    function combinePositiveCF(cf1, cf2) {
      for (const value of [cf1, cf2]) {
        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0 ||
          value > 1
        ) {
          throw new RangeError(
            "Nilai CF kombinasi harus berada antara 0 sampai 1."
          );
        }
      }

      return cf1 + cf2 - (cf1 * cf2);
    }

    // ==========================================
    // 10. PROSES DIAGNOSIS
    // ==========================================

    function diagnose(evidence) {
      validateEvidence(evidence);

      const diseaseResults = DISEASES.map(disease => {
        const activeRules = RULES
          .filter(
            rule => rule.diseaseCode === disease.code
          )
          .map(rule =>
            evaluateRule(rule, evidence)
          )
          .filter(Boolean);

        let combinedCF = 0;

        for (const result of activeRules) {
          combinedCF = combinePositiveCF(
            combinedCF,
            result.ruleCF
          );
        }

        return {
          diseaseCode: disease.code,
          diseaseName: disease.name,
          cf: combinedCF,
          percentage: Number(
            (combinedCF * 100).toFixed(2)
          ),
          activeRules
        };
      })
      .filter(
        result =>
          result.activeRules.length > 0 &&
          result.cf > 0
      )
      .sort((a, b) => {
        if (b.cf !== a.cf) {
          return b.cf - a.cf;
        }

        return a.diseaseCode.localeCompare(
          b.diseaseCode
        );
      });

      return {
        hasResult: diseaseResults.length > 0,
        results: diseaseResults,
        message: diseaseResults.length
          ? "Hasil merupakan estimasi berdasarkan basis pengetahuan, bukan diagnosis medis."
          : "Belum ditemukan hasil berdasarkan aturan yang tersedia."
      };
    }

    // ==========================================
    // 11. EKSPOR DATA DAN FUNGSI
    // ==========================================

    return Object.freeze({
      SOURCE,
      CONFIDENCE_LEVELS,
      DISEASES,
      SYMPTOMS,
      RULES,
      calculateCondition,
      evaluateRule,
      combinePositiveCF,
      diagnose
    });
  }
);
