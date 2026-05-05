import React, { useMemo, useState } from "react";
import { Image, Pressable, ScrollView, Text, TextInput, View } from "react-native";

import type { DailyCheckInput, LogFilter, MedicationStatus, NewLogInput, NewPetInput } from "../domain/carepaw";
import { syncMedicationReminders } from "../services/notifications/careReminders";
import { buildCareLogsCsv, buildVisitSummary } from "../services/carepawReports";
import {
  buildFallbackReport,
  DAILY_CHECK_GROUPS,
  formatLogValue,
  formatRelativeDateTime,
  formatToday,
  getActiveFilter,
  getFilteredLogs,
  getLogTypeLabel,
  getLogs,
  getMedicationSchedule,
  getPets,
  getSchedule,
  getSortedLogs,
  groupLogsByRelativeDay,
  isToday,
  LOG_TYPE_COLORS,
  LOG_FILTERS,
  MEDICATION_ACTIONS,
  QUICK_SYMPTOMS,
  resolveReportText,
  SPECIES_OPTIONS,
  toLocalInputValue
} from "./carepawUi";
import type { CarePawContextValue, CarePawLog, CarePawPet, ScheduleItem } from "./carepawUi";
import { colors, styles } from "./styles";

type ScreenProps = {
  carepaw: CarePawContextValue;
  navigateToPets: () => void;
};

export function LoadingScreen() {
  return (
    <View style={styles.loadingContainer} testID="loading-screen">
      <View accessibilityElementsHidden style={styles.loadingMark}>
        <Text style={styles.loadingMarkText}>＋</Text>
      </View>
      <Text style={styles.loadingTitle}>CarePaw</Text>
      <Text style={styles.loadingText}>30秒チェックを読み込んでいます</Text>
    </View>
  );
}

export function TodayScreen({ carepaw, navigateToPets }: ScreenProps) {
  const pet = getSelectedPet(carepaw);
  const pets = getPets(carepaw.state);

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} testID="today-screen">
      <ScreenIntro
        eyebrow="30 seconds"
        title="薬と小さな変化だけ"
        lead="食欲・排泄・元気・薬を30秒で残します"
      />
      {pets.length > 0 ? <PetSwitcher carepaw={carepaw} activePet={pet} /> : null}
      {pet ? (
        <>
          <PetHero pet={pet} />
          <TodayStatus pet={pet} />
          <LatestRecordCard pet={pet} />
          <MedicationPanel carepaw={carepaw} pet={pet} />
          <DailyCheckCard carepaw={carepaw} />
          <AbnormalEventCard carepaw={carepaw} />
          <WeightCard carepaw={carepaw} />
        </>
      ) : (
        <EmptyPetState onPress={navigateToPets} />
      )}
    </ScrollView>
  );
}

export function LogsScreen({ carepaw, navigateToPets }: ScreenProps) {
  const pet = getSelectedPet(carepaw);
  const pets = getPets(carepaw.state);
  const activeFilter = getActiveFilter(carepaw.state);
  const logs = getFilteredLogs(getLogs(pet), activeFilter);

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} testID="logs-screen">
      <ScreenIntro eyebrow="Log" title="記録" lead="通院時に説明しやすい順で残します" />
      {pets.length > 0 ? <PetSwitcher carepaw={carepaw} activePet={pet} /> : null}
      {pet ? (
        <>
          <View style={styles.card}>
            <Text style={styles.titleSmall}>表示</Text>
            <FilterSegments activeFilter={activeFilter} setLogFilter={carepaw.setLogFilter} />
          </View>
          <TimelineList logs={logs} emptyText="表示できる記録がありません" />
        </>
      ) : (
        <EmptyPetState onPress={navigateToPets} />
      )}
    </ScrollView>
  );
}

export function ReportScreen({ carepaw, navigateToPets }: ScreenProps) {
  const pet = getSelectedPet(carepaw);
  const sevenDay = useMemo(() => buildVisitSummary(pet, 7), [pet]);
  const thirtyDay = useMemo(() => buildVisitSummary(pet, 30), [pet]);
  const reportText = useMemo(
    () => resolveReportText(carepaw.buildReportText, pet),
    [carepaw.buildReportText, pet]
  );
  const csvText = useMemo(() => buildCareLogsCsv(pet), [pet]);

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} testID="report-screen">
      <ScreenIntro eyebrow="Vet summary" title="通院サマリー" lead="いつから、何回、どの程度をそのまま見せます" />
      {pet ? (
        <>
          <View style={styles.card}>
            <Text style={styles.titleSmall}>プロフィール</Text>
            <SummaryRow label="名前" value={`${pet.name}（${pet.species}・${pet.age}歳）`} />
            <SummaryRow label="持病" value={pet.chronicConditions || "未設定"} />
            <SummaryRow label="薬" value={pet.medications || "未設定"} />
            <SummaryRow label="病院" value={pet.vet || "未設定"} />
            <SummaryRow label="緊急連絡先" value={pet.emergencyContact || "未設定"} last />
          </View>
          <SummaryCard title="7日サマリー" lines={sevenDay.lines.slice(1)} />
          <SummaryCard title="30日サマリー" lines={thirtyDay.lines.slice(1)} />
          <View style={styles.card}>
            <Text style={styles.titleSmall}>コピー用テキスト</Text>
            <TextInput
              accessibilityLabel="コピー用通院メモ"
              editable={false}
              multiline
              style={styles.reportTextBox}
              testID="report-copy-text"
              value={reportText || buildFallbackReport(pet)}
            />
          </View>
          <View style={styles.card}>
            <Text style={styles.titleSmall}>CSVバックアップ</Text>
            <TextInput
              accessibilityLabel="CSVバックアップ"
              editable={false}
              multiline
              style={styles.reportTextBox}
              testID="csv-backup-text"
              value={csvText}
            />
          </View>
        </>
      ) : (
        <EmptyPetState onPress={navigateToPets} />
      )}
    </ScrollView>
  );
}

export function PetsScreen({ carepaw }: ScreenProps) {
  const pets = getPets(carepaw.state);
  const activePet = getSelectedPet(carepaw);
  const [name, setName] = useState("");
  const [species, setSpecies] = useState<(typeof SPECIES_OPTIONS)[number]>("猫");
  const [age, setAge] = useState("");
  const [vet, setVet] = useState("");
  const [chronicConditions, setChronicConditions] = useState("");
  const [medications, setMedications] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  const handleAddPet = () => {
    const trimmedName = name.trim();
    const ageNumber = Number(age);

    if (!trimmedName) {
      setMessage("名前を入力してください");
      return;
    }

    if (!Number.isFinite(ageNumber) || ageNumber < 0) {
      setMessage("年齢は0以上の数字で入力してください");
      return;
    }

    carepaw.addPet({
      name: trimmedName,
      species,
      age: ageNumber,
      vet: vet.trim() || "未設定",
      chronicConditions: chronicConditions.trim() || "未設定",
      medications: medications.trim() || "未設定",
      emergencyContact: emergencyContact.trim() || "未設定",
      note: note.trim() || "薬と小さな体調変化を30秒で残します。"
    } as NewPetInput);
    setName("");
    setAge("");
    setVet("");
    setChronicConditions("");
    setMedications("");
    setEmergencyContact("");
    setNote("");
    setMessage(`${trimmedName}を追加しました`);
  };

  const handleReset = () => {
    carepaw.resetDemoData();
    setMessage("デモデータをリセットしました");
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContent} testID="pets-screen">
      <ScreenIntro eyebrow="Profile" title="ペットプロフィール" lead="通院時に必要な情報だけ持ちます" />
      <View style={styles.card}>
        <Text style={styles.titleSmall}>ペット一覧</Text>
        <View style={styles.petList}>
          {pets.length ? (
            pets.map((pet) => (
              <PetListItem
                active={pet.id === activePet?.id}
                key={pet.id}
                pet={pet}
                selectPet={carepaw.selectPet}
              />
            ))
          ) : (
            <Text style={styles.mutedText}>ペットがまだ登録されていません</Text>
          )}
        </View>
      </View>
      <View style={styles.card} testID="add-pet-form">
        <Text style={styles.titleSmall}>新規追加</Text>
        <View style={styles.formGrid}>
          <Field label="名前">
            <TextInput
              accessibilityLabel="新規ペットの名前"
              onChangeText={setName}
              placeholder="例: もも"
              placeholderTextColor={colors.faint}
              style={styles.input}
              testID="new-pet-name-input"
              value={name}
            />
          </Field>
          <Field label="種類">
            <View style={styles.speciesGrid}>
              {SPECIES_OPTIONS.map((option) => {
                const active = option === species;
                return (
                  <Pressable
                    accessibilityLabel={`${option}を選択`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    key={option}
                    onPress={() => setSpecies(option)}
                    style={({ pressed }) => [
                      styles.speciesButton,
                      active ? styles.speciesButtonActive : null,
                      pressed ? styles.tabButtonPressed : null
                    ]}
                    testID={`species-${option}`}
                  >
                    <Text style={[styles.speciesButtonText, active ? styles.speciesButtonTextActive : null]}>
                      {option}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Field>
          <Field label="年齢">
            <TextInput
              accessibilityLabel="新規ペットの年齢"
              keyboardType="number-pad"
              onChangeText={setAge}
              placeholder="例: 16"
              placeholderTextColor={colors.faint}
              style={styles.input}
              testID="new-pet-age-input"
              value={age}
            />
          </Field>
          <Field label="持病">
            <TextInput
              accessibilityLabel="持病"
              onChangeText={setChronicConditions}
              placeholder="例: 慢性腎臓病、心臓病"
              placeholderTextColor={colors.faint}
              style={styles.input}
              testID="new-pet-condition-input"
              value={chronicConditions}
            />
          </Field>
          <Field label="薬">
            <TextInput
              accessibilityLabel="薬"
              multiline
              onChangeText={setMedications}
              placeholder="例: ラプロス 半錠 朝"
              placeholderTextColor={colors.faint}
              style={[styles.input, styles.inputMultiline]}
              testID="new-pet-medications-input"
              value={medications}
            />
          </Field>
          <Field label="かかりつけ">
            <TextInput
              accessibilityLabel="かかりつけ"
              onChangeText={setVet}
              placeholder="例: さくら動物病院"
              placeholderTextColor={colors.faint}
              style={styles.input}
              testID="new-pet-vet-input"
              value={vet}
            />
          </Field>
          <Field label="緊急連絡先">
            <TextInput
              accessibilityLabel="緊急連絡先"
              onChangeText={setEmergencyContact}
              placeholder="例: 病院電話、夜間救急"
              placeholderTextColor={colors.faint}
              style={styles.input}
              testID="new-pet-emergency-input"
              value={emergencyContact}
            />
          </Field>
          <Field label="メモ">
            <TextInput
              accessibilityLabel="メモ"
              multiline
              onChangeText={setNote}
              placeholder="例: 食欲低下が続く場合は電話"
              placeholderTextColor={colors.faint}
              style={[styles.input, styles.inputMultiline]}
              testID="new-pet-note-input"
              value={note}
            />
          </Field>
          {message ? <Text style={styles.helperText}>{message}</Text> : null}
          <Pressable
            accessibilityLabel="ペットを追加する"
            accessibilityRole="button"
            onPress={handleAddPet}
            style={({ pressed }) => [styles.primaryButton, pressed ? styles.tabButtonPressed : null]}
            testID="add-pet-button"
          >
            <Text style={styles.primaryButtonText}>追加する</Text>
          </Pressable>
        </View>
      </View>
      <View style={styles.coralCard}>
        <Text style={styles.titleSmall}>デモデータ</Text>
        <Text style={styles.bodyText}>30秒MVPの初期状態に戻します。</Text>
        <Pressable
          accessibilityLabel="デモデータをリセットする"
          accessibilityRole="button"
          onPress={handleReset}
          style={({ pressed }) => [styles.dangerButton, pressed ? styles.tabButtonPressed : null]}
          testID="reset-demo-data-button"
        >
          <Text style={styles.dangerButtonText}>デモデータをリセット</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function ScreenIntro({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.screenTitle}>{title}</Text>
      <Text style={styles.screenLead}>{lead}</Text>
    </View>
  );
}

function EmptyPetState({ onPress }: { onPress: () => void }) {
  return (
    <View style={styles.emptyState} testID="empty-pet-state">
      <Text style={styles.emptyTitle}>ペットがまだ登録されていません</Text>
      <Text style={styles.emptyText}>名前、種類、年齢を追加すると30秒チェックを始められます。</Text>
      <Pressable
        accessibilityLabel="ペット追加画面を開く"
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.primaryButton, pressed ? styles.tabButtonPressed : null]}
        testID="go-to-pets-button"
      >
        <Text style={styles.primaryButtonText}>ペットを追加</Text>
      </Pressable>
    </View>
  );
}

function PetSwitcher({
  carepaw,
  activePet
}: {
  carepaw: CarePawContextValue;
  activePet?: CarePawPet | null;
}) {
  const pets = getPets(carepaw.state);
  if (pets.length <= 1) return null;

  return (
    <ScrollView
      contentContainerStyle={styles.chipScrollContent}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.chipScroll}
      testID="pet-switcher"
    >
      {pets.map((pet) => {
        const active = pet.id === activePet?.id;
        return (
          <Pressable
            accessibilityLabel={`${pet.name}に切り替え`}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            key={pet.id}
            onPress={() => carepaw.selectPet(pet.id)}
            style={({ pressed }) => [
              styles.petChip,
              active ? styles.petChipActive : null,
              pressed ? styles.tabButtonPressed : null
            ]}
            testID={`pet-switch-${pet.id}`}
          >
            <PetAvatar pet={pet} />
            <View>
              <Text numberOfLines={1} style={styles.petChipName}>
                {pet.name}
              </Text>
              <Text numberOfLines={1} style={styles.petChipMeta}>
                {pet.species}・{pet.age}歳
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function PetHero({ pet }: { pet: CarePawPet }) {
  return (
    <View style={styles.heroCard} testID="active-pet-card">
      <PetAvatar large pet={pet} />
      <View style={styles.heroText}>
        <View style={styles.pillRow}>
          <InfoPill label={pet.species} />
          <InfoPill label={`${pet.age}歳`} />
          <InfoPill label={pet.chronicConditions || "持病未設定"} />
        </View>
        <Text style={styles.petName}>{pet.name}</Text>
        <Text style={styles.bodyText}>{pet.note || "薬と小さな体調変化を30秒で残します。"}</Text>
      </View>
    </View>
  );
}

function TodayStatus({ pet }: { pet: CarePawPet }) {
  const logs = getSortedLogs(getLogs(pet));
  const latestDaily = logs.find((log) => log.type === "daily");
  const latestSymptom = logs.find((log) => log.type === "symptom");
  const latestWeight = logs.find((log) => log.type === "weight");
  const medicationItems = getMedicationSchedule(pet);
  const pendingMeds = medicationItems.filter((item) => !item.done && item.status !== "skipped").length;
  const didRecordToday = latestDaily ? isToday(latestDaily.date) : false;

  return (
    <View style={styles.statusGrid} testID="today-status-grid">
      <StatusTile label="今日の未完了" value={`${pendingMeds}件`} subLabel="薬を優先" />
      <StatusTile
        label="30秒チェック"
        value={didRecordToday ? "今日 記録済み" : "未記録"}
        subLabel={latestDaily ? formatRelativeDateTime(latestDaily.date) : "夜に1回"}
      />
      <StatusTile label="最新体重" value={latestWeight?.value || "未記録"} subLabel="週1で十分" />
      <StatusTile
        attention
        label="異常イベント"
        value={latestSymptom?.value || "なし"}
        subLabel={latestSymptom ? formatRelativeDateTime(latestSymptom.date) : "発生時だけ"}
      />
    </View>
  );
}

function LatestRecordCard({ pet }: { pet: CarePawPet }) {
  const latest = getSortedLogs(getLogs(pet))[0];

  if (!latest) {
    return null;
  }

  return (
    <View style={styles.latestRecordCard} testID="latest-record-card">
      <View style={styles.rowBetween}>
        <Text style={styles.titleSmall}>直近の記録</Text>
        <Text style={styles.mutedText}>{formatRelativeDateTime(latest.date)}</Text>
      </View>
      <LogTypePill type={latest.type} />
      <Text style={styles.timelineValue}>{formatLogValue(latest)}</Text>
      {latest.memo ? <Text style={styles.bodyText}>{latest.memo}</Text> : null}
    </View>
  );
}

function MedicationPanel({ carepaw, pet }: { carepaw: CarePawContextValue; pet: CarePawPet }) {
  const medicationItems = getMedicationSchedule(pet);
  const [message, setMessage] = useState("");
  const [reminderMessage, setReminderMessage] = useState("");

  const handleReminderSync = async () => {
    const result = await syncMedicationReminders(pet);
    setReminderMessage(
      result.granted
        ? `${result.scheduled}件の薬リマインダーを準備しました`
        : "通知が許可されていません"
    );
  };

  return (
    <View style={styles.card} testID="medication-panel">
      <View style={styles.rowBetween}>
        <Text style={styles.titleSmall}>薬</Text>
        <Text style={styles.mutedText}>済み / あとで / スキップ / 吐いた</Text>
      </View>
      <Pressable
        accessibilityLabel="薬リマインダーを準備する"
        accessibilityRole="button"
        onPress={handleReminderSync}
        style={({ pressed }) => [styles.secondaryButton, pressed ? styles.tabButtonPressed : null]}
        testID="sync-medication-reminders-button"
      >
        <Text style={styles.secondaryButtonText}>薬リマインダーを準備</Text>
      </Pressable>
      {reminderMessage ? <Text style={styles.helperText}>{reminderMessage}</Text> : null}
      {medicationItems.length ? (
        <View style={styles.scheduleList}>
          {medicationItems.map((item) => (
            <View key={item.id} style={styles.scheduleItem} testID={`medication-item-${item.id}`}>
              <Text style={styles.scheduleTime}>{item.time}</Text>
              <View style={styles.scheduleBody}>
                <Text style={styles.scheduleTitle}>{item.title}</Text>
                <Text style={styles.scheduleDetail}>
                  {item.detail} / {statusLabel(item)}
                </Text>
                <View style={styles.inlineActions}>
                  {MEDICATION_ACTIONS.map((action) => (
                    <Pressable
                      accessibilityLabel={`${item.title}を${action.label}で記録`}
                      accessibilityRole="button"
                      key={action.id}
                      onPress={() => {
                        carepaw.recordMedicationStatus(item.id, action.id, pet.id);
                        setMessage(`${item.title} ${action.label}を記録しました`);
                      }}
                      style={({ pressed }) => [
                        styles.miniButton,
                        item.status === action.id ? styles.miniButtonActive : null,
                        pressed ? styles.tabButtonPressed : null
                      ]}
                      testID={`med-action-${item.id}-${action.id}`}
                    >
                      <Text style={[styles.miniButtonText, item.status === action.id ? styles.miniButtonTextActive : null]}>
                        {action.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.mutedText}>登録済みの薬はありません。</Text>
      )}
      <CompleteBanner message={message} />
    </View>
  );
}

function DailyCheckCard({ carepaw }: { carepaw: CarePawContextValue }) {
  const [appetite, setAppetite] = useState<DailyCheckInput["appetite"]>("普通");
  const [excretion, setExcretion] = useState<DailyCheckInput["excretion"]>("普通");
  const [energy, setEnergy] = useState<DailyCheckInput["energy"]>("普通");
  const [symptom, setSymptom] = useState("");
  const [memo, setMemo] = useState("");
  const [message, setMessage] = useState("");

  const submit = (allNormal = false) => {
    const input = allNormal
      ? { appetite: "普通", excretion: "普通", energy: "普通", symptom: "", memo: "" }
      : { appetite, excretion, energy, symptom: symptom.trim(), memo: memo.trim() };

    carepaw.addDailyCheck(input as DailyCheckInput);
    setMessage(allNormal ? "今日は普段通りで記録しました" : "30秒チェックを記録しました");
    setAppetite("普通");
    setExcretion("普通");
    setEnergy("普通");
    setSymptom("");
    setMemo("");
  };

  return (
    <View style={styles.card} testID="daily-check-card">
      <Text style={styles.titleSmall}>30秒デイリーチェック</Text>
      <Pressable
        accessibilityLabel="今日は普段通りで記録する"
        accessibilityRole="button"
        onPress={() => submit(true)}
        style={({ pressed }) => [styles.primaryButton, pressed ? styles.tabButtonPressed : null]}
        testID="daily-normal-button"
      >
        <Text style={styles.primaryButtonText}>今日は普段通り</Text>
      </Pressable>
      {DAILY_CHECK_GROUPS.map((group) => {
        const value = group.key === "appetite" ? appetite : group.key === "excretion" ? excretion : energy;
        const setValue = group.key === "appetite" ? setAppetite : group.key === "excretion" ? setExcretion : setEnergy;

        return (
          <View key={group.key} style={styles.inputGroup}>
            <Text style={styles.label}>{group.label}</Text>
            <View style={styles.segmented}>
              {group.options.map((option) => {
                const active = option === value;
                return (
                  <Pressable
                    accessibilityLabel={`${group.label} ${option}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    key={option}
                    onPress={() => setValue(option as never)}
                    style={({ pressed }) => [
                      styles.segment,
                      active ? styles.segmentActive : null,
                      pressed ? styles.tabButtonPressed : null
                    ]}
                    testID={`daily-${group.key}-${option}`}
                  >
                    <Text style={[styles.segmentText, active ? styles.segmentTextActive : null]}>{option}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        );
      })}
      <Field label="気になる症状（任意）">
        <TextInput
          accessibilityLabel="気になる症状"
          onChangeText={setSymptom}
          placeholder="例: 夜鳴き、徘徊、痛そう"
          placeholderTextColor={colors.faint}
          style={styles.input}
          testID="daily-symptom-input"
          value={symptom}
        />
      </Field>
      <Field label="メモ（任意）">
        <TextInput
          accessibilityLabel="30秒チェックのメモ"
          multiline
          onChangeText={setMemo}
          placeholder="必要なときだけ"
          placeholderTextColor={colors.faint}
          style={[styles.input, styles.inputMultiline]}
          testID="daily-memo-input"
          value={memo}
        />
      </Field>
      <CompleteBanner message={message} />
      <Pressable
        accessibilityLabel="30秒チェックを記録する"
        accessibilityRole="button"
        onPress={() => submit(false)}
        style={({ pressed }) => [styles.primaryButton, pressed ? styles.tabButtonPressed : null]}
        testID="daily-submit-button"
      >
        <Text style={styles.primaryButtonText}>記録する</Text>
      </Pressable>
    </View>
  );
}

function AbnormalEventCard({ carepaw }: { carepaw: CarePawContextValue }) {
  const [symptom, setSymptom] = useState<(typeof QUICK_SYMPTOMS)[number]>("嘔吐");
  const [count, setCount] = useState("1");
  const [memo, setMemo] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = () => {
    carepaw.addLog({
      type: "symptom",
      date: toLocalInputValue(),
      value: symptom,
      memo: `回数: ${count || "1"}${memo.trim() ? `\n${memo.trim()}` : ""}`
    } as NewLogInput);
    setMemo("");
    setCount("1");
    setMessage(`${symptom}を記録しました`);
  };

  return (
    <View style={styles.card} testID="abnormal-event-card">
      <Text style={styles.titleSmall}>異常イベント</Text>
      <Text style={styles.mutedText}>発生した時だけ。診断ではなく、獣医に見せる記録です。</Text>
      <View style={styles.segmented}>
        {QUICK_SYMPTOMS.map((option) => {
          const active = option === symptom;
          return (
            <Pressable
              accessibilityLabel={`${option}を選ぶ`}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              key={option}
              onPress={() => setSymptom(option)}
              style={({ pressed }) => [
                styles.segment,
                active ? styles.segmentActive : null,
                pressed ? styles.tabButtonPressed : null
              ]}
              testID={`symptom-${option}`}
            >
              <Text style={[styles.segmentText, active ? styles.segmentTextActive : null]}>{option}</Text>
            </Pressable>
          );
        })}
      </View>
      <Field label="回数">
        <TextInput
          accessibilityLabel="異常イベントの回数"
          keyboardType="number-pad"
          onChangeText={setCount}
          placeholder="1"
          placeholderTextColor={colors.faint}
          style={styles.input}
          testID="symptom-count-input"
          value={count}
        />
      </Field>
      <Field label="メモ">
        <TextInput
          accessibilityLabel="異常イベントのメモ"
          multiline
          onChangeText={setMemo}
          placeholder="例: 透明な液を少量。水は飲めている。"
          placeholderTextColor={colors.faint}
          style={[styles.input, styles.inputMultiline]}
          testID="symptom-memo-input"
          value={memo}
        />
      </Field>
      <CompleteBanner message={message} />
      <Pressable
        accessibilityLabel="異常イベントを記録する"
        accessibilityRole="button"
        onPress={handleSubmit}
        style={({ pressed }) => [styles.secondaryButton, pressed ? styles.tabButtonPressed : null]}
        testID="submit-symptom-button"
      >
        <Text style={styles.secondaryButtonText}>異常を記録</Text>
      </Pressable>
    </View>
  );
}

function WeightCard({ carepaw }: { carepaw: CarePawContextValue }) {
  const [weight, setWeight] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = () => {
    const trimmed = weight.trim();
    if (!trimmed) {
      setMessage("体重を入力してください");
      return;
    }

    carepaw.addLog({
      type: "weight",
      date: toLocalInputValue(),
      value: trimmed.includes("kg") ? trimmed : `${trimmed}kg`,
      memo: "週1体重"
    } as NewLogInput);
    setWeight("");
    setMessage("体重を記録しました");
  };

  return (
    <View style={styles.card} testID="weight-card">
      <Text style={styles.titleSmall}>週1体重</Text>
      <Text style={styles.mutedText}>毎日ではなく、週1で推移を見るための入力です。</Text>
      <Field label="体重">
        <TextInput
          accessibilityLabel="体重"
          keyboardType="decimal-pad"
          onChangeText={setWeight}
          placeholder="例: 4.1"
          placeholderTextColor={colors.faint}
          style={styles.input}
          testID="weight-input"
          value={weight}
        />
      </Field>
      <CompleteBanner message={message} />
      <Pressable
        accessibilityLabel="体重を記録する"
        accessibilityRole="button"
        onPress={handleSubmit}
        style={({ pressed }) => [styles.secondaryButton, pressed ? styles.tabButtonPressed : null]}
        testID="submit-weight-button"
      >
        <Text style={styles.secondaryButtonText}>体重を記録</Text>
      </Pressable>
    </View>
  );
}

function FilterSegments({
  activeFilter,
  setLogFilter
}: {
  activeFilter: LogFilter;
  setLogFilter: (filter: LogFilter) => void;
}) {
  return (
    <View accessibilityLabel="記録フィルター" style={styles.segmented} testID="log-filter-segments">
      {LOG_FILTERS.map((filter) => {
        const active = filter.id === activeFilter;
        return (
          <Pressable
            accessibilityLabel={`記録フィルター ${filter.label}`}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            key={String(filter.id)}
            onPress={() => setLogFilter(filter.id)}
            style={({ pressed }) => [
              styles.segment,
              active ? styles.segmentActive : null,
              pressed ? styles.tabButtonPressed : null
            ]}
            testID={`log-filter-${String(filter.id)}`}
          >
            <Text style={[styles.segmentText, active ? styles.segmentTextActive : null]}>{filter.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TimelineList({ logs, emptyText }: { logs: CarePawLog[]; emptyText: string }) {
  if (!logs.length) {
    return (
      <View style={styles.emptyState} testID="timeline-empty-state">
        <Text style={styles.emptyText}>{emptyText}</Text>
      </View>
    );
  }

  return (
    <View style={styles.timeline} testID="timeline-list">
      {groupLogsByRelativeDay(logs).map((group) => (
        <View key={group.key} style={styles.timelineDayGroup}>
          <Text style={styles.timelineDayTitle}>{group.title}</Text>
          {group.logs.map((log, index) => (
            <View key={`${log.id}-${index}`} style={styles.timelineEntry} testID={`timeline-entry-${index}`}>
              <View style={styles.timelineTop}>
                <LogTypePill type={log.type} />
                <Text style={styles.timelineTime}>{formatRelativeDateTime(log.date)}</Text>
              </View>
              <Text style={styles.timelineValue}>{formatLogValue(log)}</Text>
              <Text style={styles.bodyText}>{log.memo || "メモなし"}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function LogTypePill({ type }: { type: CarePawLog["type"] }) {
  const color = LOG_TYPE_COLORS[type];

  return (
    <View style={[styles.typePill, color ? { backgroundColor: color.backgroundColor } : null]}>
      <Text style={[styles.typePillText, color ? { color: color.color } : null]}>
        {getLogTypeLabel(String(type))}
      </Text>
    </View>
  );
}

function CompleteBanner({ message }: { message: string }) {
  if (!message) {
    return null;
  }

  return (
    <View style={styles.completeBanner} testID="complete-banner">
      <Text style={styles.completeBannerText}>{message}</Text>
      <Text style={styles.completeBannerSubText}>直近の記録に追加されました</Text>
    </View>
  );
}

function SummaryCard({ title, lines }: { title: string; lines: string[] }) {
  return (
    <View style={styles.card}>
      <Text style={styles.titleSmall}>{title}</Text>
      {lines.map((line) => (
        <Text key={line} style={styles.bodyText}>
          {line}
        </Text>
      ))}
    </View>
  );
}

function PetListItem({
  pet,
  active,
  selectPet
}: {
  pet: CarePawPet;
  active: boolean;
  selectPet: (petId: string) => void;
}) {
  return (
    <Pressable
      accessibilityLabel={`${pet.name}を選択`}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={() => selectPet(pet.id)}
      style={({ pressed }) => [
        styles.petListCard,
        active ? styles.petListCardActive : null,
        pressed ? styles.tabButtonPressed : null
      ]}
      testID={`pet-list-${pet.id}`}
    >
      <PetAvatar pet={pet} />
      <View style={styles.petListBody}>
        <Text numberOfLines={1} style={styles.petChipName}>
          {pet.name}
        </Text>
        <Text style={styles.petChipMeta}>
          {pet.species}・{pet.age}歳・{pet.vet || "病院未設定"}
        </Text>
        <Text numberOfLines={2} style={styles.mutedText}>
          {pet.chronicConditions || "持病未設定"} / {pet.medications || "薬未設定"}
        </Text>
      </View>
    </Pressable>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function PetAvatar({ pet, large }: { pet: CarePawPet; large?: boolean }) {
  const initial = pet.name.trim().charAt(0) || "P";
  return (
    <View style={large ? styles.avatarLarge : styles.avatarSmall}>
      {pet.photo ? (
        <Image
          accessibilityLabel={`${pet.name}の写真`}
          resizeMode="cover"
          source={{ uri: pet.photo }}
          style={styles.avatarImage}
        />
      ) : (
        <Text style={styles.avatarInitial}>{initial}</Text>
      )}
    </View>
  );
}

function InfoPill({ label }: { label: string }) {
  return (
    <View style={styles.infoPill}>
      <Text style={styles.infoPillText}>{label}</Text>
    </View>
  );
}

function StatusTile({
  label,
  value,
  subLabel,
  attention
}: {
  label: string;
  value: string;
  subLabel: string;
  attention?: boolean;
}) {
  return (
    <View style={[styles.statusTile, attention ? styles.statusTileAttention : null]}>
      <Text style={styles.label}>{label}</Text>
      <Text numberOfLines={2} style={styles.valueLarge}>
        {value}
      </Text>
      <Text style={styles.mutedText}>{subLabel}</Text>
    </View>
  );
}

function SummaryRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[styles.summaryRow, last ? styles.summaryRowLast : null]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.bodyText}>{value}</Text>
    </View>
  );
}

function getSelectedPet(carepaw: CarePawContextValue): CarePawPet | null {
  const pets = getPets(carepaw.state);
  return carepaw.activePet ?? pets.find((pet) => pet.id === carepaw.state.activePetId) ?? pets[0] ?? null;
}

function statusLabel(item: ScheduleItem): string {
  const action = MEDICATION_ACTIONS.find((entry) => entry.id === item.status);
  if (action) return action.label;
  return item.done ? "飲ませた" : "未完了";
}
