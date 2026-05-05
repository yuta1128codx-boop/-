export type LogType = "daily" | "symptom" | "med" | "meal" | "stool" | "energy" | "weight" | "visit";

export type LogFilter = "all" | LogType;

export type PetSpecies = "犬" | "猫" | string;

export type MedicationStatus = "done" | "later" | "skipped" | "vomited";

export type CareScheduleKind = "medication" | "visit" | "weight" | "care";

export type DailyCheckInput = {
  petId?: string;
  date?: string;
  appetite: "普通" | "少ない" | "食べない";
  excretion: "普通" | "下痢・便秘" | "尿が変" | "粗相";
  energy: "普通" | "少し低い" | "心配";
  symptom?: string;
  memo?: string;
};

export type NewPetInput = {
  name: string;
  species: PetSpecies;
  age: number;
  vet?: string;
  chronicConditions?: string;
  medications?: string;
  emergencyContact?: string;
  photo?: string;
  note?: string;
  schedule?: ScheduleItem[];
  logs?: CareLog[];
};

export type NewLogInput = {
  petId?: string;
  type?: LogType;
  date?: string;
  value: string;
  memo?: string;
  medicationStatus?: MedicationStatus;
};

export type PetProfile = {
  id: string;
  name: string;
  species: PetSpecies;
  age: number;
  vet: string;
  chronicConditions: string;
  medications: string;
  emergencyContact: string;
  photo: string;
  note: string;
  schedule: ScheduleItem[];
  logs: CareLog[];
};

export type CareLog = {
  id: string;
  type: LogType;
  date: string;
  value: string;
  memo?: string;
  medicationStatus?: MedicationStatus;
};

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

export type CarePawState = {
  activePetId: string | null;
  filter: LogFilter;
  activeLogType: LogType;
  pets: PetProfile[];
};

export const DEFAULT_LOG_TYPE: LogType = "symptom";
export const DEFAULT_LOG_FILTER: LogFilter = "all";

export const LOG_TYPES: ReadonlyArray<{
  id: LogType;
  label: string;
  valueLabel: string;
  placeholder: string;
}> = [
  { id: "daily", label: "30秒チェック", valueLabel: "状態", placeholder: "例: 食欲 普通 / 排泄 普通 / 元気 普通" },
  { id: "symptom", label: "異常", valueLabel: "症状", placeholder: "例: 咳、嘔吐、ふらつき" },
  { id: "med", label: "薬", valueLabel: "薬", placeholder: "例: ラプロス 飲ませた" },
  { id: "meal", label: "食欲", valueLabel: "食欲", placeholder: "例: 普通、少ない、食べない" },
  { id: "stool", label: "排泄", valueLabel: "状態", placeholder: "例: 普通、下痢、尿が変" },
  { id: "energy", label: "元気", valueLabel: "元気", placeholder: "例: 普通、少し低い、心配" },
  { id: "weight", label: "体重", valueLabel: "体重", placeholder: "例: 4.1kg" },
  { id: "visit", label: "通院", valueLabel: "内容", placeholder: "例: 処方変更、検査結果" }
];

export const LOG_TYPE_NAMES: Record<LogType, string> = {
  daily: "30秒チェック",
  symptom: "異常",
  med: "薬",
  meal: "食欲",
  stool: "排泄",
  energy: "元気",
  weight: "体重",
  visit: "通院"
};

export const MEDICATION_STATUS_LABELS: Record<MedicationStatus, string> = {
  done: "飲ませた",
  later: "あとで",
  skipped: "スキップ",
  vomited: "吐いた"
};

export const DAILY_CHECK_OPTIONS = {
  appetite: ["普通", "少ない", "食べない"],
  excretion: ["普通", "下痢・便秘", "尿が変", "粗相"],
  energy: ["普通", "少し低い", "心配"]
} as const;

export const SYMPTOM_OPTIONS = ["嘔吐", "下痢", "咳", "ふらつき", "発作", "血尿", "粗相", "食べない"] as const;

export const DEFAULT_DOG_PHOTO =
  "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80";

export const DEFAULT_CAT_PHOTO =
  "https://images.unsplash.com/photo-1518791841217-8f162f1e1131?auto=format&fit=crop&w=900&q=80";

export const createDemoCarePawState = (): CarePawState => ({
  activePetId: "momo",
  filter: DEFAULT_LOG_FILTER,
  activeLogType: DEFAULT_LOG_TYPE,
  pets: [
    {
      id: "momo",
      name: "もも",
      species: "猫",
      age: 16,
      vet: "みどり動物病院",
      chronicConditions: "慢性腎臓病",
      medications: "ラプロス 半錠 朝 / 皮下補液 夜",
      emergencyContact: "みどり動物病院 03-0000-0000",
      photo:
        "https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=900&q=80",
      note: "食欲、水分、排泄、元気の小さな変化を30秒で残します。",
      schedule: [
        { id: "s1", time: "08:00", title: "ラプロス", detail: "半錠", done: true, kind: "medication", status: "done" },
        { id: "s2", time: "19:30", title: "皮下補液", detail: "120ml", done: false, kind: "medication" },
        { id: "s3", time: "週末", title: "週1体重", detail: "毎日ではなく週1で確認", done: false, kind: "weight" }
      ],
      logs: [
        {
          id: "l0",
          type: "daily",
          date: "2026-05-05T20:10",
          value: "食欲: 少ない / 排泄: 普通 / 元気: 少し低い",
          memo: "夜は寝ている時間が長い。"
        },
        {
          id: "l1",
          type: "weight",
          date: "2026-05-05T07:45",
          value: "4.1kg",
          memo: "先週より0.1kg減。"
        },
        {
          id: "l2",
          type: "meal",
          date: "2026-05-05T08:20",
          value: "少ない",
          memo: "ウェットは食べた。ドライは少し残した。"
        },
        {
          id: "l3",
          type: "symptom",
          date: "2026-05-04T22:10",
          value: "嘔吐",
          memo: "透明な液を少量。以後は落ち着いている。"
        },
        {
          id: "l4",
          type: "visit",
          date: "2026-05-02T10:30",
          value: "定期検査",
          memo: "BUN高め。次回は2週間後。食欲低下が続く場合は電話。"
        },
        {
          id: "l5",
          type: "med",
          date: "2026-05-05T08:00",
          value: "ラプロス",
          memo: "朝分完了。",
          medicationStatus: "done"
        }
      ]
    },
    {
      id: "sora",
      name: "そら",
      species: "犬",
      age: 13,
      vet: "ひなたペットクリニック",
      chronicConditions: "心臓病",
      medications: "心臓薬 1錠 朝",
      emergencyContact: "ひなたペットクリニック 03-1111-1111",
      photo:
        "https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&w=900&q=80",
      note: "咳、歩き方、元気、薬の抜け漏れを中心に見ています。",
      schedule: [
        { id: "s4", time: "07:30", title: "心臓薬", detail: "1錠", done: true, kind: "medication", status: "done" },
        { id: "s5", time: "18:00", title: "短い散歩", detail: "15分まで", done: false, kind: "care" },
        { id: "s6", time: "週末", title: "週1体重", detail: "毎日ではなく週1で確認", done: false, kind: "weight" }
      ],
      logs: [
        {
          id: "l6",
          type: "symptom",
          date: "2026-05-05T06:50",
          value: "咳",
          memo: "起床後に2回。食欲はあり。"
        },
        {
          id: "l7",
          type: "weight",
          date: "2026-05-04T19:00",
          value: "7.8kg",
          memo: "変化なし。"
        }
      ]
    }
  ]
});
