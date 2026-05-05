import React, {
  PropsWithChildren,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import {
  CareLog,
  CarePawState,
  DailyCheckInput,
  LogFilter,
  LogType,
  MEDICATION_STATUS_LABELS,
  MedicationStatus,
  NewLogInput,
  NewPetInput,
  PetProfile,
  createDemoCarePawState
} from "../domain/carepaw";
import {
  addLogToState,
  addPetToState,
  createCareLog,
  createDailyCheckLog,
  createPetProfile,
  findScheduleItem,
  getActivePet,
  normalizeCarePawState,
  resolvePetId,
  selectPetInState,
  setActiveLogTypeInState,
  setLogFilterInState,
  recordMedicationStatusInState,
  toLocalInputValue,
  toggleScheduleItemInState
} from "../services/carepawLogic";
import { buildReportText as buildPetReportText } from "../services/carepawReports";
import { loadCarePawState, saveCarePawState } from "../storage/carepawStorage";

export type CarePawContextValue = {
  state: CarePawState;
  activePet: PetProfile | null;
  isHydrated: boolean;
  selectPet: (petId: string) => void;
  setActiveLogType: (logType: LogType) => void;
  setLogFilter: (filter: LogFilter) => void;
  addPet: (input: NewPetInput) => PetProfile;
  addLog: (input: NewLogInput) => CareLog | null;
  addDailyCheck: (input: DailyCheckInput) => CareLog | null;
  recordMedicationStatus: (
    scheduleItemId: string,
    status: MedicationStatus,
    petId?: string
  ) => CareLog | null;
  toggleScheduleItem: (scheduleItemId: string, petId?: string) => CareLog | null;
  resetDemoData: () => void;
  buildReportText: (pet?: PetProfile | null) => string;
};

const CarePawContext = createContext<CarePawContextValue | null>(null);

export const CarePawProvider = ({ children }: PropsWithChildren): React.ReactElement => {
  const [state, setState] = useState<CarePawState>(() =>
    normalizeCarePawState(createDemoCarePawState())
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const hydrate = async (): Promise<void> => {
      const storedState = await loadCarePawState();

      if (!isMounted) {
        return;
      }

      setState(storedState ?? normalizeCarePawState(createDemoCarePawState()));
      setIsHydrated(true);
    };

    void hydrate();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    void saveCarePawState(state);
  }, [isHydrated, state]);

  const activePet = useMemo(() => getActivePet(state), [state]);

  const selectPet = useCallback((petId: string) => {
    setState((currentState) => selectPetInState(currentState, petId));
  }, []);

  const setActiveLogType = useCallback((logType: LogType) => {
    setState((currentState) => setActiveLogTypeInState(currentState, logType));
  }, []);

  const setLogFilter = useCallback((filter: LogFilter) => {
    setState((currentState) => setLogFilterInState(currentState, filter));
  }, []);

  const addPet = useCallback((input: NewPetInput): PetProfile => {
    const pet = createPetProfile(input, createId("pet"));

    setState((currentState) => addPetToState(currentState, pet));
    return pet;
  }, []);

  const addLog = useCallback(
    (input: NewLogInput): CareLog | null => {
      const petId = resolvePetId(state, input.petId);

      if (!petId) {
        return null;
      }

      const log = createCareLog(
        {
          type: input.type ?? state.activeLogType,
          date: input.date ?? toLocalInputValue(new Date()),
          value: input.value,
          memo: input.memo,
          medicationStatus: input.medicationStatus
        },
        createId("log")
      );

      setState((currentState) => {
        const targetPetId = resolvePetId(currentState, input.petId) ?? petId;
        return addLogToState(currentState, targetPetId, log);
      });

      return log;
    },
    [state]
  );

  const addDailyCheck = useCallback(
    (input: DailyCheckInput): CareLog | null => {
      const petId = resolvePetId(state, input.petId);

      if (!petId) {
        return null;
      }

      const log = createDailyCheckLog(input, createId("daily"));

      setState((currentState) => {
        const targetPetId = resolvePetId(currentState, input.petId) ?? petId;
        return addLogToState(currentState, targetPetId, log);
      });

      return log;
    },
    [state]
  );

  const recordMedicationStatus = useCallback(
    (scheduleItemId: string, status: MedicationStatus, requestedPetId?: string): CareLog | null => {
      const petId = resolvePetId(state, requestedPetId);

      if (!petId) {
        return null;
      }

      const item = findScheduleItem(state, petId, scheduleItemId);

      if (!item) {
        return null;
      }

      const label = MEDICATION_STATUS_LABELS[status];
      const log = createCareLog(
        {
          type: "med",
          date: toLocalInputValue(new Date()),
          value: `${item.title} ${label}`,
          memo: item.detail,
          medicationStatus: status
        },
        createId("log")
      );

      setState((currentState) =>
        recordMedicationStatusInState(currentState, petId, scheduleItemId, status, log)
      );

      return log;
    },
    [state]
  );

  const toggleScheduleItem = useCallback(
    (scheduleItemId: string, requestedPetId?: string): CareLog | null => {
      const petId = resolvePetId(state, requestedPetId);

      if (!petId) {
        return null;
      }

      const item = findScheduleItem(state, petId, scheduleItemId);

      if (!item) {
        return null;
      }

      const completedLog = item.done
        ? undefined
        : createCareLog(
            {
              type: "med",
              date: toLocalInputValue(new Date()),
              value: item.title,
              memo: item.detail
            },
            createId("log")
          );

      setState((currentState) =>
        toggleScheduleItemInState(currentState, petId, scheduleItemId, completedLog)
      );

      return completedLog ?? null;
    },
    [state]
  );

  const resetDemoData = useCallback(() => {
    setState(normalizeCarePawState(createDemoCarePawState()));
  }, []);

  const buildReportText = useCallback(
    (pet?: PetProfile | null): string => buildPetReportText(pet === undefined ? activePet : pet),
    [activePet]
  );

  const value = useMemo<CarePawContextValue>(
    () => ({
      state,
      activePet,
      isHydrated,
      selectPet,
      setActiveLogType,
      setLogFilter,
      addPet,
      addLog,
      addDailyCheck,
      recordMedicationStatus,
      toggleScheduleItem,
      resetDemoData,
      buildReportText
    }),
    [
      state,
      activePet,
      isHydrated,
      selectPet,
      setActiveLogType,
      setLogFilter,
      addPet,
      addLog,
      addDailyCheck,
      recordMedicationStatus,
      toggleScheduleItem,
      resetDemoData,
      buildReportText
    ]
  );

  return <CarePawContext.Provider value={value}>{children}</CarePawContext.Provider>;
};

export const useCarePaw = (): CarePawContextValue => {
  const context = useContext(CarePawContext);

  if (!context) {
    throw new Error("useCarePaw must be used within CarePawProvider");
  }

  return context;
};

const createId = (prefix: string): string =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
