import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { useInferenceStore } from "@/store/inferenceStore";
import { useModelStore } from "@/store/modelStore";

type Props = {
  onPress: () => void;
};

export default function ModelStatusPill({ onPress }: Props) {
  const { theme } = useTheme();
  const { isLoading, isLoaded, modelId, error } = useInferenceStore();
  const { models } = useModelStore();
  const model = models.find((m) => m.id === modelId);

  // Error state
  if (error) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: 12,
          paddingVertical: 6,
          borderRadius: 20,
          backgroundColor: theme.error + "1A",
        }}
      >
        <Ionicons name="alert-circle-outline" size={14} color={theme.error} />
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: theme.error,
          }}
        >
          Model error
        </Text>
      </TouchableOpacity>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingHorizontal: 12,
          paddingVertical: 6,
          borderRadius: 20,
          backgroundColor: theme.surfaceContainerHigh,
        }}
      >
        <ActivityIndicator size="small" color={theme.primary} />
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: theme.onSurfaceVariant,
          }}
        >
          Loading model...
        </Text>
      </TouchableOpacity>
    );
  }

  // Loaded state
  if (isLoaded && model) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: 12,
          paddingVertical: 6,
          borderRadius: 20,
          backgroundColor: theme.tertiary + "1A",
        }}
      >
        <View
          style={{
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: theme.tertiary,
          }}
        />
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 12,
            color: theme.tertiary,
            maxWidth: 160,
          }}
          numberOfLines={1}
        >
          {model.name}
        </Text>
        <Ionicons name="chevron-down" size={12} color={theme.tertiary} />
      </TouchableOpacity>
    );
  }

  // No model loaded
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: theme.surfaceContainerHigh,
        borderWidth: 1,
        borderColor: theme.outlineVariant + "40",
      }}
    >
      <Ionicons
        name="hardware-chip-outline"
        size={14}
        color={theme.onSurfaceVariant}
      />
      <Text
        style={{
          fontFamily: "Inter_600SemiBold",
          fontSize: 12,
          color: theme.onSurfaceVariant,
        }}
      >
        Select model
      </Text>
      <Ionicons name="chevron-down" size={12} color={theme.onSurfaceVariant} />
    </TouchableOpacity>
  );
}
