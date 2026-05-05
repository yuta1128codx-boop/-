import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, SafeAreaView, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";

import { CarePawProvider, useCarePaw } from "./src/state/CarePawContext";
import { TAB_ITEMS } from "./src/ui/carepawUi";
import type { CarePawContextValue, TabKey } from "./src/ui/carepawUi";
import { LoadingScreen, LogsScreen, PetsScreen, ReportScreen, TodayScreen } from "./src/ui/screens";
import { styles } from "./src/ui/styles";

export default function App() {
  return (
    <CarePawProvider>
      <CarePawShell />
    </CarePawProvider>
  );
}

function CarePawShell() {
  const carepaw = useCarePaw() as CarePawContextValue;
  const [activeTab, setActiveTab] = useState<TabKey>("today");

  if (!carepaw.isHydrated) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <LoadingScreen />
      </SafeAreaView>
    );
  }

  const navigateToPets = () => setActiveTab("pets");

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboardAvoid}
      >
        <View style={styles.shell}>
          <AppHeader />
          <DemoNotice />
          <View style={styles.screenArea}>{renderScreen(activeTab, carepaw, navigateToPets)}</View>
          <TabBar activeTab={activeTab} onSelect={setActiveTab} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function DemoNotice() {
  return (
    <View style={styles.demoNotice} testID="demo-notice">
      <Text style={styles.demoNoticeTitle}>記録用の試作品です</Text>
      <Text style={styles.demoNoticeText}>
        診断や様子見の判断はしません。体調が心配な時は、記録を持って獣医師に相談してください。
      </Text>
    </View>
  );
}

function AppHeader() {
  return (
    <View style={styles.brandBar}>
      <View style={styles.brandIdentity}>
        <View accessibilityElementsHidden style={styles.brandMark}>
          <Text style={styles.brandMarkText}>＋</Text>
        </View>
        <View>
          <Text style={styles.brandTitle}>CarePaw</Text>
          <Text style={styles.brandSubtitle}>30秒シニアケア記録</Text>
        </View>
      </View>
      <View style={styles.hydrationPill} testID="hydrated-pill">
        <Text style={styles.hydrationText}>端末保存</Text>
      </View>
    </View>
  );
}

function TabBar({
  activeTab,
  onSelect
}: {
  activeTab: TabKey;
  onSelect: (tab: TabKey) => void;
}) {
  return (
    <View accessibilityLabel="下部タブ" style={styles.tabBar} testID="bottom-tabs">
      {TAB_ITEMS.map((tab) => {
        const active = tab.key === activeTab;
        return (
          <Pressable
            accessibilityLabel={`${tab.label}タブ`}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            key={tab.key}
            onPress={() => onSelect(tab.key)}
            style={({ pressed }) => [
              styles.tabButton,
              active ? styles.tabButtonActive : null,
              pressed ? styles.tabButtonPressed : null
            ]}
            testID={`tab-${tab.key}`}
          >
            <Text style={[styles.tabIcon, active ? styles.tabIconActive : null]}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, active ? styles.tabLabelActive : null]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function renderScreen(
  activeTab: TabKey,
  carepaw: CarePawContextValue,
  navigateToPets: () => void
) {
  switch (activeTab) {
    case "logs":
      return <LogsScreen carepaw={carepaw} navigateToPets={navigateToPets} />;
    case "report":
      return <ReportScreen carepaw={carepaw} navigateToPets={navigateToPets} />;
    case "pets":
      return <PetsScreen carepaw={carepaw} navigateToPets={navigateToPets} />;
    case "today":
    default:
      return <TodayScreen carepaw={carepaw} navigateToPets={navigateToPets} />;
  }
}
