/// <reference types="jest" />

import AsyncStorage from "@react-native-async-storage/async-storage";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";

import { CAREPAW_STORAGE_KEY } from "../src/storage/carepawStorage";

jest.mock("react-native", () => {
  const React = require("react");

  const flatten = (style: unknown): Record<string, unknown> => {
    if (!style) {
      return {};
    }
    if (Array.isArray(style)) {
      return Object.assign({}, ...style.map(flatten));
    }
    return typeof style === "object" ? (style as Record<string, unknown>) : {};
  };

  const host = (name: string) =>
    React.forwardRef(({ children, style, ...props }: Record<string, unknown>, ref: unknown) =>
      React.createElement(name, { ...props, ref, style: flatten(style) }, children)
    );

  const Pressable = React.forwardRef(
    ({ children, style, ...props }: Record<string, unknown>, ref: unknown) => {
      const resolvedStyle =
        typeof style === "function" ? style({ pressed: false, hovered: false, focused: false }) : style;
      return React.createElement("Pressable", { ...props, ref, style: flatten(resolvedStyle) }, children);
    }
  );

  return {
    Image: host("Image"),
    KeyboardAvoidingView: host("KeyboardAvoidingView"),
    Pressable,
    SafeAreaView: host("SafeAreaView"),
    ScrollView: host("RCTScrollView"),
    Text: host("Text"),
    TextInput: host("TextInput"),
    View: host("View"),
    Platform: {
      OS: "ios",
      select: (values: Record<string, unknown>) => values.ios ?? values.default
    },
    StyleSheet: {
      create: (styles: Record<string, unknown>) => styles,
      flatten
    }
  };
});

jest.mock("expo-status-bar", () => ({
  StatusBar: () => null
}));

jest.mock("@react-native-async-storage/async-storage", () => {
  const mock = require("@react-native-async-storage/async-storage/jest/async-storage-mock");
  return mock.default ?? mock;
});

const App = jest.requireActual("../App.tsx").default;

describe("CarePaw app interactions", () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
    const consoleError = console.error;
    jest.spyOn(console, "error").mockImplementation((message?: unknown, ...args: unknown[]) => {
      if (typeof message === "string" && message.includes("react-test-renderer is deprecated")) {
        return;
      }
      consoleError(message, ...args);
    });
  });

  it("loads the 30-second screen, records medication, and adds a daily check to the timeline", async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId("today-screen")).toBeTruthy();
    });

    expect(screen.getByText("薬と小さな変化だけ")).toBeTruthy();

    fireEvent.press(screen.getByTestId("med-action-s2-done"));
    await waitFor(() => {
      expect(screen.getAllByText("飲ませた").length).toBeGreaterThan(0);
    });

    fireEvent.press(screen.getByTestId("daily-appetite-食べない"));
    fireEvent.press(screen.getByTestId("daily-energy-心配"));
    fireEvent.changeText(screen.getByTestId("daily-symptom-input"), "夜鳴き");
    fireEvent.changeText(screen.getByTestId("daily-memo-input"), "落ち着かない");
    fireEvent.press(screen.getByTestId("daily-submit-button"));

    await waitFor(() => {
      expect(screen.getByText("30秒チェックを記録しました")).toBeTruthy();
      expect(screen.getAllByText("直近の記録に追加されました").length).toBeGreaterThan(0);
    });

    fireEvent.press(screen.getByTestId("tab-logs"));

    await waitFor(() => {
      expect(screen.getByTestId("logs-screen")).toBeTruthy();
      expect(screen.getByText("今日")).toBeTruthy();
      expect(screen.getByText("食欲 食べない / 排泄 普通 / 元気 心配")).toBeTruthy();
      expect(screen.getByText("気になる症状: 夜鳴き\n落ち着かない")).toBeTruthy();
    });
  });

  it("falls back to demo data when stored JSON is broken", async () => {
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
    await AsyncStorage.setItem(CAREPAW_STORAGE_KEY, "{broken-json");

    render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId("today-screen")).toBeTruthy();
    });

    expect(screen.getAllByText("もも").length).toBeGreaterThan(0);
    expect(screen.getByText("薬と小さな変化だけ")).toBeTruthy();
  });
});
