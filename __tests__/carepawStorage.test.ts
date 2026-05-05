/// <reference types="jest" />

import AsyncStorage from "@react-native-async-storage/async-storage";

import { createDemoCarePawState } from "../src/domain/carepaw";
import { normalizeCarePawState } from "../src/services/carepawLogic";
import {
  CAREPAW_STORAGE_KEY,
  loadCarePawState,
  saveCarePawState
} from "../src/storage/carepawStorage";

jest.mock("@react-native-async-storage/async-storage", () => {
  const mock = require("@react-native-async-storage/async-storage/jest/async-storage-mock");
  return mock.default ?? mock;
});

describe("carepawStorage", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.restoreAllMocks();
  });

  it("saves and restores CarePaw state through AsyncStorage", async () => {
    const state = createDemoCarePawState();
    const customizedState = {
      ...state,
      activePetId: "sora",
      filter: "med" as const,
      activeLogType: "meal" as const
    };

    await expect(saveCarePawState(customizedState)).resolves.toBe(true);
    await expect(loadCarePawState()).resolves.toMatchObject({
      activePetId: "sora",
      filter: "med",
      activeLogType: "meal"
    });

    const raw = await AsyncStorage.getItem(CAREPAW_STORAGE_KEY);
    expect(raw).toEqual(JSON.stringify(customizedState));
  });

  it("returns null instead of throwing when stored JSON is broken", async () => {
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
    await AsyncStorage.setItem(CAREPAW_STORAGE_KEY, "{not-json");

    await expect(loadCarePawState()).resolves.toBeNull();
  });

  it("normalizes invalid stored state fields", async () => {
    await AsyncStorage.setItem(
      CAREPAW_STORAGE_KEY,
      JSON.stringify({
        activePetId: "missing",
        filter: "invalid",
        activeLogType: "invalid",
        pets: [
          {
            id: "hana",
            name: 123,
            species: 456,
            age: "old",
            schedule: [
              { id: "s1", time: "09:00", title: "薬", done: 1 },
              { id: 2, time: "10:00", title: "ignored" }
            ],
            logs: [
              { id: "l1", type: "meal", date: "2026-05-05T09:30", value: "完食" },
              { id: "l2", type: "unknown", date: "2026-05-05T10:00", value: "ignored" }
            ]
          }
        ]
      })
    );

    await expect(loadCarePawState()).resolves.toMatchObject({
      activePetId: "hana",
      filter: "all",
      activeLogType: "symptom",
      pets: [
        {
          id: "hana",
          name: "新しい家族",
          species: "猫",
          age: 0,
          vet: "未設定",
          schedule: [{ id: "s1", done: true }],
          logs: [{ id: "l1", type: "meal", value: "完食" }]
        }
      ]
    });
  });

  it("falls back to demo state for non-object values", () => {
    const normalized = normalizeCarePawState("not-state");

    expect(normalized.activePetId).toBe("momo");
    expect(normalized.pets.map((pet) => pet.id)).toEqual(["momo", "sora"]);
  });
});
