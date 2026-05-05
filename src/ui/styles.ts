import { Platform, StyleSheet } from "react-native";

export const colors = {
  ink: "#20242B",
  text: "#34404C",
  muted: "#6D7480",
  faint: "#8A929C",
  line: "#DDE2E7",
  surface: "#F7F8F6",
  panel: "#FFFFFF",
  mint: "#DCEFE6",
  mintStrong: "#1F8063",
  coral: "#F09A85",
  coralSoft: "#FDE8E1",
  amber: "#F3C66A",
  amberSoft: "#FFF4D8",
  blue: "#DCE8F8",
  blueStrong: "#426DA8",
  danger: "#B95042"
};

const cardShadow = {
  shadowColor: "#2D3643",
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.08,
  shadowRadius: 18,
  elevation: 2
};

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface
  },
  keyboardAvoid: {
    flex: 1
  },
  shell: {
    flex: 1,
    backgroundColor: colors.surface
  },
  brandBar: {
    minHeight: 70,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.94)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  brandIdentity: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 12
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.mintStrong,
    alignItems: "center",
    justifyContent: "center"
  },
  brandMarkText: {
    color: colors.panel,
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "800"
  },
  brandTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: "800"
  },
  brandSubtitle: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 12,
    fontWeight: "600"
  },
  hydrationPill: {
    borderRadius: 999,
    backgroundColor: colors.mint,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  hydrationText: {
    color: colors.mintStrong,
    fontSize: 12,
    fontWeight: "800"
  },
  demoNotice: {
    borderBottomWidth: 1,
    borderBottomColor: "#E8D8AA",
    backgroundColor: colors.amberSoft,
    paddingHorizontal: 16,
    paddingVertical: 9,
    gap: 2
  },
  demoNoticeTitle: {
    color: "#7D5C15",
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "800"
  },
  demoNoticeText: {
    color: colors.text,
    fontSize: 12,
    lineHeight: 18
  },
  screenArea: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 118,
    gap: 14
  },
  compactScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 118,
    gap: 12
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: colors.surface
  },
  loadingMark: {
    width: 58,
    height: 58,
    borderRadius: 12,
    backgroundColor: colors.mintStrong,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16
  },
  loadingMarkText: {
    color: colors.panel,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: "800"
  },
  loadingTitle: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: "800"
  },
  loadingText: {
    marginTop: 8,
    color: colors.muted,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21
  },
  tabBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: "rgba(255,255,255,0.96)",
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: Platform.OS === "ios" ? 18 : 10,
    gap: 8
  },
  tabButton: {
    flex: 1,
    minHeight: 58,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 3
  },
  tabButtonPressed: {
    opacity: 0.72
  },
  tabButtonActive: {
    backgroundColor: colors.mint
  },
  tabIcon: {
    color: colors.faint,
    fontSize: 18,
    lineHeight: 21,
    fontWeight: "800"
  },
  tabIconActive: {
    color: colors.mintStrong
  },
  tabLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  tabLabelActive: {
    color: colors.mintStrong
  },
  sectionHeader: {
    gap: 3
  },
  eyebrow: {
    color: colors.blueStrong,
    fontSize: 12,
    fontWeight: "800"
  },
  screenTitle: {
    color: colors.ink,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "800"
  },
  screenLead: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  card: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: colors.panel,
    padding: 16,
    gap: 12,
    ...cardShadow
  },
  softCard: {
    borderWidth: 1,
    borderColor: "#CAE3D7",
    borderRadius: 8,
    backgroundColor: colors.mint,
    padding: 16,
    gap: 12
  },
  coralCard: {
    borderWidth: 1,
    borderColor: "#F7C8BA",
    borderRadius: 8,
    backgroundColor: colors.coralSoft,
    padding: 16,
    gap: 10
  },
  titleSmall: {
    color: colors.ink,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: "800"
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "800"
  },
  valueLarge: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800"
  },
  bodyText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 22
  },
  mutedText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19
  },
  emptyState: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: colors.panel,
    padding: 18,
    gap: 10,
    alignItems: "center"
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "800",
    textAlign: "center"
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center"
  },
  primaryButton: {
    minHeight: 48,
    borderRadius: 8,
    backgroundColor: colors.mintStrong,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center"
  },
  primaryButtonText: {
    color: colors.panel,
    fontSize: 15,
    fontWeight: "800"
  },
  secondaryButton: {
    minHeight: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "800"
  },
  dangerButton: {
    minHeight: 46,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E0B0A8",
    backgroundColor: "#FFF8F6",
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center"
  },
  dangerButtonText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: "800"
  },
  chipScroll: {
    marginHorizontal: -16
  },
  chipScrollContent: {
    paddingHorizontal: 16,
    gap: 10
  },
  petChip: {
    minWidth: 164,
    maxWidth: 220,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: colors.panel,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10
  },
  petChipActive: {
    borderColor: "#BAD1EE",
    backgroundColor: colors.blue
  },
  avatarSmall: {
    width: 44,
    height: 44,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarLarge: {
    width: 74,
    height: 74,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center"
  },
  avatarImage: {
    width: "100%",
    height: "100%"
  },
  avatarInitial: {
    color: colors.blueStrong,
    fontSize: 24,
    fontWeight: "800"
  },
  petChipName: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: "800"
  },
  petChipMeta: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 2,
    fontWeight: "600"
  },
  heroCard: {
    borderWidth: 1,
    borderColor: "#CAE3D7",
    borderRadius: 8,
    backgroundColor: colors.mint,
    padding: 16,
    flexDirection: "row",
    gap: 14,
    alignItems: "center"
  },
  heroText: {
    flex: 1,
    minWidth: 0,
    gap: 6
  },
  petName: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800"
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  infoPill: {
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.74)",
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  infoPillText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  statusTile: {
    flexBasis: "47.7%",
    flexGrow: 1,
    minHeight: 112,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: colors.panel,
    padding: 14,
    justifyContent: "space-between",
    gap: 8
  },
  statusTileAttention: {
    borderColor: "#F7C8BA",
    backgroundColor: colors.coralSoft
  },
  scheduleList: {
    gap: 10
  },
  scheduleItem: {
    minHeight: 68,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: "#FBFBFA",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  scheduleTime: {
    width: 56,
    color: colors.blueStrong,
    fontSize: 15,
    fontWeight: "800"
  },
  scheduleBody: {
    flex: 1,
    minWidth: 0
  },
  scheduleTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: "800"
  },
  scheduleDetail: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18
  },
  inlineActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10
  },
  miniButton: {
    minHeight: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center"
  },
  miniButtonActive: {
    borderColor: "#BAD1EE",
    backgroundColor: colors.blue
  },
  miniButtonText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "800"
  },
  miniButtonTextActive: {
    color: colors.blueStrong
  },
  checkButton: {
    width: 46,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    alignItems: "center",
    justifyContent: "center"
  },
  checkButtonDone: {
    borderColor: colors.mintStrong,
    backgroundColor: colors.mintStrong
  },
  checkButtonText: {
    color: colors.mintStrong,
    fontSize: 22,
    lineHeight: 25,
    fontWeight: "800"
  },
  checkButtonTextDone: {
    color: colors.panel
  },
  segmented: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  segment: {
    minHeight: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    paddingHorizontal: 13,
    alignItems: "center",
    justifyContent: "center"
  },
  segmentActive: {
    borderColor: "#BAD1EE",
    backgroundColor: colors.blue
  },
  segmentText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "800"
  },
  segmentTextActive: {
    color: colors.blueStrong
  },
  form: {
    gap: 12
  },
  inputGroup: {
    gap: 7
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: colors.panel,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 15
  },
  inputMultiline: {
    minHeight: 96,
    paddingTop: 11,
    paddingBottom: 11,
    textAlignVertical: "top"
  },
  helperText: {
    color: colors.blueStrong,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700"
  },
  completeBanner: {
    borderWidth: 1,
    borderColor: "#B8DEC9",
    borderRadius: 8,
    backgroundColor: "#EEF8F2",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 2
  },
  completeBannerText: {
    color: colors.mintStrong,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "800"
  },
  completeBannerSubText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "700"
  },
  latestRecordCard: {
    borderWidth: 1,
    borderColor: "#B8DEC9",
    borderRadius: 8,
    backgroundColor: "#F4FBF7",
    padding: 16,
    gap: 10
  },
  timeline: {
    gap: 16
  },
  timelineDayGroup: {
    gap: 10
  },
  timelineDayTitle: {
    color: colors.ink,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "800",
    paddingHorizontal: 2
  },
  timelineEntry: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: colors.panel,
    padding: 14,
    gap: 9
  },
  timelineTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10
  },
  typePill: {
    borderRadius: 999,
    backgroundColor: colors.mint,
    paddingHorizontal: 10,
    paddingVertical: 5
  },
  typePillText: {
    color: colors.mintStrong,
    fontSize: 12,
    fontWeight: "800"
  },
  timelineTime: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: "700"
  },
  timelineValue: {
    color: colors.ink,
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "800"
  },
  reportTextBox: {
    minHeight: 220,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: "#FBFBFA",
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: colors.ink,
    fontSize: 14,
    lineHeight: 21,
    textAlignVertical: "top"
  },
  summaryGrid: {
    gap: 10
  },
  summaryRow: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingBottom: 10,
    gap: 4
  },
  summaryRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0
  },
  petList: {
    gap: 10
  },
  petListCard: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: colors.panel,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12
  },
  petListCardActive: {
    borderColor: "#BAD1EE",
    backgroundColor: "#F4F8FE"
  },
  petListBody: {
    flex: 1,
    minWidth: 0,
    gap: 4
  },
  formGrid: {
    gap: 12
  },
  speciesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  speciesButton: {
    minHeight: 42,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    paddingHorizontal: 13,
    alignItems: "center",
    justifyContent: "center"
  },
  speciesButtonActive: {
    borderColor: "#BAD1EE",
    backgroundColor: colors.blue
  },
  speciesButtonText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "800"
  },
  speciesButtonTextActive: {
    color: colors.blueStrong
  }
});
