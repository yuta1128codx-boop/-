import type {
  CareScheduleKind,
  DailyCheckInput,
  LogFilter,
  LogType,
  MedicationStatus,
  NewLogInput,
  NewPetInput
} from "../domain/carepaw";
import { MEDICATION_STATUS_LABELS, SYMPTOM_OPTIONS } from "../domain/carepaw";

export type ScheduleItem = {
  id: string;
  time: string;
  title: string;
  detail: string;
  done: boolean;
  kind: CareScheduleKind;
  status?: MedicationStatus;
  lastActionAt?: string;
};

export type CarePawLog = {
  id: string;
  type: LogType;
  date: string;
  value: string;
  memo?: string;
  medicationStatus?: MedicationStatus;
};

export type CarePawPet = {
  id: string;
  name: string;
  species: string;
  age: number;
  vet: string;
  chronicConditions: string;
  medications: string;
  emergencyContact: string;
  photo: string;
  note: string;
  schedule: ScheduleItem[];
  schedules?: ScheduleItem[];
  logs: CarePawLog[];
};

export type CarePawUiState = {
  pets?: CarePawPet[];
  activePetId?: string;
  activeLogType?: LogType;
  filter?: LogFilter;
  logFilter?: LogFilter;
};

export type CarePawContextValue = {
  state: CarePawUiState;
  activePet?: CarePawPet | null;
  isHydrated: boolean;
  selectPet: (petId: string) => void;
  setActiveLogType: (type: LogType) => void;
  setLogFilter: (filter: LogFilter) => void;
  addPet: (input: NewPetInput) => void;
  addLog: (input: NewLogInput) => void;
  addDailyCheck: (input: DailyCheckInput) => void;
  recordMedicationStatus: (
    scheduleItemId: string,
    status: MedicationStatus,
    petId?: string
  ) => void;
  toggleScheduleItem: (...ids: string[]) => void;
  resetDemoData: () => void;
  buildReportText: (...args: unknown[]) => string;
};

export type TabKey = "today" | "logs" | "report" | "pets";

export type LogTypeOption = {
  id: LogType;
  label: string;
  valueLabel: string;
  placeholder: string;
};

export type LogFilterOption = {
  id: LogFilter;
  label: string;
};

export const DEFAULT_LOG_TYPE = "symptom" as LogType;
export const DEFAULT_LOG_FILTER = "all" as LogFilter;

export const TAB_ITEMS: ReadonlyArray<{ key: TabKey; label: string; icon: string }> = [
  { key: "today", label: "30秒", icon: "＋" },
  { key: "logs", label: "記録", icon: "≡" },
  { key: "report", label: "通院", icon: "□" },
  { key: "pets", label: "ペット", icon: "○" }
];

export const LOG_TYPES: ReadonlyArray<LogTypeOption> = [
  {
    id: "daily" as LogType,
    label: "30秒チェック",
    valueLabel: "状態",
    placeholder: "例: 食欲 普通 / 排泄 普通 / 元気 普通"
  },
  {
    id: "symptom" as LogType,
    label: "異常",
    valueLabel: "症状",
    placeholder: "例: 咳、嘔吐、ふらつき"
  },
  {
    id: "med" as LogType,
    label: "薬",
    valueLabel: "薬",
    placeholder: "例: ラプロス 半錠"
  },
  {
    id: "energy" as LogType,
    label: "元気",
    valueLabel: "元気",
    placeholder: "例: 普通、少し低い、心配"
  },
  {
    id: "meal" as LogType,
    label: "食事",
    valueLabel: "食欲",
    placeholder: "例: 完食、半分、食べない"
  },
  {
    id: "stool" as LogType,
    label: "排泄",
    valueLabel: "状態",
    placeholder: "例: 普通、軟便、尿少なめ"
  },
  {
    id: "weight" as LogType,
    label: "体重",
    valueLabel: "体重",
    placeholder: "例: 4.1kg"
  },
  {
    id: "visit" as LogType,
    label: "通院",
    valueLabel: "内容",
    placeholder: "例: 血液検査、ワクチン"
  }
];

export const DEFAULT_LOG_TYPE_OPTION: LogTypeOption = {
  id: DEFAULT_LOG_TYPE,
  label: "症状",
  valueLabel: "症状",
  placeholder: "例: 咳、嘔吐、ふらつき"
};

export const LOG_FILTERS: ReadonlyArray<LogFilterOption> = [
  { id: DEFAULT_LOG_FILTER, label: "すべて" },
  { id: "daily" as LogFilter, label: "30秒" },
  { id: "symptom" as LogFilter, label: "異常" },
  { id: "med" as LogFilter, label: "薬" },
  { id: "weight" as LogFilter, label: "体重" },
  { id: "visit" as LogFilter, label: "通院" }
];

export const LOG_TYPE_LABELS: Record<string, string> = {
  daily: "30秒チェック",
  symptom: "異常",
  med: "薬",
  meal: "食欲",
  stool: "排泄",
  energy: "元気",
  weight: "体重",
  visit: "通院"
};

export const LOG_TYPE_COLORS: Record<LogType, { backgroundColor: string; color: string }> = {
  daily: { backgroundColor: "#DCEFE6", color: "#1F8063" },
  symptom: { backgroundColor: "#FDE8E1", color: "#B95042" },
  med: { backgroundColor: "#DCE8F8", color: "#426DA8" },
  meal: { backgroundColor: "#FFF4D8", color: "#7D5C15" },
  stool: { backgroundColor: "#EFE7FF", color: "#6540A3" },
  energy: { backgroundColor: "#E9F0DD", color: "#536F2D" },
  weight: { backgroundColor: "#F1E9DF", color: "#76543B" },
  visit: { backgroundColor: "#E7ECF3", color: "#42566F" }
};

export const SPECIES_OPTIONS = ["犬", "猫", "うさぎ", "その他"] as const;

export const DAILY_CHECK_GROUPS = [
  { key: "appetite", label: "食欲", options: ["普通", "少ない", "食べない"] },
  { key: "excretion", label: "排泄", options: ["普通", "下痢・便秘", "尿が変", "粗相"] },
  { key: "energy", label: "元気", options: ["普通", "少し低い", "心配"] }
] as const;

export const MEDICATION_ACTIONS = [
  { id: "done", label: MEDICATION_STATUS_LABELS.done },
  { id: "later", label: MEDICATION_STATUS_LABELS.later },
  { id: "skipped", label: MEDICATION_STATUS_LABELS.skipped },
  { id: "vomited", label: MEDICATION_STATUS_LABELS.vomited }
] as const;

export const QUICK_SYMPTOMS = SYMPTOM_OPTIONS;

export function getPets(state: CarePawUiState): CarePawPet[] {
  return state.pets ?? [];
}

export function getSchedule(pet?: CarePawPet | null): ScheduleItem[] {
  return pet?.schedule ?? pet?.schedules ?? [];
}

export function getMedicationSchedule(pet?: CarePawPet | null): ScheduleItem[] {
  return getSchedule(pet).filter((item) => item.kind === "medication" || /薬|ラプロス|錠|服薬|補液/.test(`${item.title}${item.detail || ""}`));
}

export function getLogs(pet?: CarePawPet | null): CarePawLog[] {
  return pet?.logs ?? [];
}

export function getActiveLogType(state: CarePawUiState): LogType {
  return state.activeLogType ?? DEFAULT_LOG_TYPE;
}

export function getActiveFilter(state: CarePawUiState): LogFilter {
  return state.logFilter ?? state.filter ?? DEFAULT_LOG_FILTER;
}

export function getLogTypeLabel(type: string): string {
  return LOG_TYPE_LABELS[type] ?? type;
}

export function findLogTypeOption(type: LogType): LogTypeOption {
  return LOG_TYPES.find((option) => option.id === type) ?? DEFAULT_LOG_TYPE_OPTION;
}

export function getSortedLogs(logs: CarePawLog[]): CarePawLog[] {
  return [...logs].sort((a, b) => dateTimeValue(b.date) - dateTimeValue(a.date));
}

export function getFilteredLogs(logs: CarePawLog[], filter: LogFilter): CarePawLog[] {
  return getSortedLogs(logs).filter((log) => filter === DEFAULT_LOG_FILTER || log.type === filter);
}

export function findLatestLog(pet: CarePawPet | null | undefined, type: string): CarePawLog | undefined {
  return getSortedLogs(getLogs(pet)).find((log) => log.type === type);
}

export function formatDate(value: string | Date): string {
  const date = toDate(value);
  if (!date) return String(value || "未設定");
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric"
  }).format(date);
}

export function formatDateTime(value: string | Date): string {
  const date = toDate(value);
  if (!date) return String(value || "未設定");
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

export function formatRelativeDay(value: string | Date): string {
  const date = toDate(value);
  if (!date) return String(value || "未設定");

  if (isSameDate(date, new Date())) {
    return "今日";
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDate(date, yesterday)) {
    return "昨日";
  }

  return formatDate(date);
}

export function formatRelativeDateTime(value: string | Date): string {
  const date = toDate(value);
  if (!date) return String(value || "未設定");

  const time = new Intl.DateTimeFormat("ja-JP", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);

  return `${formatRelativeDay(date)} ${time}`;
}

export function isToday(value: string | Date): boolean {
  const date = toDate(value);
  return date ? isSameDate(date, new Date()) : false;
}

export function formatToday(): string {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "short"
  }).format(new Date());
}

export function toLocalInputValue(date = new Date()): string {
  const pad = (number: number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function buildFallbackReport(pet?: CarePawPet | null): string {
  if (!pet) {
    return "CarePaw 通院メモ\nペットが未選択です。";
  }

  const lines = [
    "CarePaw 通院メモ",
    `名前: ${pet.name}（${pet.species}・${pet.age}歳）`,
    `持病: ${pet.chronicConditions || "未設定"}`,
    `薬: ${pet.medications || "未設定"}`,
    `かかりつけ: ${pet.vet || "未設定"}`,
    `緊急連絡先: ${pet.emergencyContact || "未設定"}`,
    "",
    "直近の記録:"
  ];

  const logs = getSortedLogs(getLogs(pet)).slice(0, 10);
  if (!logs.length) {
    lines.push("まだ記録はありません。");
  } else {
    groupLogsByRelativeDay(logs).forEach((group) => {
      lines.push(group.title);
      group.logs.forEach((log) => {
      const memo = log.memo ? ` ${log.memo}` : "";
        lines.push(`- ${formatRelativeDateTime(log.date)} ${getLogTypeLabel(String(log.type))} ${formatLogValue(log)}${memo}`);
      });
    });
  }

  return lines.join("\n");
}

export type LogDayGroup = {
  key: string;
  title: string;
  logs: CarePawLog[];
};

export function groupLogsByRelativeDay(logs: CarePawLog[]): LogDayGroup[] {
  const groups: LogDayGroup[] = [];

  getSortedLogs(logs).forEach((log) => {
    const date = toDate(log.date);
    const key = date
      ? `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
      : log.date;
    const title = formatRelativeDay(log.date);
    const existing = groups.find((group) => group.key === key);

    if (existing) {
      existing.logs.push(log);
    } else {
      groups.push({ key, title, logs: [log] });
    }
  });

  return groups;
}

export function formatLogValue(log: CarePawLog): string {
  if (log.type === "daily") {
    return log.value.replaceAll(":", "");
  }

  if (log.type === "symptom") {
    const count = log.memo?.match(/回数:\s*([^\n]+)/)?.[1]?.trim();
    return count ? `${log.value} ${count}回` : log.value;
  }

  if (log.type === "meal") {
    return `食欲 ${log.value}`;
  }

  return log.value;
}

export function resolveReportText(
  buildReportText: CarePawContextValue["buildReportText"],
  pet?: CarePawPet | null
): string {
  try {
    const report = buildReportText();
    if (typeof report === "string" && report.trim().length > 0) {
      return report;
    }
  } catch {
    // Fall back to the UI formatter below when the domain implementation is not ready yet.
  }

  try {
    const report = buildReportText(pet);
    if (typeof report === "string" && report.trim().length > 0) {
      return report;
    }
  } catch {
    // Fall back to the UI formatter below when the domain implementation expects different args.
  }

  return buildFallbackReport(pet);
}

function dateTimeValue(value: string): number {
  const date = new Date(value);
  const time = date.getTime();
  return Number.isFinite(time) ? time : 0;
}

function toDate(value: string | Date): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(date.getTime()) ? date : null;
}

function isSameDate(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
}
