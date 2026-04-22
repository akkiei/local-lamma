import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";

const SECTIONS = [
  {
    title: "What data we collect",
    body: "Haven collects only what is required to authenticate you: your name and email address, stored securely by Clerk (clerk.com). No chat messages, prompts, or AI responses are ever transmitted off your device.",
  },
  {
    title: "On-device processing",
    body: "All language model inference runs entirely on your device. Your conversations exist only in local storage (AsyncStorage) and are never uploaded to any server.",
  },
  {
    title: "Third-party services",
    body: "Haven uses Clerk for authentication. Clerk may collect device metadata as part of session management. See clerk.com/privacy for their full policy. No other third-party analytics, advertising, or tracking SDKs are used.",
  },
  {
    title: "Data storage & deletion",
    body: "Chat history is stored locally on your device and can be deleted at any time from the History screen. Uninstalling the app removes all local data. To delete your Clerk account, contact us at the email below.",
  },
  {
    title: "Children",
    body: "Haven is not directed at children under 13. We do not knowingly collect data from children.",
  },
  {
    title: "Changes to this policy",
    body: "If this policy changes materially, the updated version will be available in-app. Continued use after changes constitutes acceptance.",
  },
  {
    title: "Contact",
    body: "Questions? Reach us at: akash.shukla@cimpress.com",
  },
];

export default function PrivacyScreen() {
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: theme.surface }}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 20,
            paddingVertical: 14,
            gap: 12,
          }}
        >
          <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons
              name="arrow-back-outline"
              size={24}
              color={theme.onSurface}
            />
          </TouchableOpacity>
          <Text
            style={{
              fontFamily: "Inter_700Bold",
              fontSize: 18,
              letterSpacing: -0.4,
              color: theme.onSurface,
            }}
          >
            Privacy Policy
          </Text>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 48 }}
          showsVerticalScrollIndicator={false}
        >
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 13,
              color: theme.onSurfaceVariant,
              marginBottom: 28,
              lineHeight: 20,
            }}
          >
            Last updated: April 2026
          </Text>

          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 15,
              color: theme.onSurfaceVariant,
              lineHeight: 24,
              marginBottom: 32,
            }}
          >
            Haven is built on a simple principle: your conversations are yours.
            This policy explains the limited data we handle.
          </Text>

          {SECTIONS.map((section, i) => (
            <View key={i} style={{ marginBottom: 28 }}>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 15,
                  color: theme.onSurface,
                  marginBottom: 8,
                }}
              >
                {section.title}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 14,
                  color: theme.onSurfaceVariant,
                  lineHeight: 22,
                }}
              >
                {section.body}
              </Text>
            </View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
