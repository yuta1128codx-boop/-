/// <reference types="jest" />

import { createDemoCarePawState, PetProfile } from "../src/domain/carepaw";
import { buildCareLogsCsv, buildReportText, buildVisitSummary, summarizeRecentLogs } from "../src/services/carepawReports";

describe("carepawReports", () => {
  const demoPet = createDemoCarePawState().pets[0]!;

  it("builds a compact report for the selected pet", () => {
    const report = buildReportText(demoPet, 4);

    expect(report).toContain("CarePaw 通院メモ");
    expect(report).toContain("名前: もも（猫・16歳）");
    expect(report).toContain("持病: 慢性腎臓病");
    expect(report).toContain("7日サマリー");
    expect(report).toContain("かかりつけ: みどり動物病院");
    expect(report).toContain("4.1kg");
    expect(report).toContain("食欲低下");
    expect(report.indexOf("20:10")).toBeLessThan(report.indexOf("08:20"));
  });

  it("exports logs as quoted CSV with escaped cells", () => {
    const pet: PetProfile = {
      ...demoPet,
      name: "もも,検証",
      logs: [
        {
          id: "csv-1",
          type: "meal",
          date: "2026-05-05T12:00",
          value: 'ウェット"完食"',
          memo: "水,少し"
        }
      ]
    };

    const csv = buildCareLogsCsv(pet, { includeBom: true });

    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"date","pet","type","value","memo"');
    expect(csv).toContain('"2026-05-05T12:00","もも,検証","食欲","ウェット""完食""","水,少し"');
  });

  it("summarizes recent logs by limit and type", () => {
    expect(summarizeRecentLogs(demoPet, { limit: 2 })).toHaveLength(2);
    expect(summarizeRecentLogs(demoPet, { type: "symptom" }).map((log) => log.type)).toEqual([
      "symptom"
    ]);
    expect(summarizeRecentLogs(null)).toEqual([]);
  });

  it("summarizes vet-facing concerns over 7 days", () => {
    const summary = buildVisitSummary(demoPet, 7);

    expect(summary.lines.join("\n")).toContain("7日サマリー");
    expect(summary.appetiteConcerns).toBeGreaterThan(0);
    expect(summary.vomitEvents).toBe(1);
  });
});
