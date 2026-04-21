import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { DownloadEntry } from "@/store/downloadStore";

type Props = {
  filename: string;
  sizeLabel: string;
  isDownloaded: boolean;
  entry: DownloadEntry | undefined;
  onDownload: () => void;
  onCancel: () => void;
};

export default function DownloadButton({
  filename,
  sizeLabel,
  isDownloaded,
  entry,
  onDownload,
  onCancel,
}: Props) {
  const { theme } = useTheme();

  // Already downloaded
  if (isDownloaded) {
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          paddingHorizontal: 12,
          paddingVertical: 7,
          borderRadius: 8,
          backgroundColor: theme.tertiary + "22",
        }}
      >
        <Ionicons name="checkmark-circle" size={14} color={theme.tertiary} />
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: theme.tertiary,
          }}
        >
          Downloaded
        </Text>
      </View>
    );
  }

  // Actively downloading — show progress + cancel
  if (entry?.status === "downloading") {
    return (
      <View style={{ alignItems: "flex-end", gap: 6 }}>
        {/* Progress bar */}
        <View
          style={{
            width: 120,
            height: 4,
            borderRadius: 2,
            backgroundColor: theme.surfaceContainerHighest,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${entry.progress}%`,
              height: 4,
              borderRadius: 2,
              backgroundColor: theme.primary,
            }}
          />
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text
            style={{
              fontFamily: "Inter_500Medium",
              fontSize: 11,
              color: theme.onSurfaceVariant,
            }}
          >
            {entry.progress}%
          </Text>
          <TouchableOpacity
            onPress={onCancel}
            activeOpacity={0.8}
            style={{
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 8,
              backgroundColor: theme.error + "1A",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 11,
                color: theme.error,
              }}
            >
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Error state
  if (entry?.status === "error") {
    return (
      <TouchableOpacity
        onPress={onDownload}
        activeOpacity={0.8}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          paddingHorizontal: 12,
          paddingVertical: 7,
          borderRadius: 8,
          backgroundColor: theme.error + "1A",
        }}
      >
        <Ionicons name="refresh-outline" size={14} color={theme.error} />
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: theme.error,
          }}
        >
          Retry
        </Text>
      </TouchableOpacity>
    );
  }

  // Default — download button
  return (
    <TouchableOpacity
      onPress={onDownload}
      activeOpacity={0.8}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 8,
        backgroundColor: theme.primary,
      }}
    >
      <Ionicons
        name="cloud-download-outline"
        size={14}
        color={theme.onPrimary}
      />
      <Text
        style={{
          fontFamily: "Inter_600SemiBold",
          fontSize: 12,
          color: theme.onPrimary,
        }}
      >
        {sizeLabel}
      </Text>
    </TouchableOpacity>
  );
}
