import React, { useEffect } from "react";
import { Pressable, View } from "react-native";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Compass, House, Plus, User, Users, type LucideIcon } from "lucide-react-native";
import { Text } from "../ui/Text";
import { useTheme } from "../../src/theme/ThemeContext";
import { iconColors } from "../../src/theme/iconColors";
import { selectionHaptic, tapHaptic } from "../../src/lib/haptics";

// The tabs shown in the bar, by route name, in order. Routes not listed here
// (like "routine") still work but get no button. "add-action" is the + button.
const TABS: Record<string, { label: string; Icon: LucideIcon; tone: string }> = {
  home: { label: "Home", Icon: House, tone: iconColors.pink },
  explore: { label: "Explore", Icon: Compass, tone: iconColors.teal },
  community: { label: "Community", Icon: Users, tone: iconColors.purple },
  profile: { label: "Profile", Icon: User, tone: iconColors.amber },
};
const ADD_ROUTE = "add-action";

/**
 * A floating, rounded tab bar. Each tab has its own colour (the same ones as
 * the home tiles); the active tab gets a filled icon bubble and a small bounce.
 * The bar sits in normal layout (not absolutely positioned), so screens never
 * need extra bottom padding to stay clear of it.
 */
export function TabBar({ state, navigation, onAdd }: BottomTabBarProps & { onAdd: () => void }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const activeName = state.routes[state.index]?.name;

  return (
    <View style={{ backgroundColor: theme.background, paddingHorizontal: 14, paddingTop: 6, paddingBottom: insets.bottom + 10 }}>
      <View
        className="flex-row items-center rounded-[28px] px-1.5"
        style={{
          height: 70,
          backgroundColor: theme.card,
          borderWidth: 1,
          borderColor: theme.border,
          shadowColor: "#2A1620",
          shadowOpacity: 0.1,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          elevation: 10,
        }}
      >
        {state.routes.map((route) => {
          if (route.name === ADD_ROUTE) {
            return <AddButton key={route.key} onPress={onAdd} />;
          }
          const tab = TABS[route.name];
          if (!tab) return null;

          const focused = route.name === activeName;
          const onPress = () => {
            const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              selectionHaptic();
              navigation.navigate(route.name, route.params);
            }
          };
          return (
            <TabButton
              key={route.key}
              {...tab}
              focused={focused}
              onPress={onPress}
              onLongPress={() => navigation.emit({ type: "tabLongPress", target: route.key })}
            />
          );
        })}
      </View>
    </View>
  );
}

function TabButton({
  label,
  Icon,
  tone,
  focused,
  onPress,
  onLongPress,
}: {
  label: string;
  Icon: LucideIcon;
  tone: string;
  focused: boolean;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const { theme } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(focused ? 1 : 0.9);

  useEffect(() => {
    const to = focused ? 1 : 0.9;
    scale.value = reduceMotion ? to : withSpring(to, { damping: 12, stiffness: 260 });
  }, [focused, reduceMotion, scale]);
  const bubble = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      className="flex-1 items-center justify-center"
      style={{ height: "100%" }}
    >
      <Animated.View
        style={[
          {
            width: 40,
            height: 32,
            borderRadius: 12,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: focused ? tone : "transparent",
          },
          bubble,
        ]}
      >
        <Icon size={20} color={focused ? "#FFFFFF" : `${tone}B3`} strokeWidth={focused ? 2.4 : 2} />
      </Animated.View>
      <Text
        className="text-[11px] mt-1"
        numberOfLines={1}
        style={{ color: focused ? tone : theme.muted, fontWeight: focused ? "800" : "600" }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function AddButton({ onPress }: { onPress: () => void }) {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={() => {
        tapHaptic();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel="Quick actions"
      className="items-center justify-center"
      style={{ width: 64, height: "100%" }}
    >
      <View
        style={{
          borderRadius: 18,
          shadowColor: theme.primary,
          shadowOpacity: 0.35,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 5 },
          elevation: 6,
        }}
      >
        <LinearGradient
          colors={theme.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ width: 52, height: 52, borderRadius: 18, alignItems: "center", justifyContent: "center" }}
        >
          <Plus size={26} color="#FFFFFF" strokeWidth={2.6} />
        </LinearGradient>
      </View>
    </Pressable>
  );
}
