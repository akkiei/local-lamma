import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRouter } from "expo-router";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useTheme } from "@/hooks/useTheme";
import { useModelStore } from "@/store/modelStore";
import { useInferenceStore } from "@/store/inferenceStore";
import { useChatStore } from "@/store/chatStore";
import { loadModel } from "@/lib/inference";
import { styles } from "@/styles/index.styles";

type SuggestionCard = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  prompt: string;
  accent: "tertiary" | "secondary";
};

const SUGGESTIONS: SuggestionCard[] = [
  {
    icon: "code-slash-outline",
    title: "Write some code",
    description: "Debug, refactor, or generate code snippets in any language.",
    prompt: "Write a cool piece of code in Python",
    accent: "tertiary",
  },
  {
    icon: "document-text-outline",
    title: "Draft a letter",
    description: "Emails, docs, summaries & structured writing on demand.",
    prompt: "Draft a letter to my future self",
    accent: "secondary",
  },
  {
    icon: "chatbubble-ellipses-outline",
    title: "Crack a joke",
    description:
      "Let's giggle together! Ask for jokes, puns, or funny stories.",
    prompt: "Tell me a joke",
    accent: "secondary",
  },
  {
    icon: "help-circle-outline",
    title: "Get help",
    description: "Troubleshooting, explanations, or learning new concepts.",
    prompt: "Explain how LLM works in simple terms",
    accent: "tertiary",
  },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const getGreetingSubText = () => {
  const greetings = [
    "Hello",
    "Hi there",
    "Greetings",
    "Welcome back",
    "Hey",
    "Howdy",
    "Salutations",
  ];
  return greetings[Math.floor(Math.random() * greetings.length)];
};

export default function HomeScreen() {
  const { theme } = useTheme();
  const { user } = useUser();
  const navigation = useNavigation<DrawerNavigationProp<any>>();
  const router = useRouter();
  const { models } = useModelStore();
  const { isLoaded, isLoading, modelId: loadedModelId } = useInferenceStore();
  const { createSession, setActive } = useChatStore();
  const [input, setInput] = useState("");
  const [selectedModelId, setSelectedModelId] = useState<string | null>(
    loadedModelId ?? models[0]?.id ?? null,
  );

  const selectedModel = models.find((m) => m.id === selectedModelId);
  const isSelectedLoaded = loadedModelId === selectedModelId && isLoaded;

  const handleSelectModel = async (modelId: string) => {
    setSelectedModelId(modelId);
    // Load it immediately on selection
    if (loadedModelId !== modelId) {
      await loadModel(modelId);
    }
  };

  const handleSend = () => {
    if (!input.trim() || !isSelectedLoaded) return;
    const sessionId = createSession(
      selectedModelId ?? null,
      selectedModel?.name ?? null,
    );
    setActive(sessionId);
    router.push({
      pathname: "/(app)/chat",
      params: { prefill: input.trim() },
    } as any);
    setInput("");
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
              Haven
            </Text>
            <View
              style={[
                styles.avatar,
                { backgroundColor: theme.surfaceContainerHigh },
              ]}
            >
              <Text style={[styles.avatarText, { color: theme.primary }]}>
                {user?.firstName?.[0] ?? "?"}
              </Text>
            </View>
          </View>

          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
          >
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
            >
              {/* Welcome */}
              <View style={styles.welcome}>
                <Text style={[styles.greeting, { color: theme.onSurface }]}>
                  {getGreeting()}.
                </Text>
                <Text
                  style={[styles.subtitle, { color: theme.onSurfaceVariant }]}
                >
                  What can I help you with today?
                </Text>
              </View>

              {/* ── Model selector ─────────────────────────── */}
              <View style={{ marginBottom: 28 }}>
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
                  Model
                </Text>

                {/* No models downloaded */}
                {models.length === 0 && (
                  <TouchableOpacity
                    onPress={() => router.push("/(app)/models" as any)}
                    activeOpacity={0.8}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                      padding: 14,
                      borderRadius: 14,
                      backgroundColor: theme.surfaceContainerHigh,
                      borderWidth: 1,
                      borderColor: theme.outlineVariant + "40",
                      borderStyle: "dashed",
                    }}
                  >
                    <Ionicons
                      name="cloud-download-outline"
                      size={18}
                      color={theme.primary}
                    />
                    <Text
                      style={{
                        fontFamily: "Inter_500Medium",
                        fontSize: 14,
                        color: theme.primary,
                      }}
                    >
                      Download a model to get started
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={16}
                      color={theme.primary}
                      style={{ marginLeft: "auto" }}
                    />
                  </TouchableOpacity>
                )}

                {/* Model chips */}
                {models.length > 0 && (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 8 }}
                  >
                    {models.map((model) => {
                      const isSelected = selectedModelId === model.id;
                      const isThisLoaded =
                        loadedModelId === model.id && isLoaded;
                      const isThisLoading =
                        isLoading && selectedModelId === model.id;

                      return (
                        <TouchableOpacity
                          key={model.id}
                          onPress={() => handleSelectModel(model.id)}
                          activeOpacity={0.75}
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 8,
                            paddingHorizontal: 14,
                            paddingVertical: 10,
                            borderRadius: 24,
                            backgroundColor: isSelected
                              ? isThisLoaded
                                ? theme.tertiary + "1A"
                                : theme.primary + "1A"
                              : theme.surfaceContainerHigh,
                            borderWidth: 1.5,
                            borderColor: isSelected
                              ? isThisLoaded
                                ? theme.tertiary + "60"
                                : theme.primary + "60"
                              : "transparent",
                          }}
                        >
                          {/* Status dot / spinner */}
                          {isThisLoading ? (
                            <ActivityIndicator
                              size="small"
                              color={theme.primary}
                              style={{ width: 10, height: 10 }}
                            />
                          ) : (
                            <View
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: 4,
                                backgroundColor: isThisLoaded
                                  ? theme.tertiary
                                  : isSelected
                                    ? theme.primary
                                    : theme.outlineVariant,
                              }}
                            />
                          )}

                          <Text
                            style={{
                              fontFamily: isSelected
                                ? "Inter_600SemiBold"
                                : "Inter_400Regular",
                              fontSize: 13,
                              color: isSelected
                                ? isThisLoaded
                                  ? theme.tertiary
                                  : theme.primary
                                : theme.onSurfaceVariant,
                            }}
                            numberOfLines={1}
                          >
                            {model.name}
                          </Text>

                          {/* Loaded badge */}
                          {isThisLoaded && isSelected && (
                            <View
                              style={{
                                paddingHorizontal: 6,
                                paddingVertical: 2,
                                borderRadius: 4,
                                backgroundColor: theme.tertiary + "22",
                              }}
                            >
                              <Text
                                style={{
                                  fontFamily: "Inter_700Bold",
                                  fontSize: 9,
                                  color: theme.tertiary,
                                  textTransform: "uppercase",
                                  letterSpacing: 0.5,
                                }}
                              >
                                Ready
                              </Text>
                            </View>
                          )}

                          {/* Loading label */}
                          {isThisLoading && (
                            <Text
                              style={{
                                fontFamily: "Inter_400Regular",
                                fontSize: 11,
                                color: theme.onSurfaceVariant,
                              }}
                            >
                              Loading...
                            </Text>
                          )}
                        </TouchableOpacity>
                      );
                    })}

                    {/* Add more models shortcut */}
                    <TouchableOpacity
                      onPress={() => router.push("/(app)/models" as any)}
                      activeOpacity={0.7}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 6,
                        paddingHorizontal: 14,
                        paddingVertical: 10,
                        borderRadius: 24,
                        backgroundColor: theme.surfaceContainerHigh,
                        borderWidth: 1,
                        borderColor: theme.outlineVariant + "33",
                        borderStyle: "dashed",
                      }}
                    >
                      <Ionicons
                        name="add"
                        size={16}
                        color={theme.onSurfaceVariant}
                      />
                      <Text
                        style={{
                          fontFamily: "Inter_400Regular",
                          fontSize: 13,
                          color: theme.onSurfaceVariant,
                        }}
                      >
                        More
                      </Text>
                    </TouchableOpacity>
                  </ScrollView>
                )}
              </View>

              {/* Suggestion cards */}
              <View style={styles.cards}>
                {SUGGESTIONS.map((card) => (
                  <TouchableOpacity
                    key={card.title}
                    activeOpacity={models.length === 0 ? 1 : 0.8}
                    disabled={models.length === 0}
                    onPress={() => setInput(card.prompt)}
                    style={[
                      styles.card,
                      {
                        backgroundColor: theme.surfaceContainerLowest,
                        shadowColor: theme.onSurface,
                        opacity: models.length === 0 ? 0.4 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.cardIcon,
                        {
                          backgroundColor:
                            card.accent === "tertiary"
                              ? theme.tertiaryFixed
                              : theme.surfaceContainerHigh,
                        },
                      ]}
                    >
                      <Ionicons
                        name={card.icon}
                        size={20}
                        color={
                          card.accent === "tertiary"
                            ? theme.tertiary
                            : theme.primary
                        }
                      />
                    </View>
                    <Text
                      style={[styles.cardTitle, { color: theme.onSurface }]}
                    >
                      {card.title}
                    </Text>
                    <Text
                      style={[
                        styles.cardDesc,
                        { color: theme.onSurfaceVariant },
                      ]}
                    >
                      {card.description}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            {/* Input bar */}
            <View
              style={[styles.inputWrapper, { backgroundColor: theme.surface }]}
            >
              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: theme.surfaceContainerHigh,
                    shadowColor: theme.onSurface,
                  },
                ]}
              >
                <TextInput
                  value={input}
                  onChangeText={setInput}
                  placeholder={
                    models.length === 0
                      ? "Download a model first..."
                      : isSelectedLoaded
                        ? "Ask anything..."
                        : selectedModel
                          ? `Loading ${selectedModel.name}...`
                          : "Select a model above..."
                  }
                  placeholderTextColor={theme.onSurfaceVariant + "99"}
                  multiline
                  editable={isSelectedLoaded}
                  style={[styles.input, { color: theme.onSurface }]}
                />

                <View style={styles.inputActions}>
                  <View style={styles.leftActions}>
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={styles.iconBtn}
                    >
                      <Ionicons
                        name="attach-outline"
                        size={22}
                        color={theme.onSurfaceVariant}
                      />
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    disabled={!input.trim() || !isSelectedLoaded}
                    onPress={handleSend}
                    style={[
                      styles.sendBtn,
                      {
                        backgroundColor:
                          input.trim() && isSelectedLoaded
                            ? theme.primary
                            : theme.surfaceContainerHighest,
                      },
                    ]}
                  >
                    <Ionicons
                      name="arrow-up"
                      size={18}
                      color={
                        input.trim() && isSelectedLoaded
                          ? theme.onPrimary
                          : theme.onSurfaceVariant
                      }
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </View>
    </GestureHandlerRootView>
  );
}
