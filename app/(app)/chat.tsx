import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRouter } from "expo-router";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { useState, useRef, useEffect } from "react";
import Markdown from "react-native-markdown-display";
import { useTheme } from "@/hooks/useTheme";
import { useChat } from "@/hooks/useChat";
import { useModelLoader } from "@/hooks/useModelLoader";
import { useChatStore } from "@/store/chatStore";

export default function ChatScreen() {
  const { theme, isDark } = useTheme();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const router = useRouter();
  const { createSession, activeId } = useChatStore();
  const [input, setInput] = useState("");
  const listRef = useRef<FlatList>(null);

  // Create session if none active
  useEffect(() => {
    if (!activeId) createSession();
  }, []);

  const sessionId = activeId ?? "";
  const { messages, send, stop, isGenerating, isLoaded } = useChat(sessionId);
  const { isLoading, error, activeModel, load, unload, loadedModelId } =
    useModelLoader();

  // Scroll to bottom on new message
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length, messages[messages.length - 1]?.content]);

  const handleSend = async () => {
    if (!input.trim() || !isLoaded || isGenerating) return;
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
    fence: {
      backgroundColor: theme.surfaceContainerHighest,
      borderRadius: 8,
      padding: 12,
    },
  };

  const renderMessage = ({ item }: { item: (typeof messages)[0] }) => {
    const isUser = item.role === "user";
    return (
      <View
        style={{
          flexDirection: "row",
          justifyContent: isUser ? "flex-end" : "flex-start",
          marginBottom: 16,
          paddingHorizontal: 16,
        }}
      >
        {/* Assistant avatar */}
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
          {isUser ? (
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
          ) : item.content === "" && isGenerating ? (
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
          ) : (
            <Markdown style={markdownStyles}>{item.content}</Markdown>
          )}
        </View>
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
            paddingHorizontal: 16,
            paddingVertical: 12,
            backgroundColor: theme.surface,
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.openDrawer()}
            activeOpacity={0.7}
            style={{ padding: 4 }}
          >
            <Ionicons name="menu-outline" size={24} color={theme.onSurface} />
          </TouchableOpacity>

          {/* Model status pill */}
          <TouchableOpacity
            onPress={() =>
              isLoaded ? unload() : router.push("/(app)/models" as any)
            }
            activeOpacity={0.8}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 20,
              backgroundColor: isLoaded
                ? theme.tertiary + "22"
                : theme.surfaceContainerHigh,
            }}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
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
            )}
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 12,
                color: isLoaded ? theme.tertiary : theme.onSurfaceVariant,
              }}
            >
              {isLoading
                ? "Loading..."
                : isLoaded
                  ? (activeModel?.name ?? "Model active")
                  : "No model loaded"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => createSession()}
            activeOpacity={0.7}
            style={{ padding: 4 }}
          >
            <Ionicons name="add-outline" size={24} color={theme.onSurface} />
          </TouchableOpacity>
        </View>

        {/* Model error */}
        {error && (
          <View
            style={{
              marginHorizontal: 16,
              marginBottom: 8,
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

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          {/* Messages */}
          {messages.length === 0 ? (
            // Empty state
            <View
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
                  letterSpacing: -0.4,
                  textAlign: "center",
                }}
              >
                {isLoaded ? "Start chatting" : "Load a model first"}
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
                {isLoaded
                  ? "Your conversation runs fully on-device. No data leaves your phone."
                  : "Go to Model Hub to download and load a GGUF model."}
              </Text>
              {!isLoaded && (
                <TouchableOpacity
                  onPress={() => router.push("/(app)/models" as any)}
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
                    Open Model Hub
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={renderMessage}
              contentContainerStyle={{ paddingTop: 16, paddingBottom: 8 }}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() =>
                listRef.current?.scrollToEnd({ animated: true })
              }
            />
          )}

          {/* Input bar */}
          <View
            style={{
              paddingHorizontal: 16,
              paddingBottom: 24,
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
              }}
            >
              <TextInput
                value={input}
                onChangeText={setInput}
                placeholder={
                  isLoaded
                    ? "Ask anything..."
                    : "Load a model to start chatting..."
                }
                placeholderTextColor={theme.onSurfaceVariant + "99"}
                multiline
                editable={isLoaded && !isGenerating}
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
                {/* Stop button while generating */}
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
                    disabled={!isLoaded || !input.trim()}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: 10,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor:
                        isLoaded && input.trim()
                          ? theme.primary
                          : theme.surfaceContainerHighest,
                    }}
                  >
                    <Ionicons
                      name="arrow-up"
                      size={18}
                      color={
                        isLoaded && input.trim()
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
    </View>
  );
}
