import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRouter } from "expo-router";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { useChatStore, ChatSession } from "@/store/chatStore";

function formatDate(ts: number): string {
  const now = Date.now();
  const diff = now - ts;
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hrs < 24) return `${hrs}h ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return new Date(ts).toLocaleDateString();
}

function getPreview(session: ChatSession): string {
  const last = [...session.messages].reverse().find((m) => m.role !== "system");
  if (!last) return "No messages yet";
  const preview = last.content.trim().replace(/\n+/g, " ");
  return preview.length > 80 ? preview.slice(0, 80) + "…" : preview;
}

// Group sessions by date
function groupByDate(sessions: ChatSession[]) {
  const groups: { label: string; data: ChatSession[] }[] = [];
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const todayStr = today.toDateString();
  const yesterdayStr = yesterday.toDateString();

  const map: Record<string, ChatSession[]> = {};

  for (const session of sessions) {
    const d = new Date(session.updatedAt);
    let label: string;

    if (d.toDateString() === todayStr) label = "Today";
    else if (d.toDateString() === yesterdayStr) label = "Yesterday";
    else if (today.getTime() - d.getTime() < 7 * 86400000) label = "This Week";
    else
      label = d.toLocaleDateString("en-US", { month: "long", year: "numeric" });

    if (!map[label]) map[label] = [];
    map[label].push(session);
  }

  // Preserve order
  const order = ["Today", "Yesterday", "This Week"];
  const sorted = [
    ...order.filter((k) => map[k]).map((k) => ({ label: k, data: map[k] })),
    ...Object.entries(map)
      .filter(([k]) => !order.includes(k))
      .sort(([a], [b]) => new Date(b).getTime() - new Date(a).getTime())
      .map(([label, data]) => ({ label, data })),
  ];

  return sorted;
}

export default function HistoryScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const router = useRouter();
  const { sessions, deleteSession, setActive, createSession } = useChatStore();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Only show sessions with at least one message
  const activeSessions = sessions
    .filter((s) => s.messages.length > 0)
    .sort((a, b) => b.updatedAt - a.updatedAt);

  const groups = groupByDate(activeSessions);

  const handleOpen = (session: ChatSession) => {
    setActive(session.id);
    router.push("/(app)/chat" as any);
  };

  const handleDelete = (session: ChatSession) => {
    Alert.alert(
      "Delete Chat",
      `Delete "${session.title}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setDeletingId(session.id);
            deleteSession(session.id);
          },
        },
      ],
    );
  };

  const handleNewChat = () => {
    router.push("/(app)" as any);
  };

  const renderSession = ({ item }: { item: ChatSession }) => {
    const preview = getPreview(item);
    const timeLabel = formatDate(item.updatedAt);
    const msgCount = item.messages.filter((m) => m.role !== "system").length;
    const hasModel = !!item.modelName;
    const isDeleting = deletingId === item.id;

    return (
      <TouchableOpacity
        onPress={() => handleOpen(item)}
        onLongPress={() => handleDelete(item)}
        activeOpacity={0.75}
        disabled={isDeleting}
        style={{
          backgroundColor: theme.surfaceContainerLowest,
          borderRadius: 14,
          marginBottom: 8,
          padding: 16,
          shadowColor: theme.onSurface,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.03,
          shadowRadius: 8,
          elevation: 1,
          opacity: isDeleting ? 0.6 : 1,
        }}
      >
        {isDeleting && (
          <View
            style={{
              ...StyleSheet.absoluteFillObject,
              borderRadius: 14,
              backgroundColor: theme.surface + "99",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1,
            }}
          >
            <ActivityIndicator size="small" color={theme.primary} />
          </View>
        )}
        <View
          style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}
        >
          {/* Icon */}
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: theme.primaryContainer,
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Ionicons
              name="chatbubble-ellipses-outline"
              size={18}
              color={theme.primary}
            />
          </View>

          {/* Content */}
          <View style={{ flex: 1, gap: 4 }}>
            {/* Title row */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 14,
                  color: theme.onSurface,
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {item.title}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                  color: theme.onSurfaceVariant,
                  marginLeft: 8,
                }}
              >
                {timeLabel}
              </Text>
            </View>

            {/* Preview */}
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 13,
                color: theme.onSurfaceVariant,
                lineHeight: 19,
              }}
              numberOfLines={2}
            >
              {preview}
            </Text>

            {/* Footer row — model + message count */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginTop: 4,
              }}
            >
              {/* Model badge */}
              {hasModel && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: 6,
                    backgroundColor: theme.surfaceContainerHigh,
                  }}
                >
                  <Ionicons
                    name="hardware-chip-outline"
                    size={10}
                    color={theme.onSurfaceVariant}
                  />
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      fontSize: 11,
                      color: theme.onSurfaceVariant,
                    }}
                    numberOfLines={1}
                  >
                    {item.modelName}
                  </Text>
                </View>
              )}

              {/* Message count */}
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 11,
                  color: theme.onSurfaceVariant,
                  opacity: 0.7,
                }}
              >
                {msgCount} {msgCount === 1 ? "message" : "messages"}
              </Text>
            </View>
          </View>

          {/* Delete button */}
          <TouchableOpacity
            onPress={() => handleDelete(item)}
            activeOpacity={0.7}
            style={{ padding: 4 }}
          >
            <Ionicons
              name="trash-outline"
              size={16}
              color={theme.outlineVariant}
            />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  const renderGroup = ({
    item,
  }: {
    item: { label: string; data: ChatSession[] };
  }) => (
    <View style={{ marginBottom: 8 }}>
      <Text
        style={{
          fontFamily: "Inter_600SemiBold",
          fontSize: 11,
          color: theme.onSurfaceVariant,
          letterSpacing: 0.8,
          textTransform: "uppercase",
          marginBottom: 10,
          paddingHorizontal: 4,
        }}
      >
        {item.label}
      </Text>
      {item.data.map((session) => (
        <View key={session.id}>{renderSession({ item: session })}</View>
      ))}
    </View>
  );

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
            History
          </Text>
          <TouchableOpacity onPress={handleNewChat} activeOpacity={0.7}>
            <Ionicons name="add-outline" size={24} color={theme.onSurface} />
          </TouchableOpacity>
        </View>

        {/* Empty state */}
        {activeSessions.length === 0 && (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              paddingHorizontal: 32,
            }}
          >
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: theme.surfaceContainerHigh,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="time-outline"
                size={28}
                color={theme.onSurfaceVariant}
              />
            </View>
            <Text
              style={{
                fontFamily: "Inter_700Bold",
                fontSize: 20,
                color: theme.onSurface,
                textAlign: "center",
                letterSpacing: -0.4,
              }}
            >
              No chats yet
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 15,
                color: theme.onSurfaceVariant,
                textAlign: "center",
                lineHeight: 22,
              }}
            >
              Start a conversation and it will appear here.
            </Text>
            <TouchableOpacity
              onPress={handleNewChat}
              activeOpacity={0.85}
              style={{
                marginTop: 8,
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
                Start chatting
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Session list grouped by date */}
        {activeSessions.length > 0 && (
          <FlatList
            data={groups}
            keyExtractor={(item) => item.label}
            renderItem={renderGroup}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingBottom: 40,
            }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    </View>
  );
}
