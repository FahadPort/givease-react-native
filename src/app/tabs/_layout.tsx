import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { StyleSheet } from "react-native";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#FFFFFF",
        tabBarInactiveTintColor: "#4B67AC",
        tabBarActiveBackgroundColor: "#29ACE3",
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: styles.label,
        tabBarItemStyle: styles.item,
        tabBarStyle: styles.bar,
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="home-outline"
              size={size}
              color={focused ? "#FFFFFF" : "#4166A4"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="events"
        options={{
          title: "Events",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="calendar-outline"
              size={size}
              color={focused ? "#FFFFFF" : "#4166A4"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="give"
        options={{
          title: "Give",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="heart-outline"
              size={size}
              color={focused ? "#FFFFFF" : "#4166A4"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="nonprofits"
        options={{
          title: "Nonprofits",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="people-outline"
              size={size}
              color={focused ? "#FFFFFF" : "#4166A4"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: "More",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="ellipsis-horizontal"
              size={size}
              color={focused ? "#FFFFFF" : "#4166A4"}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 18,
    height: 78,
    marginHorizontal: 28,
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 6,
    backgroundColor: "#F8F9FB",
    borderTopWidth: 0,
    borderRadius: 40,
    elevation: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  item: {
    marginHorizontal: 2,
    marginVertical: 6,
    borderRadius: 32,
    overflow: "hidden",
  },
  label: {
    fontSize: 11,
    fontWeight: "500",
    marginBottom: 4,
  },
});
