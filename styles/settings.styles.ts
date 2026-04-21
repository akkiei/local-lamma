import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  menuBtn: { padding: 4 },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    letterSpacing: -0.4,
  },
  headerRight: { width: 32 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },

  // Page title
  pageTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 32,
    letterSpacing: -0.8,
    marginBottom: 6,
  },
  pageSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },

  // Sign out
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 24,
  },
  signOutText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },

  // Search
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    padding: 0,
  },

  // Categories
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 4,
  },
  categoryLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  categoryLabel: { fontFamily: "Inter_500Medium", fontSize: 15 },
  categoryLabelActive: { fontFamily: "Inter_700Bold" },

  // System status
  statusCard: { borderRadius: 16, padding: 20, marginBottom: 24 },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  statusTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  statusRow: { marginBottom: 14 },
  statusLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  statusLabel: { fontFamily: "Inter_500Medium", fontSize: 12 },
  statusValue: { fontFamily: "Inter_500Medium", fontSize: 12 },
  progressTrack: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: 6, borderRadius: 3 },

  // Section header
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    letterSpacing: -0.4,
  },
  sectionBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  sectionBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  // Model cards
  modelList: { borderRadius: 16, overflow: "hidden", marginBottom: 16 },
  modelCard: { padding: 20 },
  activeAccent: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
    borderRadius: 2,
  },
  modelTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    marginBottom: 14,
  },
  modelIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modelInfo: { flex: 1 },
  modelNameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 4,
  },
  modelName: { fontFamily: "Inter_700Bold", fontSize: 16 },
  modelBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  modelBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  modelDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
  },
  modelTags: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  modelTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  modelTagText: { fontFamily: "Inter_400Regular", fontSize: 12 },
  modelActions: {
    flexDirection: "row",
    gap: 8,
    justifyContent: "flex-end",
  },
  modelAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  modelActionText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  modelDivider: { height: 1 },

  // Empty state
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    borderRadius: 16,
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    marginTop: 16,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 32,
    lineHeight: 21,
  },

  // Discover card
  discoverCard: { borderRadius: 16, padding: 24, marginBottom: 8 },
  discoverTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 6,
  },
  discoverTitleText: { fontFamily: "Inter_700Bold", fontSize: 18 },
  discoverDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 20,
  },
  discoverBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  discoverBtnText: { fontFamily: "Inter_700Bold", fontSize: 15 },

  // Coming soon
  comingSoon: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  comingSoonText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    marginTop: 12,
  },
});
