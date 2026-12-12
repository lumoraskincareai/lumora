import { Tabs, useRouter } from "expo-router";
import {
  ListChecks,
  PackagePlus,
  Star,
  ScanLine,
  ScanFace,
  Camera,
  ChevronRight,
} from "lucide-react-native";
import React, { useState } from "react";
import { View, Pressable, Modal } from "react-native";
import { Text } from "../../../components/ui/Text";
import { useTheme } from "../../../src/theme/ThemeContext";
import { iconColors } from "../../../src/theme/iconColors";
import { TabBar } from "../../../components/navigation/TabBar";

function QuickActionSheet({ visible, onClose, theme }: any) {
  const router = useRouter();

  const actions = [
    {
      label: "Log a skin check-in",
      route: "/(main)/(tabs)/home",
      icon: Camera,
      color: iconColors.purple,
    },
    {
      label: "Scan your face",
      route: "/(main)/face-scan",
      icon: ScanFace,
      color: iconColors.pink,
    },
    {
      label: "Create routine",
      route: "/(main)/routine-builder",
      icon: ListChecks,
      color: iconColors.blue,
    },
    {
      label: "Add product",
      route: "/(main)/add-my-product",
      icon: PackagePlus,
      color: iconColors.teal,
    },
    {
      label: "Write a review",
      route: "/(main)/share-review",
      icon: Star,
      color: iconColors.pink,
    },
    {
      label: "Is this right for me?",
      route: "/(main)/scan-product",
      icon: ScanLine,
      color: iconColors.purple,
    },
  ];
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 justify-end"
        style={{ backgroundColor: "rgba(0,0,0,0.4)" }}
        onPress={onClose}
      >
        <View
          className="rounded-t-3xl p-5"
          style={{ backgroundColor: theme.background }}
        >
          <Text
            className="text-base font-semibold mb-4"
            style={{ color: theme.foreground }}
          >
            Quick actions
          </Text>
          {actions.map((a) => (
            <Pressable
              key={a.route}
              onPress={() => {
                onClose();
                router.push(a.route as any);
              }}
              className="flex-row items-center gap-3 py-3"
              style={{ borderBottomWidth: 1, borderBottomColor: theme.border }}
            >
              <View
                className="w-10 h-10 rounded-full items-center justify-center"
                style={{ backgroundColor: `${a.color}22` }}
              >
                <a.icon size={18} color={a.color} />
              </View>
              <Text
                className="flex-1 text-sm font-medium"
                style={{ color: theme.foreground }}
              >
                {a.label}
              </Text>
              <ChevronRight size={16} color={theme.muted} />
            </Pressable>
          ))}
        </View>
      </Pressable>
    </Modal>
  );
}

export default function TabsLayout() {
  const { theme } = useTheme();
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <>
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <TabBar {...props} onAdd={() => setSheetOpen(true)} />}
      >
        {/* Order here is the order in the bar; labels, icons and colours live in TabBar. */}
        <Tabs.Screen name="home" options={{ title: "Home" }} />
        <Tabs.Screen name="explore" options={{ title: "Explore" }} />
        <Tabs.Screen name="add-action" options={{ title: "Quick actions" }} />
        <Tabs.Screen name="community" options={{ title: "Community" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
        {/* No button in the bar, but the route still works. */}
        <Tabs.Screen name="routine" options={{ href: null }} />
      </Tabs>

      <QuickActionSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        theme={theme}
      />
    </>
  );
}
