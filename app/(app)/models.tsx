import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "expo-router";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { useHFModels } from "@/hooks/useHFModels";
import { useModelDownload } from "@/hooks/useModelDownload";
import { MobileModel, GGUFFile } from "@/lib/hf";
import DownloadButton from "@/components/models/DownloadButton";

export default function ModelsScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { models, loading, error, query, setQuery, refetch } = useHFModels();
  const { startDownload, cancel, getDownloadEntry, isDownloaded } =
    useModelDownload();
  const [expanded, setExpanded] = useState<string | null>(null);

  const renderFile = (file: GGUFFile, model: MobileModel) => {
    const entry = getDownloadEntry(file.filename);
    const downloaded = isDownloaded(file.filename);

    return (
      <View
        key={file.filename}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: 10,
          paddingHorizontal: 14,
          backgroundColor: file.isMobileRecommended
            ? theme.tertiaryFixed + "40"
            : theme.surfaceContainerHigh,
          borderRadius: 10,
          marginBottom: 6,
        }}
      >
        <View style={{ flex: 1, gap: 2, marginRight: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text
              style={{
                fontFamily: "Inter_700Bold",
                fontSize: 13,
                color: theme.onSurface,
              }}
            >
              {file.quantization}
            </Text>
            {file.isMobileRecommended && (
              <View
                style={{
                  backgroundColor: theme.tertiary + "22",
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter_700Bold",
                    fontSize: 9,
                    color: theme.tertiary,
                    letterSpacing: 0.5,
                    textTransform: "uppercase",
                  }}
                >
                  Recommended
                </Text>
              </View>
            )}
          </View>
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              color: theme.onSurfaceVariant,
            }}
          >
            {file.sizeLabel}
          </Text>
        </View>

        <DownloadButton
          filename={file.filename}
          sizeLabel={file.sizeLabel}
          isDownloaded={downloaded}
          entry={entry}
          onDownload={() => startDownload(model.id, file, model.name)}
          onCancel={() => cancel(file.filename)}
        />
      </View>
    );
  };

  const renderModel = ({ item }: { item: MobileModel }) => {
    const isExpanded = expanded === item.id;
    const hasActiveDownload = item.files.some(
      (f) => getDownloadEntry(f.filename)?.status === "downloading",
    );
    const downloadedCount = item.files.filter((f) =>
      isDownloaded(f.filename),
    ).length;

    return (
      <View
        style={{
          backgroundColor: theme.surfaceContainerLowest,
          borderRadius: 16,
          marginBottom: 12,
          shadowColor: theme.onSurface,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.04,
          shadowRadius: 12,
          elevation: 2,
          overflow: "hidden",
        }}
      >
        <TouchableOpacity
          onPress={() => setExpanded(isExpanded ? null : item.id)}
          activeOpacity={0.8}
          style={{ padding: 16 }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-start",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
              >
                <Text
                  style={{
                    fontFamily: "Inter_700Bold",
                    fontSize: 15,
                    color: theme.onSurface,
                    letterSpacing: -0.2,
                    flexShrink: 1,
                  }}
                >
                  {item.name}
                </Text>
                {hasActiveDownload && (
                  <ActivityIndicator size="small" color={theme.primary} />
                )}
              </View>

              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  color: theme.onSurfaceVariant,
                }}
              >
                {item.id}
              </Text>

              {/* Stats */}
              <View style={{ flexDirection: "row", gap: 10, marginTop: 6 }}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 3 }}
                >
                  <Ionicons
                    name="download-outline"
                    size={12}
                    color={theme.onSurfaceVariant}
                  />
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      fontSize: 12,
                      color: theme.onSurfaceVariant,
                    }}
                  >
                    {item.downloads >= 1000
                      ? `${(item.downloads / 1000).toFixed(1)}k`
                      : item.downloads}
                  </Text>
                </View>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 3 }}
                >
                  <Ionicons
                    name="heart-outline"
                    size={12}
                    color={theme.onSurfaceVariant}
                  />
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      fontSize: 12,
                      color: theme.onSurfaceVariant,
                    }}
                  >
                    {item.likes}
                  </Text>
                </View>
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    borderRadius: 6,
                    backgroundColor: theme.surfaceContainerHigh,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      fontSize: 11,
                      color: theme.onSurfaceVariant,
                    }}
                  >
                    {item.files.length} files
                  </Text>
                </View>
                {downloadedCount > 0 && (
                  <View
                    style={{
                      paddingHorizontal: 8,
                      paddingVertical: 2,
                      borderRadius: 6,
                      backgroundColor: theme.tertiary + "22",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter_600SemiBold",
                        fontSize: 11,
                        color: theme.tertiary,
                      }}
                    >
                      {downloadedCount} saved
                    </Text>
                  </View>
                )}
              </View>

              {/* Smallest file size hint */}
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                  color: theme.onSurfaceVariant,
                  marginTop: 2,
                  opacity: 0.7,
                }}
              >
                From {item.files[0]?.sizeLabel ?? "—"}
              </Text>
            </View>

            <Ionicons
              name={isExpanded ? "chevron-up" : "chevron-down"}
              size={18}
              color={theme.onSurfaceVariant}
              style={{ marginLeft: 8 }}
            />
          </View>
        </TouchableOpacity>

        {/* Expanded quantization list */}
        {isExpanded && (
          <View
            style={{
              paddingHorizontal: 16,
              paddingBottom: 16,
              borderTopWidth: 1,
              borderTopColor: theme.outlineVariant + "33",
              paddingTop: 14,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 11,
                color: theme.onSurfaceVariant,
                letterSpacing: 0.8,
                textTransform: "uppercase",
                marginBottom: 10,
              }}
            >
              Available quantizations
            </Text>
            {item.files.map((file) => renderFile(file, item))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.surface }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
            paddingVertical: 14,
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.openDrawer()}
            activeOpacity={0.7}
          >
            <Ionicons name="menu-outline" size={24} color={theme.onSurface} />
          </TouchableOpacity>
          <Text
            style={{
              fontFamily: "Inter_700Bold",
              fontSize: 18,
              letterSpacing: -0.4,
              color: theme.onSurface,
            }}
          >
            Model Hub
          </Text>
          <TouchableOpacity onPress={refetch} activeOpacity={0.7}>
            <Ionicons
              name="refresh-outline"
              size={22}
              color={theme.onSurfaceVariant}
            />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              paddingHorizontal: 14,
              paddingVertical: 12,
              borderRadius: 12,
              backgroundColor: theme.surfaceContainerHigh,
            }}
          >
            <Ionicons
              name="search-outline"
              size={18}
              color={theme.onSurfaceVariant}
            />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search models (phi, gemma, llama...)"
              placeholderTextColor={theme.onSurfaceVariant + "99"}
              style={{
                flex: 1,
                fontFamily: "Inter_400Regular",
                fontSize: 15,
                color: theme.onSurface,
                padding: 0,
              }}
            />
            {query.length > 0 && (
              <TouchableOpacity
                onPress={() => setQuery("")}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={theme.onSurfaceVariant}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Mobile compatibility note */}
        <View
          style={{
            marginHorizontal: 20,
            marginBottom: 12,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            padding: 12,
            borderRadius: 10,
            backgroundColor: theme.tertiaryFixed + "60",
          }}
        >
          <Ionicons
            name="phone-portrait-outline"
            size={15}
            color={theme.tertiary}
          />
          <Text
            style={{
              flex: 1,
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              color: theme.tertiary,
              lineHeight: 18,
            }}
          >
            Sorted lightest first · Q4_K_M under 4GB recommended · tap a model
            to see files
          </Text>
        </View>

        {/* Loading */}
        {loading && (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
            }}
          >
            <ActivityIndicator color={theme.primary} size="large" />
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 14,
                color: theme.onSurfaceVariant,
              }}
            >
              Fetching compatible models...
            </Text>
          </View>
        )}

        {/* Error */}
        {!loading && error && (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              paddingHorizontal: 32,
            }}
          >
            <Ionicons
              name="cloud-offline-outline"
              size={40}
              color={theme.outlineVariant}
            />
            <Text
              style={{
                fontFamily: "Inter_700Bold",
                fontSize: 16,
                color: theme.onSurface,
                textAlign: "center",
              }}
            >
              Failed to load models
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 14,
                color: theme.onSurfaceVariant,
                textAlign: "center",
                lineHeight: 21,
              }}
            >
              {error}
            </Text>
            <TouchableOpacity
              onPress={refetch}
              activeOpacity={0.8}
              style={{
                paddingHorizontal: 24,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: theme.primary,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 15,
                  color: theme.onPrimary,
                }}
              >
                Retry
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* List */}
        {!loading && !error && (
          <FlatList
            data={models}
            keyExtractor={(item) => item.id}
            renderItem={renderModel}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: 40,
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={refetch}
                tintColor={theme.primary}
              />
            }
            ListEmptyComponent={
              <View
                style={{
                  alignItems: "center",
                  paddingVertical: 60,
                  gap: 12,
                }}
              >
                <Ionicons
                  name="search-outline"
                  size={40}
                  color={theme.outlineVariant}
                />
                <Text
                  style={{
                    fontFamily: "Inter_500Medium",
                    fontSize: 15,
                    color: theme.onSurfaceVariant,
                    textAlign: "center",
                  }}
                >
                  {query
                    ? `No models found for "${query}"`
                    : "No models available"}
                </Text>
              </View>
            }
          />
        )}
      </SafeAreaView>
    </View>
  );
}
