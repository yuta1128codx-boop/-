import { CareLog, LOG_TYPE_NAMES, LogType, MedicationStatus, PetProfile } from "../domain/carepaw";

export const buildReportText = (pet: PetProfile | null, limit = 10): string => {
  if (!pet) {
    return "";
  }

  const lines = [
    "CarePaw 通院メモ",
    `名前: ${pet.name}（${pet.species}・${pet.age}歳）`,
    `持病: ${pet.chronicConditions}`,
    `薬: ${pet.medications}`,
    `かかりつけ: ${pet.vet}`,
    `緊急連絡先: ${pet.emergencyContact}`,
    "",
    buildVisitSummary(pet, 7).lines.join("\n"),
    "",
    buildVisitSummary(pet, 30).lines.join("\n"),
    "",
    "直近の記録:"
  ];

  groupLogsByDay(sortLogsByDateDesc(pet.logs).slice(0, limit)).forEach((group) => {
    lines.push(group.title);
    group.logs.forEach((log) => {
      lines.push(
        `- ${formatRelativeDateTime(log.date)} ${getLogTypeName(log.type)} ${formatLogValue(log)} ${log.memo || ""}`.trim()
      );
    });
  });

  return lines.join("\n");
};

export const buildCareLogsCsv = (
  pet: PetProfile | null,
  options: { includeBom?: boolean } = {}
): string => {
  if (!pet) {
    return options.includeBom ? "\ufeff" : "";
  }

  const rows = [["date", "pet", "type", "value", "memo"]];

  sortLogsByDateDesc(pet.logs).forEach((log) => {
    rows.push([log.date, pet.name, getLogTypeName(log.type), log.value, log.memo || ""]);
  });

  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
  return options.includeBom ? `\ufeff${csv}` : csv;
};

export const summarizeRecentLogs = (
  pet: PetProfile | null,
  options: { limit?: number; type?: LogType } = {}
): CareLog[] => {
  if (!pet) {
    return [];
  }

  const logs = options.type ? pet.logs.filter((log) => log.type === options.type) : pet.logs;
  return sortLogsByDateDesc(logs).slice(0, options.limit ?? 6);
};

export type VisitSummary = {
  days: number;
  totalLogs: number;
  appetiteConcerns: number;
  excretionConcerns: number;
  energyConcerns: number;
  symptomEvents: number;
  vomitEvents: number;
  medicationConcerns: number;
  weightDelta: number | null;
  lines: string[];
};

export const buildVisitSummary = (pet: PetProfile | null, days: 7 | 30 = 7): VisitSummary => {
  if (!pet) {
    return emptySummary(days);
  }

  const logs = logsWithinDays(pet.logs, days);
  const appetiteConcerns = logs.filter((log) => hasAny(log, ["食欲: 少ない", "食欲: 食べない", "少ない", "食べない", "半分"])).length;
  const excretionConcerns = logs.filter((log) => hasAny(log, ["下痢", "便秘", "尿が変", "血尿", "粗相"])).length;
  const energyConcerns = logs.filter((log) => hasAny(log, ["元気: 少し低い", "元気: 心配", "ふらつき", "痛み", "歩行"])).length;
  const symptomEvents = logs.filter((log) => log.type === "symptom").length;
  const vomitEvents = logs.filter((log) => log.type === "symptom" && hasAny(log, ["嘔吐"])).length;
  const medicationConcerns = logs.filter(
    (log) => log.type === "med" && isMedicationConcern(log.medicationStatus, log.value)
  ).length;
  const weightDelta = calculateWeightDelta(logs);

  const lines = [
    `${days}日サマリー`,
    `食欲低下: ${appetiteConcerns}件`,
    `排泄異常: ${excretionConcerns}件`,
    `元気・歩行の心配: ${energyConcerns}件`,
    `異常イベント: ${symptomEvents}件（嘔吐 ${vomitEvents}件）`,
    `薬の未完了/吐いた: ${medicationConcerns}件`,
    `体重変化: ${weightDelta === null ? "記録不足" : `${weightDelta > 0 ? "+" : ""}${weightDelta.toFixed(1)}kg`}`
  ];

  return {
    days,
    totalLogs: logs.length,
    appetiteConcerns,
    excretionConcerns,
    energyConcerns,
    symptomEvents,
    vomitEvents,
    medicationConcerns,
    weightDelta,
    lines
  };
};

export const formatDateTime = (value: string): string => {
  return formatDate(value, {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

export const formatRelativeDateTime = (value: string): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const time = new Intl.DateTimeFormat("ja-JP", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);

  return `${formatRelativeDay(value)} ${time}`;
};

export const formatDay = (value: string): string => {
  return formatDate(value, {
    month: "numeric",
    day: "numeric"
  });
};

export const formatRelativeDay = (value: string): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const today = new Date();
  if (isSameDate(date, today)) {
    return "今日";
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDate(date, yesterday)) {
    return "昨日";
  }

  return formatDay(value);
};

const getLogTypeName = (type: LogType): string => LOG_TYPE_NAMES[type] || type;

const csvCell = (value: string): string => `"${String(value).replaceAll('"', '""')}"`;

const groupLogsByDay = (logs: CareLog[]): Array<{ title: string; logs: CareLog[] }> => {
  const groups: Array<{ key: string; title: string; logs: CareLog[] }> = [];

  sortLogsByDateDesc(logs).forEach((log) => {
    const date = new Date(log.date);
    const key = Number.isNaN(date.getTime())
      ? log.date
      : `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    const existing = groups.find((group) => group.key === key);

    if (existing) {
      existing.logs.push(log);
    } else {
      groups.push({ key, title: formatRelativeDay(log.date), logs: [log] });
    }
  });

  return groups;
};

const formatLogValue = (log: CareLog): string => {
  if (log.type === "daily") {
    return log.value.replaceAll(":", "");
  }

  if (log.type === "symptom") {
    const count = log.memo?.match(/回数:\s*([^\n]+)/)?.[1]?.trim();
    return count ? `${log.value} ${count}回` : log.value;
  }

  return log.value;
};

const sortLogsByDateDesc = (logs: CareLog[]): CareLog[] =>
  [...logs].sort((a, b) => dateTimeValue(b.date) - dateTimeValue(a.date));

const emptySummary = (days: number): VisitSummary => ({
  days,
  totalLogs: 0,
  appetiteConcerns: 0,
  excretionConcerns: 0,
  energyConcerns: 0,
  symptomEvents: 0,
  vomitEvents: 0,
  medicationConcerns: 0,
  weightDelta: null,
  lines: [`${days}日サマリー`, "ペットが未選択です。"]
});

const logsWithinDays = (logs: CareLog[], days: number): CareLog[] => {
  const now = Date.now();
  const cutoff = now - days * 24 * 60 * 60 * 1000;

  return logs.filter((log) => {
    const time = new Date(log.date).getTime();
    return Number.isFinite(time) ? time >= cutoff : true;
  });
};

const hasAny = (log: CareLog, words: string[]): boolean => {
  const text = `${log.value} ${log.memo || ""}`;
  return words.some((word) => text.includes(word));
};

const isMedicationConcern = (status: MedicationStatus | undefined, value: string): boolean => {
  if (status === "later" || status === "skipped" || status === "vomited") {
    return true;
  }

  return /あとで|スキップ|吐いた/.test(value);
};

const calculateWeightDelta = (logs: CareLog[]): number | null => {
  const weights = logs
    .filter((log) => log.type === "weight")
    .map((log) => ({ value: parseWeight(log.value), date: new Date(log.date).getTime() }))
    .filter((entry): entry is { value: number; date: number } => entry.value !== null && Number.isFinite(entry.date))
    .sort((a, b) => b.date - a.date);

  if (weights.length < 2) {
    return null;
  }

  return weights[0]!.value - weights[weights.length - 1]!.value;
};

const parseWeight = (value: string): number | null => {
  const match = value.match(/\d+(?:\.\d+)?/);
  if (!match) {
    return null;
  }

  return Number(match[0]);
};

const dateTimeValue = (value: string): number => {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
};

const formatDate = (value: string, options: Intl.DateTimeFormatOptions): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("ja-JP", options).format(date);
};

const isSameDate = (left: Date, right: Date): boolean =>
  left.getFullYear() === right.getFullYear() &&
  left.getMonth() === right.getMonth() &&
  left.getDate() === right.getDate();
