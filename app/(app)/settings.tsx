import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRouter } from "expo-router";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import * as FileSystem from "expo-file-system/legacy";
import { useTheme } from "@/hooks/useTheme";
import { useModelStore } from "@/store/modelStore";
import { useInferenceStore } from "@/store/inferenceStore";
import { loadModel, releaseModel } from "@/lib/inference";
import { deleteModelFile } from "@/lib/downloader";
import { styles } from "@/styles/settings.styles";

// ── Types ─────────────────────────────────────────────────────
type Category = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

// ── Data ──────────────────────────────────────────────────────
const CATEGORIES: Category[] = [
  { id: "models", label: "Model Management", icon: "hardware-chip-outline" },
  { id: "generation", label: "Generation Parameters", icon: "options-outline" },
];

// ── Component ─────────────────────────────────────────────────
export default function SettingsScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const router = useRouter();

  const { models, activeModelId, setActiveModel, removeModel } =
    useModelStore();
  const {
    isLoading,
    isLoaded,
    modelId: loadedModelId,
    error,
  } = useInferenceStore();

  const [activeCategory, setActiveCategory] = useState("models");
  const [freeMB, setFreeMB] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      // eslint-disable-next-line deprecation/deprecation
      const free = await FileSystem.getFreeDiskStorageAsync();
      setFreeMB(Math.round(free / (1024 * 1024)));
    })();
  }, []);

  const handleLoad = async (modelId: string) => {
    await loadModel(modelId);
    setActiveModel(modelId);
  };

  const handleUnload = async () => {
    await releaseModel();
  };

  const handleDelete = async (modelId: string, filename: string) => {
    // Unload first if this model is active
    if (loadedModelId === modelId) await releaseModel();
    await deleteModelFile(filename);
    removeModel(modelId);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.surface }]}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <View style={[styles.header, { backgroundColor: theme.surface }]}>
          <TouchableOpacity
            onPress={() => navigation.openDrawer()}
            style={styles.menuBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="menu-outline" size={24} color={theme.onSurface} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.onSurface }]}>
            Settings
          </Text>
          <View style={styles.headerRight} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Page title */}
          {/* <Text style={[styles.pageTitle, { color: theme.onSurface }]}>
            Settings
          </Text> */}

          {/* Sign out */}
          {/* <TouchableOpacity
            onPress={() => signOut()}
            activeOpacity={0.8}
            style={[
              styles.signOutBtn,
              { backgroundColor: theme.surfaceContainerLow },
            ]}
          >
            <Ionicons name="log-out-outline" size={18} color={theme.error} />
            <Text style={[styles.signOutText, { color: theme.error }]}>
              Sign Out
            </Text>
          </TouchableOpacity> */}

          <Text
            style={[styles.pageSubtitle, { color: theme.onSurfaceVariant }]}
          >
            Configure your local environment, manage models, and adjust
            preferences.
          </Text>
          {/* Categories */}
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setActiveCategory(cat.id)}
                activeOpacity={0.7}
                style={[
                  styles.categoryItem,
                  {
                    backgroundColor: active
                      ? theme.surfaceContainerLowest
                      : "transparent",
                    shadowColor: active ? theme.onSurface : "transparent",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: active ? 0.04 : 0,
                    shadowRadius: 8,
                    elevation: active ? 2 : 0,
                  },
                ]}
              >
                <View style={styles.categoryLeft}>
                  <Ionicons
                    name={cat.icon}
                    size={20}
                    color={active ? theme.primary : theme.onSurfaceVariant}
                  />
                  <Text
                    style={[
                      styles.categoryLabel,
                      {
                        color: active
                          ? theme.onSurface
                          : theme.onSurfaceVariant,
                      },
                      active && styles.categoryLabelActive,
                    ]}
                  >
                    {cat.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}

          {/* System status */}
          <View
            style={[
              styles.statusCard,
              { backgroundColor: theme.surfaceContainerLow },
            ]}
          >
            <View style={styles.statusHeader}>
              <Ionicons name="flash" size={16} color={theme.tertiary} />
              <Text style={[styles.statusTitle, { color: theme.onSurface }]}>
                System Status
              </Text>
            </View>

            {/* Inference status */}
            <View style={styles.statusRow}>
              <View style={styles.statusLabelRow}>
                <Text
                  style={[
                    styles.statusLabel,
                    { color: theme.onSurfaceVariant },
                  ]}
                >
                  Inference Engine
                </Text>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <View
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 4,
                      backgroundColor: isLoaded
                        ? theme.tertiary
                        : theme.outlineVariant,
                    }}
                  />
                  <Text
                    style={[styles.statusValue, { color: theme.onSurface }]}
                  >
                    {isLoading ? "Loading..." : isLoaded ? "Active" : "Idle"}
                  </Text>
                </View>
              </View>
            </View>

            {/* Downloaded models */}
            <View style={styles.statusRow}>
              <View style={styles.statusLabelRow}>
                <Text
                  style={[
                    styles.statusLabel,
                    { color: theme.onSurfaceVariant },
                  ]}
                >
                  Downloaded Models
                </Text>
                <Text style={[styles.statusValue, { color: theme.onSurface }]}>
                  {models.length}
                </Text>
              </View>
              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: theme.surfaceContainerHigh },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(models.length * 20, 100)}%`,
                      backgroundColor: theme.primary,
                    },
                  ]}
                />
              </View>
            </View>

            {/* Total size */}
            <View style={styles.statusRow}>
              <View style={styles.statusLabelRow}>
                <Text
                  style={[
                    styles.statusLabel,
                    { color: theme.onSurfaceVariant },
                  ]}
                >
                  Total Size
                </Text>
                <Text style={[styles.statusValue, { color: theme.onSurface }]}>
                  {(() => {
                    const usedMB = models.reduce((acc, m) => acc + m.sizeMB, 0);
                    const fmt = (mb: number) => mb >= 1024 ? `${(mb / 1024).toFixed(1)} GB` : `${mb} MB`;
                    const usedLabel = fmt(usedMB);
                    const freeLabel = freeMB != null ? fmt(freeMB) + " free" : null;
                    return freeLabel ? `${usedLabel} / ${freeLabel}` : usedLabel;
                  })()}
                </Text>
              </View>
              <View
                style={[
                  styles.progressTrack,
                  { backgroundColor: theme.surfaceContainerHigh },
                ]}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min((models.reduce((acc, m) => acc + m.sizeMB, 0) / (freeMB ?? 16384)) * 100, 100)}%`,
                      backgroundColor: theme.secondary,
                      opacity: 0.7,
                    },
                  ]}
                />
              </View>
            </View>
          </View>

          {/* Inference error */}
          {error && (
            <View
              style={{
                marginBottom: 16,
                padding: 12,
                borderRadius: 10,
                backgroundColor: theme.error + "1A",
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={theme.error}
              />
              <Text
                style={{
                  flex: 1,
                  fontFamily: "Inter_400Regular",
                  fontSize: 13,
                  color: theme.error,
                }}
              >
                {error}
              </Text>
            </View>
          )}

          {/* ── Model Management ───────────────────────────── */}
          {activeCategory === "models" && (
            <>
              <View
                style={[
                  styles.sectionHeader,
                  {
                    borderBottomWidth: 1,
                    borderBottomColor: theme.outlineVariant + "40",
                  },
                ]}
              >
                <Text style={[styles.sectionTitle, { color: theme.onSurface }]}>
                  Model Management
                </Text>
                <View
                  style={[
                    styles.sectionBadge,
                    { backgroundColor: theme.surfaceContainerHigh },
                  ]}
                >
                  <Text
                    style={[
                      styles.sectionBadgeText,
                      { color: theme.onSurfaceVariant },
                    ]}
                  >
                    {models.length} Downloaded
                  </Text>
                </View>
              </View>

              {/* Empty state */}
              {models.length === 0 && (
                <View
                  style={[
                    styles.emptyState,
                    { backgroundColor: theme.surfaceContainerLowest },
                  ]}
                >
                  <Ionicons
                    name="hardware-chip-outline"
                    size={40}
                    color={theme.outlineVariant}
                  />
                  <Text style={[styles.emptyTitle, { color: theme.onSurface }]}>
                    No models downloaded
                  </Text>
                  <Text
                    style={[
                      styles.emptySubtitle,
                      { color: theme.onSurfaceVariant },
                    ]}
                  >
                    Use the Explore Hub below to download your first model.
                  </Text>
                </View>
              )}

              {/* Model list */}
              {models.length > 0 && (
                <View
                  style={[
                    styles.modelList,
                    {
                      backgroundColor: theme.surfaceContainerLowest,
                      shadowColor: theme.onSurface,
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.04,
                      shadowRadius: 12,
                      elevation: 2,
                    },
                  ]}
                >
                  {models.map((model, index) => {
                    const isActive = model.id === activeModelId;
                    const isLoaded_ = loadedModelId === model.id && isLoaded;
                    const isThisLoading =
                      isLoading &&
                      loadedModelId === null &&
                      activeModelId === model.id;

                    const sizeLabel =
                      model.sizeMB >= 1024
                        ? `${(model.sizeMB / 1024).toFixed(1)} GB`
                        : `${model.sizeMB} MB`;

                    const dateLabel = model.downloadedAt
                      ? `Downloaded ${new Date(model.downloadedAt).toLocaleDateString()}`
                      : "Ready";

                    return (
                      <View key={model.id}>
                        <View
                          style={[
                            styles.modelCard,
                            isActive && {
                              backgroundColor: theme.surfaceContainerLow,
                            },
                          ]}
                        >
                          {/* Active accent bar */}
                          {isLoaded_ && (
                            <View
                              style={[
                                styles.activeAccent,
                                { backgroundColor: theme.tertiary },
                              ]}
                            />
                          )}
                          {isActive && !isLoaded_ && (
                            <View
                              style={[
                                styles.activeAccent,
                                { backgroundColor: theme.primary },
                              ]}
                            />
                          )}

                          <View style={styles.modelTop}>
                            {/* Icon */}
                            <View
                              style={[
                                styles.modelIconWrap,
                                {
                                  backgroundColor: isLoaded_
                                    ? theme.tertiary + "1A"
                                    : isActive
                                      ? theme.surfaceContainerLowest
                                      : theme.surfaceContainerHigh,
                                  borderWidth: 1,
                                  borderColor: isLoaded_
                                    ? theme.tertiary + "33"
                                    : isActive
                                      ? theme.primary + "33"
                                      : theme.outlineVariant + "40",
                                },
                              ]}
                            >
                              {isThisLoading ? (
                                <ActivityIndicator
                                  size="small"
                                  color={theme.primary}
                                />
                              ) : (
                                <Ionicons
                                  name="hardware-chip-outline"
                                  size={22}
                                  color={
                                    isLoaded_
                                      ? theme.tertiary
                                      : isActive
                                        ? theme.primary
                                        : theme.onSurfaceVariant
                                  }
                                />
                              )}
                            </View>

                            {/* Info */}
                            <View style={styles.modelInfo}>
                              <View style={styles.modelNameRow}>
                                <Text
                                  style={[
                                    styles.modelName,
                                    { color: theme.onSurface },
                                  ]}
                                  numberOfLines={1}
                                >
                                  {model.name}
                                </Text>

                                {/* Loaded badge */}
                                {isLoaded_ && (
                                  <View
                                    style={[
                                      styles.modelBadge,
                                      {
                                        backgroundColor: theme.tertiary + "1A",
                                        borderWidth: 1,
                                        borderColor: theme.tertiary + "33",
                                      },
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.modelBadgeText,
                                        { color: theme.tertiary },
                                      ]}
                                    >
                                      Loaded
                                    </Text>
                                  </View>
                                )}

                                {/* Active (selected but not loaded) badge */}
                                {isActive && !isLoaded_ && (
                                  <View
                                    style={[
                                      styles.modelBadge,
                                      {
                                        backgroundColor: theme.primary + "1A",
                                        borderWidth: 1,
                                        borderColor: theme.primary + "33",
                                      },
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.modelBadgeText,
                                        { color: theme.primary },
                                      ]}
                                    >
                                      Selected
                                    </Text>
                                  </View>
                                )}
                              </View>

                              <Text
                                style={[
                                  styles.modelDesc,
                                  { color: theme.onSurfaceVariant },
                                ]}
                                numberOfLines={1}
                              >
                                {model.filename}
                              </Text>

                              <View style={styles.modelTags}>
                                {[sizeLabel, dateLabel].map((tag) => (
                                  <View
                                    key={tag}
                                    style={[
                                      styles.modelTag,
                                      {
                                        backgroundColor:
                                          theme.surfaceContainerHigh,
                                      },
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.modelTagText,
                                        { color: theme.onSurfaceVariant },
                                      ]}
                                    >
                                      {tag}
                                    </Text>
                                  </View>
                                ))}
                              </View>
                            </View>
                          </View>

                          {/* Actions */}
                          <View style={styles.modelActions}>
                            {/* Load button — show when not loaded */}
                            {!isLoaded_ && (
                              <TouchableOpacity
                                activeOpacity={0.8}
                                disabled={isLoading}
                                onPress={() => handleLoad(model.id)}
                                style={[
                                  styles.modelAction,
                                  {
                                    backgroundColor: isLoading
                                      ? theme.surfaceContainerHigh
                                      : theme.primary,
                                  },
                                ]}
                              >
                                {isLoading && activeModelId === model.id ? (
                                  <ActivityIndicator
                                    size="small"
                                    color={theme.onPrimary}
                                  />
                                ) : (
                                  <Ionicons
                                    name="play-outline"
                                    size={14}
                                    color={theme.onPrimary}
                                  />
                                )}
                                <Text
                                  style={[
                                    styles.modelActionText,
                                    { color: theme.onPrimary },
                                  ]}
                                >
                                  {isLoading && activeModelId === model.id
                                    ? "Loading..."
                                    : "Load"}
                                </Text>
                              </TouchableOpacity>
                            )}

                            {/* Unload button — show when this model is loaded */}
                            {isLoaded_ && (
                              <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handleUnload}
                                style={[
                                  styles.modelAction,
                                  {
                                    backgroundColor:
                                      theme.surfaceContainerLowest,
                                    borderWidth: 1,
                                    borderColor: theme.outlineVariant + "40",
                                  },
                                ]}
                              >
                                <Ionicons
                                  name="stop-outline"
                                  size={14}
                                  color={theme.onSurface}
                                />
                                <Text
                                  style={[
                                    styles.modelActionText,
                                    { color: theme.onSurface },
                                  ]}
                                >
                                  Unload
                                </Text>
                              </TouchableOpacity>
                            )}

                            {/* Delete button — always visible */}
                            <TouchableOpacity
                              activeOpacity={0.8}
                              onPress={() =>
                                handleDelete(model.id, model.filename)
                              }
                              style={[
                                styles.modelAction,
                                {
                                  backgroundColor: theme.error + "1A",
                                  borderWidth: 1,
                                  borderColor: theme.error + "33",
                                },
                              ]}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={14}
                                color={theme.error}
                              />
                              <Text
                                style={[
                                  styles.modelActionText,
                                  { color: theme.error },
                                ]}
                              >
                                Delete
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>

                        {index < models.length - 1 && (
                          <View
                            style={[
                              styles.modelDivider,
                              {
                                backgroundColor: theme.outlineVariant + "33",
                              },
                            ]}
                          />
                        )}
                      </View>
                    );
                  })}
                </View>
              )}

              {/* Discover CTA */}
              <View
                style={[
                  styles.discoverCard,
                  { backgroundColor: theme.surfaceContainerLow },
                ]}
              >
                <View style={styles.discoverTitleRow}>
                  <Ionicons
                    name="cloud-download-outline"
                    size={20}
                    color={theme.primary}
                  />
                  <Text
                    style={[
                      styles.discoverTitleText,
                      { color: theme.onSurface },
                    ]}
                  >
                    Discover Models
                  </Text>
                </View>
                <Text
                  style={[
                    styles.discoverDesc,
                    { color: theme.onSurfaceVariant },
                  ]}
                >
                  Browse HuggingFace to download GGUF models compatible with
                  your device.
                </Text>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => router.push("/(app)/models" as any)}
                  style={[
                    styles.discoverBtn,
                    { backgroundColor: theme.primary },
                  ]}
                >
                  <Text
                    style={[styles.discoverBtnText, { color: theme.onPrimary }]}
                  >
                    Explore Hub
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={16}
                    color={theme.onPrimary}
                  />
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* Other categories — coming soon */}
          {activeCategory !== "models" && (
            <View style={styles.comingSoon}>
              <Ionicons
                name="construct-outline"
                size={40}
                color={theme.outlineVariant}
              />
              <Text
                style={[
                  styles.comingSoonText,
                  { color: theme.onSurfaceVariant },
                ]}
              >
                Coming soon
              </Text>
            </View>
          )}

          {/* Privacy Policy link */}
          <TouchableOpacity
            onPress={() => router.push("/(app)/privacy" as any)}
            activeOpacity={0.7}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 16,
              paddingHorizontal: 4,
              marginTop: 8,
              borderTopWidth: 1,
              borderTopColor: theme.outlineVariant + "33",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={theme.onSurfaceVariant}
              />
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 14,
                  color: theme.onSurfaceVariant,
                }}
              >
                Privacy Policy
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={theme.outlineVariant}
            />
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
