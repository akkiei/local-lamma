import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { DrawerContentComponentProps } from "@react-navigation/drawer";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, usePathname } from "expo-router";
import { useAuth, useUser } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { styles } from "./SideNav.styles";

type NavItem = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconActive: keyof typeof Ionicons.glyphMap;
  route: string;
};

const NAV_ITEMS: NavItem[] = [
  {
    label: "New Chat",
    icon: "add-circle-outline",
    iconActive: "add-circle",
    route: "/(app)/chat",
  },
  {
    label: "History",
    icon: "time-outline",
    iconActive: "time",
    route: "/(app)/history",
  },
  {
    label: "Models",
    icon: "hardware-chip-outline",
    iconActive: "hardware-chip",
    route: "/(app)/models",
  },
];

export default function SideNav(_props: DrawerContentComponentProps) {
  const { theme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const { signOut } = useAuth();
  const { user } = useUser();

  const isActive = (route: string) =>
    pathname === route.replace("/(app)", "") ||
    (route === "/(app)/" && pathname === "/");

  return (
    <View
      style={[styles.container, { backgroundColor: theme.surfaceContainerLow }]}
    >
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        {/* App identity */}
        <View style={styles.header}>
          <Text style={[styles.appName, { color: theme.onSurface }]}>
            Local Lamma
          </Text>
          <View style={styles.statusRow}>
            <View
              style={[styles.statusDot, { backgroundColor: theme.tertiary }]}
            />
            <Text
              style={[styles.statusText, { color: theme.onSurfaceVariant }]}
            >
              Local instance active
            </Text>
          </View>
        </View>

        {/* Nav items */}
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          <View style={styles.nav}>
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.route);
              return (
                <TouchableOpacity
                  key={item.label}
                  onPress={() => router.push(item.route as any)}
                  activeOpacity={0.7}
                  style={[
                    styles.navItem,
                    active && styles.navItemActive,
                    active && {
                      backgroundColor: theme.surfaceContainerLowest,
                      shadowColor: theme.onSurface,
                    },
                  ]}
                >
                  <Ionicons
                    name={active ? item.iconActive : item.icon}
                    size={20}
                    color={active ? theme.onSurface : theme.onSurfaceVariant}
                  />
                  <Text
                    style={[
                      styles.navLabel,
                      {
                        color: active
                          ? theme.onSurface
                          : theme.onSurfaceVariant,
                      },
                      active && styles.navLabelActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {/* Bottom: settings + user */}
        <View
          style={[
            styles.bottom,
            { borderTopColor: theme.outlineVariant + "26" },
          ]}
        >
          <TouchableOpacity
            onPress={() => router.push("/(app)/settings" as any)}
            activeOpacity={0.7}
            style={styles.navItem}
          >
            <Ionicons
              name="settings-outline"
              size={20}
              color={theme.onSurfaceVariant}
            />
            <Text style={[styles.navLabel, { color: theme.onSurfaceVariant }]}>
              Settings
            </Text>
          </TouchableOpacity>

          {/* User row */}
          <TouchableOpacity
            onPress={() => signOut()}
            activeOpacity={0.7}
            style={[
              styles.userRow,
              { backgroundColor: theme.surfaceContainer },
            ]}
          >
            <View
              style={[
                styles.avatar,
                { backgroundColor: theme.primaryContainer },
              ]}
            >
              <Text style={[styles.avatarText, { color: theme.primary }]}>
                {user?.firstName?.[0] ??
                  user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() ??
                  "?"}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text
                style={[styles.userName, { color: theme.onSurface }]}
                numberOfLines={1}
              >
                {user?.firstName ?? "User"}
              </Text>
              <Text
                style={[styles.userEmail, { color: theme.onSurfaceVariant }]}
                numberOfLines={1}
              >
                {user?.emailAddresses?.[0]?.emailAddress ?? ""}
              </Text>
            </View>
            <Ionicons
              name="log-out-outline"
              size={18}
              color={theme.onSurfaceVariant}
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}
