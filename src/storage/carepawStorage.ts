import AsyncStorage from "@react-native-async-storage/async-storage";

import { CarePawState } from "../domain/carepaw";
import { normalizeCarePawState } from "../services/carepawLogic";

export const CAREPAW_STORAGE_KEY = "carepaw-state-v1";

export const loadCarePawState = async (): Promise<CarePawState | null> => {
  try {
    const raw = await AsyncStorage.getItem(CAREPAW_STORAGE_KEY);

    if (!raw) {
      return null;
    }

    return normalizeCarePawState(JSON.parse(raw));
  } catch (error) {
    warnStorageFailure("load", error);
    return null;
  }
};

export const saveCarePawState = async (state: CarePawState): Promise<boolean> => {
  try {
    await AsyncStorage.setItem(CAREPAW_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    warnStorageFailure("save", error);
    return false;
  }
};

export const clearCarePawState = async (): Promise<boolean> => {
  try {
    await AsyncStorage.removeItem(CAREPAW_STORAGE_KEY);
    return true;
  } catch (error) {
    warnStorageFailure("clear", error);
    return false;
  }
};

const warnStorageFailure = (operation: string, error: unknown): void => {
  console.warn(`[CarePaw] Failed to ${operation} local state`, error);
};
