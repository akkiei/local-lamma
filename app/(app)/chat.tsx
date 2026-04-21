import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useNavigation } from "expo-router";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef, useEffect } from "react";
import Markdown from "react-native-markdown-display";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useTheme } from "@/hooks/useTheme";
import { useChat } from "@/hooks/useChat";
import { useChatStore } from "@/store/chatStore";
import { useModelStore } from "@/store/modelStore";
import { useInferenceStore } from "@/store/inferenceStore";
import ModelPickerSheet, {
  ModelPickerSheetRef,
} from "@/components/models/ModelPickerSheet";
import ModelStatusPill from "@/components/models/ModelStatusPill";
import { useLocalSearchParams } from "expo-router";

export default function ChatScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const { createSession, activeId } = useChatStore();
  const { models, activeModelId } = useModelStore();
  const { isLoaded, error, modelId: loadedModelId } = useInferenceStore();
  const [input, setInput] = useState("");
  const listRef = useRef<FlatList>(null);
  const sheetRef = useRef<ModelPickerSheetRef>(null);
  const { prefill } = useLocalSearchParams<{ prefill?: string }>();

  // Create session on mount if none active
  useEffect(() => {
    if (!activeId) {
      const model = models.find((m) => m.id === activeModelId);
      createSession(activeModelId ?? null, model?.name ?? null);
    }
  }, []);

  const sessionId = activeId ?? "";
  const {
    messages,
    send,
    stop,
    isGenerating,
    isLoaded: chatReady,
  } = useChat(sessionId);

  useEffect(() => {
    if (!prefill || !activeId) return;
    // Wait for model to be ready then auto-send
    if (chatReady) {
      send(prefill);
    }
  }, [prefill, activeId, chatReady]);

  // Auto scroll on new content
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    }
  }, [messages.length, messages[messages.length - 1]?.content?.length]);

  const handleSend = async () => {
    if (!input.trim() || !chatReady || isGenerating) return;
    const text = input.trim();
    setInput("");
    await send(text);
  };

  const markdownStyles = {
    body: {
      color: theme.onSurface,
      fontFamily: "Inter_400Regular",
      fontSize: 15,
      lineHeight: 24,
    },
    code_block: {
      backgroundColor: theme.surfaceContainerHighest,
      borderRadius: 8,
      padding: 12,
      fontFamily: "Inter_400Regular",
      fontSize: 13,
      color: theme.onSurface,
    },
    code_inline: {
      backgroundColor: theme.surfaceContainerHighest,
      borderRadius: 4,
      paddingHorizontal: 4,
      fontFamily: "Inter_400Regular",
      fontSize: 13,
      color: theme.onSurface,
    },
  };

  const INTERRUPTED_SENTINEL = "\0INTERRUPTED";

  const renderMessage = ({ item }: { item: (typeof messages)[0] }) => {
    const isUser = item.role === "user";
    const isEmpty =
      item.role === "assistant" && item.content === "" && isGenerating;
    const wasInterrupted =
      !isUser && item.content.endsWith(INTERRUPTED_SENTINEL);
    const displayContent = wasInterrupted
      ? item.content.slice(0, -INTERRUPTED_SENTINEL.length)
      : item.content;

    return (
      <View
        style={{
          flexDirection: "row",
          justifyContent: isUser ? "flex-end" : "flex-start",
          marginBottom: 16,
          paddingHorizontal: 16,
        }}
      >
        {!isUser && (
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: theme.primaryContainer,
              alignItems: "center",
              justifyContent: "center",
              marginRight: 8,
              marginTop: 2,
            }}
          >
            <Ionicons
              name="hardware-chip-outline"
              size={14}
              color={theme.primary}
            />
          </View>
        )}

        <View
          style={{
            maxWidth: "80%",
            backgroundColor: isUser
              ? theme.primary
              : theme.surfaceContainerLowest,
            borderRadius: 16,
            borderBottomRightRadius: isUser ? 4 : 16,
            borderBottomLeftRadius: isUser ? 16 : 4,
            padding: 12,
            shadowColor: theme.onSurface,
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.04,
            shadowRadius: 4,
            elevation: 1,
          }}
        >
          {isEmpty ? (
            // Typing indicator
            <View style={{ flexDirection: "row", gap: 4, padding: 4 }}>
              {[0, 1, 2].map((i) => (
                <View
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: theme.onSurfaceVariant,
                    opacity: 0.5,
                  }}
                />
              ))}
            </View>
          ) : isUser ? (
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 15,
                lineHeight: 22,
                color: theme.onPrimary,
              }}
            >
              {item.content}
            </Text>
          ) : (
            <>
              <Markdown style={markdownStyles}>{displayContent}</Markdown>
              {wasInterrupted && (
                <View
                  style={{
                    marginTop: 8,
                    paddingTop: 8,
                    borderTopWidth: 1,
                    borderTopColor: theme.outlineVariant + "40",
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <Ionicons
                    name="stop-circle-outline"
                    size={12}
                    color={theme.onSurfaceVariant}
                    style={{ opacity: 0.6 }}
                  />
                  <Text
                    style={{
                      fontFamily: "Inter_400Regular",
                      fontSize: 12,
                      fontStyle: "italic",
                      color: theme.onSurfaceVariant,
                      opacity: 0.7,
                      letterSpacing: 0.1,
                    }}
                  >
                    Interrupted by user
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={{ flex: 1, backgroundColor: theme.surface }}>
        <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 16,
              paddingVertical: 12,
            }}
          >
            <TouchableOpacity
              onPress={() => navigation.openDrawer()}
              activeOpacity={0.7}
              style={{ padding: 4 }}
            >
              <Ionicons name="menu-outline" size={24} color={theme.onSurface} />
            </TouchableOpacity>

            {/* Model status pill — opens picker */}
            {/* Replace ModelStatusPill with this in chat header */}
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 20,
                backgroundColor: isLoaded
                  ? theme.tertiary + "1A"
                  : theme.surfaceContainerHigh,
              }}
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
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 12,
                  color: isLoaded ? theme.tertiary : theme.onSurfaceVariant,
                  maxWidth: 160,
                }}
                numberOfLines={1}
              >
                {isLoaded
                  ? (models.find((m) => m.id === loadedModelId)?.name ??
                    "Model active")
                  : "No model"}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/(app)")}
              activeOpacity={0.7}
              style={{ padding: 4 }}
            >
              <Ionicons name="add-outline" size={24} color={theme.onSurface} />
            </TouchableOpacity>
          </View>

          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            {/* Messages */}
            {messages.length === 0 ? (
              <Pressable
                onPress={Keyboard.dismiss}
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 32,
                  gap: 12,
                }}
              >
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                    backgroundColor: theme.primaryContainer,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={28}
                    color={theme.primary}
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
                  {chatReady ? "Start chatting" : "No model loaded"}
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
                  {chatReady
                    ? "Fully on-device. No data leaves your phone."
                    : "Tap the model pill above to select and load a model."}
                </Text>
              </Pressable>
            ) : (
              <FlatList
                ref={listRef}
                data={messages}
                keyExtractor={(item) => item.id}
                renderItem={renderMessage}
                contentContainerStyle={{ paddingTop: 16, paddingBottom: 8 }}
                showsVerticalScrollIndicator={false}
                keyboardDismissMode="on-drag"
                keyboardShouldPersistTaps="handled"
                onContentSizeChange={() =>
                  listRef.current?.scrollToEnd({ animated: true })
                }
              />
            )}

            {/* Input */}
            <View
              style={{
                paddingHorizontal: 16,
                paddingBottom: 8,
                paddingTop: 8,
                backgroundColor: theme.surface,
              }}
            >
              <View
                style={{
                  borderRadius: 16,
                  padding: 12,
                  backgroundColor: theme.surfaceContainerHigh,
                  shadowColor: theme.onSurface,
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.03,
                  shadowRadius: 8,
                  elevation: 1,
                  marginBottom: 4,
                }}
              >
                <TextInput
                  value={input}
                  onChangeText={setInput}
                  placeholder={
                    chatReady ? "Ask anything..." : "Load a model to start..."
                  }
                  placeholderTextColor={theme.onSurfaceVariant + "99"}
                  multiline
                  editable={chatReady && !isGenerating}
                  style={{
                    fontFamily: "Inter_400Regular",
                    fontSize: 16,
                    lineHeight: 24,
                    minHeight: 48,
                    maxHeight: 120,
                    paddingHorizontal: 4,
                    color: theme.onSurface,
                  }}
                />

                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    marginTop: 8,
                  }}
                >
                  {isGenerating ? (
                    <TouchableOpacity
                      onPress={stop}
                      activeOpacity={0.8}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                        borderRadius: 10,
                        backgroundColor: theme.error + "1A",
                      }}
                    >
                      <Ionicons
                        name="stop-circle-outline"
                        size={16}
                        color={theme.error}
                      />
                      <Text
                        style={{
                          fontFamily: "Inter_600SemiBold",
                          fontSize: 13,
                          color: theme.error,
                        }}
                      >
                        Stop
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      onPress={handleSend}
                      activeOpacity={0.85}
                      disabled={!chatReady || !input.trim()}
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor:
                          chatReady && input.trim()
                            ? theme.primary
                            : theme.surfaceContainerHighest,
                      }}
                    >
                      <Ionicons
                        name="arrow-up"
                        size={18}
                        color={
                          chatReady && input.trim()
                            ? theme.onPrimary
                            : theme.onSurfaceVariant
                        }
                      />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>

        {/* Model picker sheet */}
        <ModelPickerSheet ref={sheetRef} />
      </View>
    </GestureHandlerRootView>
  );
}
