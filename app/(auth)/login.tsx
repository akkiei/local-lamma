import { View, Text, TouchableOpacity, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { useSSO } from "@clerk/clerk-expo";
import * as WebBrowser from "expo-web-browser";
import { useTheme } from "@/hooks/useTheme";
import { useEffect } from "react";
import { useAuth } from "@clerk/clerk-expo";
import { useRouter } from "expo-router";
WebBrowser.maybeCompleteAuthSession();

const { width } = Dimensions.get("window");

export default function LoginScreen() {
  const { theme, isDark } = useTheme();
  const { startSSOFlow: startGoogle } = useSSO();
  const { startSSOFlow: startApple } = useSSO();
  const { isSignedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      router.replace("/(app)");
    }
  }, [isSignedIn]);

  const handleGoogle = async () => {
    try {
      const { createdSessionId, setActive } = await startGoogle({
        strategy: "oauth_google",
      });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
      }
    } catch (e) {
      console.error("Google SSO error:", e);
    }
  };

  const handleApple = async () => {
    try {
      const { createdSessionId, setActive } = await startApple({
        strategy: "oauth_apple",
      });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
      }
    } catch (e) {
      console.error("Apple SSO error:", e);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.surface }}>
      {/* Ambient glow orbs */}
      <View
        style={{
          position: "absolute",
          width: width * 0.8,
          height: width * 0.8,
          borderRadius: width,
          top: -width * 0.2,
          left: -width * 0.2,
          backgroundColor: theme.glowA,
          transform: [{ scaleY: 0.6 }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: width * 0.9,
          height: width * 0.9,
          borderRadius: width,
          bottom: -width * 0.3,
          right: -width * 0.2,
          backgroundColor: theme.glowB,
          transform: [{ scaleY: 0.6 }],
        }}
      />

      <SafeAreaView
        style={{ flex: 1, paddingHorizontal: 24, justifyContent: "center" }}
      >
        {/* Brand header */}
        <View style={{ marginBottom: 48, paddingLeft: 4 }}>
          <Text
            style={{
              fontFamily: "Inter_900Black",
              fontSize: 60,
              lineHeight: 64,
              letterSpacing: -2,
              color: theme.onSurface,
            }}
          >
            Local Lamma
          </Text>
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 18,
              lineHeight: 28,
              color: theme.onSurfaceVariant,
              marginTop: 16,
              maxWidth: 260,
            }}
          >
            {isDark
              ? "Enter the silence.\nAuthenticate to continue."
              : "Run AI models locally.\nNo cloud, no compromise."}
          </Text>
        </View>

        {/* Glass card */}
        <BlurView
          intensity={isDark ? 16 : 24}
          tint={isDark ? "dark" : "light"}
          style={{ borderRadius: 24, overflow: "hidden" }}
        >
          <View
            style={{
              backgroundColor: theme.glassBackground,
              padding: 32,
              gap: 16,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 11,
                letterSpacing: 1.5,
                textTransform: "uppercase",
                color: theme.outline,
                marginBottom: 4,
              }}
            >
              Access Gateway
            </Text>

            <SSOButton
              label="Continue with Google"
              icon={<GoogleIcon />}
              theme={theme}
              onPress={handleGoogle}
            />

            <SSOButton
              label="Continue with Apple"
              icon={<AppleIcon color={theme.onSurface} />}
              theme={theme}
              onPress={handleApple}
            />

            {isDark && (
              <LinearGradient
                colors={[theme.primary, theme.primaryContainer]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ borderRadius: 12, marginTop: 4 }}
              >
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={handleGoogle}
                  style={{
                    height: 56,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter_600SemiBold",
                      color: theme.onPrimary,
                      fontSize: 15,
                    }}
                  >
                    Sign in
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
            )}

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 8,
                gap: 4,
              }}
            >
              <Text
                style={{ fontSize: 12, color: theme.outline, opacity: 0.6 }}
              >
                🔒
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 12,
                  letterSpacing: 0.5,
                  color: theme.outline,
                  opacity: 0.6,
                }}
              >
                Secure E2E Encryption
              </Text>
            </View>
          </View>
        </BlurView>
      </SafeAreaView>
    </View>
  );
}

function SSOButton({
  label,
  icon,
  theme,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  theme: any;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      style={{
        backgroundColor: theme.surfaceContainerLowest,
        borderRadius: 12,
        height: 56,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        shadowColor: theme.onSurface,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.04,
        shadowRadius: 12,
        elevation: 2,
      }}
    >
      {icon}
      <Text
        style={{
          fontFamily: "Inter_500Medium",
          fontSize: 15,
          color: theme.onSurface,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function GoogleIcon() {
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#4285F4",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{ color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold" }}
      >
        G
      </Text>
    </View>
  );
}

function AppleIcon({ color }: { color: string }) {
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: color,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{ color: color === "#ffffff" ? "#000" : "#fff", fontSize: 13 }}
      ></Text>
    </View>
  );
}
