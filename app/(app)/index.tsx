import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "expo-router";
import { DrawerNavigationProp } from "@react-navigation/drawer";
import { useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { styles } from "../../styles/index.styles";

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
    title: "Write code",
    description: "Debug, refactor, or generate code snippets in any language.",
    prompt: "Write some interesting piece of code in Python",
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

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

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
  const [input, setInput] = useState("");

  return (
    <View style={[styles.root, { backgroundColor: theme.surface }]}>
      <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
        {/* Header */}
        <View
          style={[styles.header, { backgroundColor: theme.surface + "CC" }]}
        >
          <TouchableOpacity
            onPress={() => navigation.openDrawer()}
            style={styles.menuBtn}
            activeOpacity={0.7}
          >
            <Ionicons name="menu-outline" size={24} color={theme.onSurface} />
          </TouchableOpacity>

          <Text style={[styles.headerTitle, { color: theme.onSurface }]}>
            Local Lamma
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
          >
            {/* Welcome */}
            <View style={styles.welcome}>
              <Text style={[styles.greeting, { color: theme.onSurface }]}>
                {getGreeting()}.
              </Text>
              <Text
                style={[styles.subtitle, { color: theme.onSurfaceVariant }]}
              >
                {(getGreetingSubText() || "Hello") +
                  ", " +
                  (user?.firstName ?? "there")}
                !
              </Text>
            </View>

            {/* Suggestion cards */}
            <View style={styles.cards}>
              {SUGGESTIONS.map((card) => (
                <TouchableOpacity
                  key={card.title}
                  activeOpacity={0.8}
                  onPress={() => setInput(card.prompt)}
                  style={[
                    styles.card,
                    {
                      backgroundColor: theme.surfaceContainerLowest,
                      shadowColor: theme.onSurface,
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
                  <Text style={[styles.cardTitle, { color: theme.onSurface }]}>
                    {card.title}
                  </Text>
                  <Text
                    style={[styles.cardDesc, { color: theme.onSurfaceVariant }]}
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
                placeholder="Ask anything..."
                placeholderTextColor={theme.onSurfaceVariant + "99"}
                multiline
                style={[styles.input, { color: theme.onSurface }]}
              />
              <View style={styles.inputActions}>
                <View style={styles.leftActions}>
                  <TouchableOpacity activeOpacity={0.7} style={styles.iconBtn}>
                    <Ionicons
                      name="attach-outline"
                      size={22}
                      color={theme.onSurfaceVariant}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity activeOpacity={0.7} style={styles.iconBtn}>
                    <Ionicons
                      name="mic-outline"
                      size={22}
                      color={theme.onSurfaceVariant}
                    />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  activeOpacity={0.85}
                  disabled={!input.trim()}
                  style={[
                    styles.sendBtn,
                    {
                      backgroundColor: input.trim()
                        ? theme.primary
                        : theme.surfaceContainerHighest,
                    },
                  ]}
                >
                  <Ionicons
                    name="arrow-up"
                    size={18}
                    color={
                      input.trim() ? theme.onPrimary : theme.onSurfaceVariant
                    }
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
