import { BudgetProvider } from "@/src/context/BudgetContext";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { View } from "react-native";

import { FontAwesome } from "@expo/vector-icons";
import Feather from "@expo/vector-icons/Feather";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function TabLayout() {
  return (
    <BudgetProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarShowLabel: false,

          tabBarStyle: {
            position: "absolute",
            bottom: 22,
            marginHorizontal: 10,
            height: 50,
            backgroundColor: "white",
            borderRadius: 40,
            paddingTop: 4,
            borderWidth: 1,
            borderColor: "rgba(103, 230, 135, 0.85)",
          },

          tabBarItemStyle: {
            justifyContent: "center",
            alignItems: "center",
          },

          tabBarActiveTintColor: "rgba(83, 226, 119, 0.85)",
          tabBarInactiveTintColor: "rgba(37, 37, 37, 0.85)",
        }}
      >
        {/* Home */}
        <Tabs.Screen
          name="home/index"
          options={{
            tabBarIcon: ({ color, focused }) => (
              <View
                style={{
                  width: 55,
                  height: 40,
                  marginTop: 3,
                  backgroundColor: focused
                    ? "rgba(183, 212, 238, 0.4)"
                    : "transparent",
                  borderRadius: 40,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Feather name="home" size={28} color={color} />
              </View>
            ),
          }}
        />

        {/* Reels */}
        <Tabs.Screen
          name="coop/index"
          options={{
            tabBarIcon: ({ color, focused }) => (
              <View
                style={{
                  width: 55,
                  height: 40,
                  marginTop: 3,
                  backgroundColor: focused
                    ? "rgba(183, 212, 238, 0.4)"
                    : "transparent",
                  borderRadius: 20,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <FontAwesome
                  style={{ alignItems: "center" }}
                  name="film"
                  size={22}
                  color={color}
                />
              </View>
            ),
          }}
        />

        {/* Marketplace */}
        <Tabs.Screen
          name="expense/index"
          options={{
            tabBarIcon: ({ color, focused }) => (
              <View
                style={{
                  width: 55,
                  height: 40,
                  marginTop: 3,
                  backgroundColor: focused
                    ? "rgba(183, 212, 238, 0.4)"
                    : "transparent",
                  borderRadius: 20,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <MaterialCommunityIcons
                  name="storefront-outline"
                  size={28}
                  color={color}
                />
              </View>
            ),
          }}
        />

        {/* Group */}
        <Tabs.Screen
          name="notification/index"
          options={{
            tabBarIcon: ({ color, focused }) => (
              <View
                style={{
                  width: 55,
                  height: 40,
                  marginTop: 3,
                  backgroundColor: focused
                    ? "rgba(183, 212, 238, 0.4)"
                    : "transparent",
                  borderRadius: 20,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <MaterialCommunityIcons
                  name="account-group-outline"
                  size={28}
                  color={color}
                />
              </View>
            ),
          }}
        />

        {/* Profile */}
        <Tabs.Screen
          name="profile/index"
          options={{
            tabBarIcon: ({ color, focused }) => (
              <View
                style={{
                  width: 55,
                  height: 40,
                  marginTop: 3,
                  backgroundColor: focused
                    ? "rgba(183, 212, 238, 0.4)"
                    : "transparent",
                  borderRadius: 20,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Ionicons
                  name="notifications-outline"
                  size={28}
                  color={color}
                />
              </View>
            ),
          }}
        />
      </Tabs>
    </BudgetProvider>
  );
}
