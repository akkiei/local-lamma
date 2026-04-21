import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Drawer } from "expo-router/drawer";
import SideNav from "@/components/ui/SideNav";

export default function AppLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        drawerContent={(props) => <SideNav {...props} />}
        screenOptions={{ headerShown: false, drawerType: "slide" }}
      />
    </GestureHandlerRootView>
  );
}
