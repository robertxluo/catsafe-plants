import { describe, it, expect } from "vitest";
import {
  clinicalDetailNotice,
  getSafeAlternatives,
  getPlantById,
  getStatusLabel,
  getDisplaySafetyStatus,
  getSafetyHeading,
  hasCitationEvidence,
  plants,
} from "@/src/lib/plants";

describe("plants data", () => {
  it("exports a non-empty plant list", () => {
    expect(plants.length).toBeGreaterThan(0);
  });

  it("every plant has required fields", () => {
    for (const plant of plants) {
      expect(plant.id).toBeTruthy();
      expect(plant.common_name).toBeTruthy();
      expect(plant.scientific_name).toBeTruthy();
      expect(plant.safety_status).toBeTruthy();
    }
  });
});

describe("getPlantById", () => {
  it("returns the correct plant for a known id", () => {
    const plant = getPlantById("lilium");
    expect(plant).toBeDefined();
    expect(plant!.common_name).toBe("Lily");
  });

  it("returns undefined for an unknown id", () => {
    expect(getPlantById("does-not-exist")).toBeUndefined();
  });
});

describe("getStatusLabel", () => {
  it.each([
    ["non_toxic", "Safe for Cats"],
    ["mildly_toxic", "Mildly Toxic"],
    ["highly_toxic", "Highly Toxic"],
    ["unknown", "Unknown"],
    ["toxic", "Toxic to cats"],
  ] as const)("maps %s → %s", (status, label) => {
    expect(getStatusLabel(status)).toBe(label);
  });
});

describe("getDisplaySafetyStatus", () => {
  it("returns unknown when citations are empty", () => {
    const result = getDisplaySafetyStatus({ ...plants[0],
      safety_status: "highly_toxic",
      citations: [],
    });
    expect(result).toBe("unknown");
  });

  it("rejects an unrelated citation", () => {
    const result = getDisplaySafetyStatus({ ...plants[0],
      safety_status: "highly_toxic",
      citations: [{ source_name: "ASPCA", source_url: "https://aspca.org" }],
    });
    expect(result).toBe("unknown");
  });
});

describe("hasCitationEvidence", () => {
  it("returns false for empty citations", () => {
    expect(hasCitationEvidence({ citations: [] })).toBe(false);
  });

  it("returns true for non-empty citations", () => {
    expect(
      hasCitationEvidence({
        citations: [{ source_name: "src", source_url: "https://example.com" }],
      })
    ).toBe(true);
  });
});

describe("profile safety headings", () => {
  it("reserves alerts for confirmed toxic profiles", () => {
    expect(getSafetyHeading("highly_toxic")).toBe("Toxicity Alert");
    expect(getSafetyHeading("mildly_toxic")).toBe("Toxicity Alert");
    expect(getSafetyHeading("non_toxic")).toBe("Safety Notes");
    expect(getSafetyHeading(getDisplaySafetyStatus({ ...plants[0], safety_status: "highly_toxic", citations: [] })))
      .toBe("Safety Unknown");
  });
});

describe("profile evidence boundaries", () => {
  it.each([
    { symptoms: "Dogs and horses only", toxic_parts: null },
    { symptoms: null, toxic_parts: "Example compound" },
  ])("withholds unreviewed details for %o", (fields) => {
    const notice = clinicalDetailNotice(fields);
    expect(notice).toContain("hidden");
    expect(notice).not.toContain(fields.symptoms ?? fields.toxic_parts);
  });

  it("omits the notice when there are no clinical fields", () => {
    expect(clinicalDetailNotice({ symptoms: null, toxic_parts: null })).toBeNull();
  });

  function reviewed(id: string, common_name: string, scientific_name: string) {
    return {
      ...plants[0], id, common_name, scientific_name, safety_status: "non_toxic" as const,
      citations: [{
        source_name: "ASPCA Animal Poison Control - " + common_name,
        source_url: "https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants/" + id,
      }],
    };
  }
  const safe = reviewed("money-tree", "Money Tree", "Pachira aquatica");
  const original = { ...plants[0], alternatives: [safe.id, "toxic", "unknown", "removed", plants[0].id, safe.id] };
  const invalid = [
    original,
    { ...safe, id: "toxic", safety_status: "highly_toxic" as const },
    { ...safe, id: "unknown", safety_status: "unknown" as const },
    { ...safe, id: "uncited-extra", citations: [] },
  ];

  it("checks assigned and supplemental records and excludes the original", () => {
    const other = reviewed("areca-palm", "Areca Palm", "Dypsis lutescens");
    expect(getSafeAlternatives(original, [...invalid, safe, other]).map(p => p.id).sort()).toEqual([other.id, safe.id]);
  });

  it("returns no alternatives when the last assigned plant loses evidence", () => {
    expect(getSafeAlternatives(original, [...invalid, { ...safe, citations: [] }])).toEqual([]);
  });
});
