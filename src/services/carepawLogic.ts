import {
  CareLog,
  CarePawState,
  DEFAULT_CAT_PHOTO,
  DEFAULT_DOG_PHOTO,
  DEFAULT_LOG_FILTER,
  DEFAULT_LOG_TYPE,
  LOG_TYPES,
  MEDICATION_STATUS_LABELS,
  DailyCheckInput,
  LogFilter,
  LogType,
  MedicationStatus,
  NewPetInput,
  PetProfile,
  ScheduleItem,
  createDemoCarePawState
} from "../domain/carepaw";

const LOG_TYPE_IDS = new Set<string>(LOG_TYPES.map((type) => type.id));
const MEDICATION_STATUS_IDS = new Set<string>(Object.keys(MEDICATION_STATUS_LABELS));

export const isLogType = (value: unknown): value is LogType =>
  typeof value === "string" && LOG_TYPE_IDS.has(value);

export const isLogFilter = (value: unknown): value is LogFilter =>
  value === "all" || isLogType(value);

export const isMedicationStatus = (value: unknown): value is MedicationStatus =>
  typeof value === "string" && MEDICATION_STATUS_IDS.has(value);

export const getActivePet = (state: CarePawState): PetProfile | null => {
  return state.pets.find((pet) => pet.id === state.activePetId) ?? state.pets[0] ?? null;
};

export const resolvePetId = (state: CarePawState, requestedPetId?: string | null): string | null => {
  const requested = requestedPetId
    ? state.pets.find((pet) => pet.id === requestedPetId)?.id ?? null
    : null;

  return requested ?? getActivePet(state)?.id ?? null;
};

export const normalizeCarePawState = (value: unknown): CarePawState => {
  const fallback = createDemoCarePawState();

  if (!isRecord(value)) {
    return fallback;
  }

  const pets = Array.isArray(value.pets)
    ? value.pets.map(normalizePetProfile).filter((pet): pet is PetProfile => pet !== null)
    : fallback.pets;

  const firstPetId = pets[0]?.id ?? null;
  const activePetId =
    typeof value.activePetId === "string" && pets.some((pet) => pet.id === value.activePetId)
      ? value.activePetId
      : firstPetId;

  return {
    activePetId,
    filter: isLogFilter(value.filter) ? value.filter : DEFAULT_LOG_FILTER,
    activeLogType: isLogType(value.activeLogType) ? value.activeLogType : DEFAULT_LOG_TYPE,
    pets
  };
};

export const selectPetInState = (state: CarePawState, petId: string): CarePawState =>
  normalizeCarePawState({ ...state, activePetId: petId });

export const setActiveLogTypeInState = (state: CarePawState, logType: LogType): CarePawState => ({
  ...state,
  activeLogType: isLogType(logType) ? logType : DEFAULT_LOG_TYPE
});

export const setLogFilterInState = (state: CarePawState, filter: LogFilter): CarePawState => ({
  ...state,
  filter: isLogFilter(filter) ? filter : DEFAULT_LOG_FILTER
});

export const createPetProfile = (input: NewPetInput, id: string): PetProfile => {
  const species = String(input.species || "").trim() || "猫";

  return {
    id,
    name: input.name.trim() || "新しい家族",
    species,
    age: Number.isFinite(input.age) ? Math.max(0, Math.floor(input.age)) : 0,
    vet: input.vet?.trim() || "未設定",
    chronicConditions: input.chronicConditions?.trim() || "未設定",
    medications: input.medications?.trim() || "未設定",
    emergencyContact: input.emergencyContact?.trim() || "未設定",
    photo: input.photo?.trim() || (species === "犬" ? DEFAULT_DOG_PHOTO : DEFAULT_CAT_PHOTO),
    note: input.note?.trim() || "体調の変化を家族で確認しています。",
    schedule: input.schedule?.map(copyScheduleItem) ?? [],
    logs: input.logs?.map(copyCareLog) ?? []
  };
};

export const addPetToState = (state: CarePawState, pet: PetProfile): CarePawState => ({
  ...state,
  activePetId: pet.id,
  pets: [...state.pets, pet]
});

export const addLogToState = (
  state: CarePawState,
  petId: string,
  log: CareLog
): CarePawState => {
  return {
    ...state,
    pets: state.pets.map((pet) => {
      if (pet.id !== petId) {
        return pet;
      }

      return {
        ...pet,
        schedule: log.type === "med" ? markMatchingMedicationDone(pet.schedule, log.value) : pet.schedule,
        logs: [log, ...pet.logs]
      };
    })
  };
};

export const findScheduleItem = (
  state: CarePawState,
  petId: string,
  scheduleItemId: string
): ScheduleItem | null => {
  const pet = state.pets.find((entry) => entry.id === petId);
  return pet?.schedule.find((item) => item.id === scheduleItemId) ?? null;
};

export const toggleScheduleItemInState = (
  state: CarePawState,
  petId: string,
  scheduleItemId: string,
  completedLog?: CareLog
): CarePawState => {
  return {
    ...state,
    pets: state.pets.map((pet) => {
      if (pet.id !== petId) {
        return pet;
      }

      let didComplete = false;
      const schedule = pet.schedule.map((item) => {
        if (item.id !== scheduleItemId) {
          return item;
        }

        didComplete = !item.done;
        return { ...item, done: !item.done };
      });

      return {
        ...pet,
        schedule,
        logs: didComplete && completedLog ? [completedLog, ...pet.logs] : pet.logs
      };
    })
  };
};

export const recordMedicationStatusInState = (
  state: CarePawState,
  petId: string,
  scheduleItemId: string,
  status: MedicationStatus,
  log: CareLog
): CarePawState => {
  return {
    ...state,
    pets: state.pets.map((pet) => {
      if (pet.id !== petId) {
        return pet;
      }

      return {
        ...pet,
        schedule: pet.schedule.map((item) =>
          item.id === scheduleItemId
            ? {
                ...item,
                done: status === "done",
                status,
                lastActionAt: log.date
              }
            : item
        ),
        logs: [log, ...pet.logs]
      };
    })
  };
};

export const createCareLog = (
  input: {
    type: LogType;
    date: string;
    value: string;
    memo?: string;
    medicationStatus?: MedicationStatus;
  },
  id: string
): CareLog => {
  const memo = input.memo?.trim();

  return {
    id,
    type: input.type,
    date: input.date,
    value: input.value.trim(),
    ...(memo ? { memo } : {}),
    ...(input.medicationStatus ? { medicationStatus: input.medicationStatus } : {})
  };
};

export const createDailyCheckLog = (input: DailyCheckInput, id: string): CareLog => {
  const symptom = input.symptom?.trim();
  const memo = [symptom ? `気になる症状: ${symptom}` : "", input.memo?.trim() || ""]
    .filter(Boolean)
    .join("\n");

  return createCareLog(
    {
      type: "daily",
      date: input.date ?? toLocalInputValue(new Date()),
      value: `食欲: ${input.appetite} / 排泄: ${input.excretion} / 元気: ${input.energy}`,
      memo
    },
    id
  );
};

export const toLocalInputValue = (date: Date): string => {
  const pad = (number: number) => String(number).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

const markMatchingMedicationDone = (
  schedule: ReadonlyArray<ScheduleItem>,
  value: string
): ScheduleItem[] => {
  const normalizedValue = normalizeMatchText(value);
  let didMark = false;

  return schedule.map((item) => {
    if (didMark || item.done) {
      return item;
    }

    const title = normalizeMatchText(item.title);
    const isMatch = title.length > 0 && normalizedValue.includes(title);

    if (!isMatch) {
      return item;
    }

    didMark = true;
    return { ...item, done: true, status: "done" };
  });
};

const normalizePetProfile = (value: unknown): PetProfile | null => {
  if (!isRecord(value) || typeof value.id !== "string") {
    return null;
  }

  return {
    id: value.id,
    name: typeof value.name === "string" ? value.name : "新しい家族",
    species: typeof value.species === "string" ? value.species : "猫",
    age: typeof value.age === "number" && Number.isFinite(value.age) ? value.age : 0,
    vet: typeof value.vet === "string" ? value.vet : "未設定",
    chronicConditions: typeof value.chronicConditions === "string" ? value.chronicConditions : "未設定",
    medications: typeof value.medications === "string" ? value.medications : "未設定",
    emergencyContact: typeof value.emergencyContact === "string" ? value.emergencyContact : "未設定",
    photo:
      typeof value.photo === "string" && value.photo.length > 0
        ? value.photo
        : value.species === "犬"
          ? DEFAULT_DOG_PHOTO
          : DEFAULT_CAT_PHOTO,
    note: typeof value.note === "string" ? value.note : "体調の変化を家族で確認しています。",
    schedule: Array.isArray(value.schedule)
      ? value.schedule.map(normalizeScheduleItem).filter((item): item is ScheduleItem => item !== null)
      : [],
    logs: Array.isArray(value.logs)
      ? value.logs.map(normalizeCareLog).filter((log): log is CareLog => log !== null)
      : []
  };
};

const normalizeCareLog = (value: unknown): CareLog | null => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !isLogType(value.type) ||
    typeof value.date !== "string" ||
    typeof value.value !== "string"
  ) {
    return null;
  }

  return {
    id: value.id,
    type: value.type,
    date: value.date,
    value: value.value,
    ...(typeof value.memo === "string" ? { memo: value.memo } : {}),
    ...(isMedicationStatus(value.medicationStatus) ? { medicationStatus: value.medicationStatus } : {})
  };
};

const normalizeScheduleItem = (value: unknown): ScheduleItem | null => {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.time !== "string" ||
    typeof value.title !== "string"
  ) {
    return null;
  }

  return {
    id: value.id,
    time: value.time,
    title: value.title,
    detail: typeof value.detail === "string" ? value.detail : "",
    done: Boolean(value.done),
    kind: isScheduleKind(value.kind) ? value.kind : inferScheduleKind(value.title, value.detail),
    ...(isMedicationStatus(value.status) ? { status: value.status } : {}),
    ...(typeof value.lastActionAt === "string" ? { lastActionAt: value.lastActionAt } : {})
  };
};

const copyCareLog = (log: CareLog): CareLog => ({ ...log });

const copyScheduleItem = (item: ScheduleItem): ScheduleItem => ({ ...item });

const normalizeMatchText = (value: string): string => value.toLocaleLowerCase().replace(/\s+/g, "");

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isScheduleKind = (value: unknown): value is ScheduleItem["kind"] =>
  value === "medication" || value === "visit" || value === "weight" || value === "care";

const inferScheduleKind = (title: unknown, detail: unknown): ScheduleItem["kind"] => {
  const text = `${typeof title === "string" ? title : ""}${typeof detail === "string" ? detail : ""}`;

  if (/薬|ラプロス|錠|服薬|補液/.test(text)) {
    return "medication";
  }

  if (/体重/.test(text)) {
    return "weight";
  }

  if (/通院|病院|診察/.test(text)) {
    return "visit";
  }

  return "care";
};
