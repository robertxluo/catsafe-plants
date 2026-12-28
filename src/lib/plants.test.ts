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
  ] as const)("maps %s → %s", (status, label) => {
    expect(getStatusLabel(status)).toBe(label);
  });
});

describe("getDisplaySafetyStatus", () => {
  it("returns unknown when citations are empty", () => {
    const result = getDisplaySafetyStatus({
      safety_status: "highly_toxic",
      citations: [],
    });
    expect(result).toBe("unknown");
  });

  it("returns real status when citations exist", () => {
    const result = getDisplaySafetyStatus({
      safety_status: "highly_toxic",
      citations: [{ source_name: "ASPCA", source_url: "https://aspca.org" }],
    });
    expect(result).toBe("highly_toxic");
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
    expect(getSafetyHeading(getDisplaySafetyStatus({ safety_status: "highly_toxic", citations: [] })))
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

  const safe = {
    ...plants[0], id: "safe", safety_status: "non_toxic" as const,
    citations: [{ source_name: "Reference", source_url: "https://example.com" }],
  };
  const original = { ...safe, id: "original", alternatives: ["safe", "toxic", "unknown", "removed", "original", "safe"] };
  const invalid = [
    original,
    { ...safe, id: "toxic", safety_status: "highly_toxic" as const },
    { ...safe, id: "unknown", safety_status: "unknown" as const },
    { ...safe, id: "uncited-extra", citations: [] },
  ];

  it("checks assigned and supplemental records and excludes the original", () => {
    const other = { ...safe, id: "extra" };
    expect(getSafeAlternatives(original, [...invalid, safe, other]).map(p => p.id).sort()).toEqual(["extra", "safe"]);
  });

  it("returns no alternatives when the last assigned plant loses evidence", () => {
    expect(getSafeAlternatives(original, [...invalid, { ...safe, citations: [] }])).toEqual([]);
  });
});
