import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import BottomSheet, {
  BottomSheetView,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";
import { useRef, useCallback, forwardRef, useImperativeHandle } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useTheme } from "@/hooks/useTheme";
import { useModelStore } from "@/store/modelStore";
import { useInferenceStore } from "@/store/inferenceStore";
import { useModelLoader } from "@/hooks/useModelLoader";

export type ModelPickerSheetRef = {
  open: () => void;
  close: () => void;
};

const ModelPickerSheet = forwardRef<ModelPickerSheetRef>((_, ref) => {
  const { theme } = useTheme();
  const router = useRouter();
  const sheetRef = useRef<BottomSheet>(null);
  const { models } = useModelStore();
  const { modelId: loadedModelId, isLoading } = useInferenceStore();
  const { load } = useModelLoader();

  useImperativeHandle(ref, () => ({
    open: () => sheetRef.current?.expand(),
    close: () => sheetRef.current?.close(),
  }));

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.4}
      />
    ),
    [],
  );

  const handleSelect = async (modelId: string) => {
    sheetRef.current?.close();
    await load(modelId);
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={["50%", "75%"]}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      backgroundStyle={{ backgroundColor: theme.surfaceContainerLowest }}
      handleIndicatorStyle={{ backgroundColor: theme.outlineVariant }}
    >
      <BottomSheetView style={{ flex: 1, paddingHorizontal: 20 }}>
        {/* Header */}
        <View style={styles.sheetHeader}>
          <View>
            <Text style={[styles.sheetTitle, { color: theme.onSurface }]}>
              Select Model
            </Text>
            <Text
              style={[styles.sheetSubtitle, { color: theme.onSurfaceVariant }]}
            >
              {models.length} model{models.length !== 1 ? "s" : ""} downloaded
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => {
              sheetRef.current?.close();
              router.push("/(app)/models" as any);
            }}
            activeOpacity={0.7}
            style={[
              styles.hubBtn,
              { backgroundColor: theme.surfaceContainerHigh },
            ]}
          >
            <Ionicons
              name="cloud-download-outline"
              size={14}
              color={theme.primary}
            />
            <Text style={[styles.hubBtnText, { color: theme.primary }]}>
              Get more
            </Text>
          </TouchableOpacity>
        </View>

        {/* Empty state */}
        {models.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons
              name="hardware-chip-outline"
              size={36}
              color={theme.outlineVariant}
            />
            <Text style={[styles.emptyTitle, { color: theme.onSurface }]}>
              No models downloaded
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: theme.onSurfaceVariant }]}
            >
              Download a model from the Hub to start chatting.
            </Text>
            <TouchableOpacity
              onPress={() => {
                sheetRef.current?.close();
                router.push("/(app)/models" as any);
              }}
              activeOpacity={0.85}
              style={[styles.exploreBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.exploreBtnText, { color: theme.onPrimary }]}>
                Open Model Hub
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Model list */}
        {models.map((model) => {
          const isLoaded = loadedModelId === model.id;
          const thisLoading = isLoading && loadedModelId === null;

          const sizeLabel =
            model.sizeMB >= 1024
              ? `${(model.sizeMB / 1024).toFixed(1)} GB`
              : `${model.sizeMB} MB`;

          return (
            <TouchableOpacity
              key={model.id}
              onPress={() => handleSelect(model.id)}
              activeOpacity={0.75}
              disabled={isLoading}
              style={[
                styles.modelRow,
                {
                  backgroundColor: isLoaded
                    ? theme.tertiary + "12"
                    : theme.surfaceContainerHigh,
                  borderWidth: 1,
                  borderColor: isLoaded ? theme.tertiary + "33" : "transparent",
                },
              ]}
            >
              {/* Icon */}
              <View
                style={[
                  styles.modelIcon,
                  {
                    backgroundColor: isLoaded
                      ? theme.tertiary + "22"
                      : theme.surfaceContainer,
                  },
                ]}
              >
                {thisLoading && !isLoaded ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <Ionicons
                    name="hardware-chip-outline"
                    size={20}
                    color={isLoaded ? theme.tertiary : theme.onSurfaceVariant}
                  />
                )}
              </View>

              {/* Info */}
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.modelName, { color: theme.onSurface }]}
                  numberOfLines={1}
                >
                  {model.name}
                </Text>
                <Text
                  style={[styles.modelMeta, { color: theme.onSurfaceVariant }]}
                >
                  {sizeLabel}
                  {model.downloadedAt
                    ? ` · ${new Date(model.downloadedAt).toLocaleDateString()}`
                    : ""}
                </Text>
              </View>

              {/* Status */}
              {isLoaded && (
                <View
                  style={[
                    styles.loadedBadge,
                    { backgroundColor: theme.tertiary + "22" },
                  ]}
                >
                  <View
                    style={[
                      styles.loadedDot,
                      { backgroundColor: theme.tertiary },
                    ]}
                  />
                  <Text style={[styles.loadedText, { color: theme.tertiary }]}>
                    Loaded
                  </Text>
                </View>
              )}
              {!isLoaded && (
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={theme.outlineVariant}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </BottomSheetView>
    </BottomSheet>
  );
});

ModelPickerSheet.displayName = "ModelPickerSheet";
export default ModelPickerSheet;

const styles = StyleSheet.create({
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingTop: 8,
  },
  sheetTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    letterSpacing: -0.4,
  },
  sheetSubtitle: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  hubBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  hubBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
  emptyState: { alignItems: "center", paddingTop: 32, gap: 10 },
  emptyTitle: { fontFamily: "Inter_700Bold", fontSize: 17, marginTop: 8 },
  emptySubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 24,
  },
  exploreBtn: {
    marginTop: 12,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  exploreBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  modelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    marginBottom: 8,
  },
  modelIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  modelName: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  modelMeta: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 },
  loadedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  loadedDot: { width: 6, height: 6, borderRadius: 3 },
  loadedText: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
});
