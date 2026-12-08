import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { Text } from "../../components/poppins";

type UserType = {
  id?: number | string;
  full_name?: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  profile_img?: string | null;
  avatar?: string | null;
  profile_image?: string | null;
  image?: string | null;
  membership_type?: string;
  role?: string;
  events_count?: number | string;
  nonprofits_count?: number | string;
  total_given?: number | string;
};

type MenuItem = {
  id: string;
  title: string;
  iconLibrary: "ionicons" | "material";
  iconName: string;
  iconColor: string;
  route?: string;
};

const MENU_ITEMS: MenuItem[] = [
  {
    id: "my-event",
    title: "My Event",
    iconLibrary: "ionicons",
    iconName: "calendar-outline",
    iconColor: "#1E468C",
  },
  {
    id: "my-donations",
    title: "My Donations",
    iconLibrary: "ionicons",
    iconName: "heart-outline",
    iconColor: "#1E468C",
  },
  {
    id: "favorite-nonprofits",
    title: "Favorite Nonprofits",
    iconLibrary: "ionicons",
    iconName: "bookmark",
    iconColor: "#1E468C",
  },
  {
    id: "my-membership",
    title: "My Membership",
    iconLibrary: "material",
    iconName: "diamond-stone",
    iconColor: "#F5C518",
  },
  {
    id: "impact-dashboard",
    title: "Impact Dashboard",
    iconLibrary: "material",
    iconName: "chart-box-outline",
    iconColor: "#1E468C",
  },
  {
    id: "settings",
    title: "Settings",
    iconLibrary: "ionicons",
    iconName: "settings-outline",
    iconColor: "#1E468C",
  },
];

export default function MemberDashboardScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ user?: string }>();
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 360;

  const [user, setUser] = useState<UserType | null>(null);

  // Screen focus hone par SecureStore ("auth_user") se user data load karein
  useFocusEffect(
    useCallback(() => {
      const loadUserData = async () => {
        try {
          if (params?.user) {
            const parsedFromParams = JSON.parse(params.user);
            setUser(parsedFromParams);
            await SecureStore.setItemAsync(
              "auth_user",
              JSON.stringify(parsedFromParams),
            );
            return;
          }

          const storedUser = await SecureStore.getItemAsync("auth_user");
          if (storedUser) {
            setUser(JSON.parse(storedUser));
          }
        } catch (error) {
          console.log("Error loading user profile:", error);
        }
      };

      loadUserData();
    }, [params?.user]),
  );

  // Laravel ke 'full_name' se first name nikal kar capitalize karein (e.g. "john doe" -> "John")
  const rawName = user?.first_name || user?.full_name || user?.name || "";
  const firstName = rawName.trim().split(" ")[0];
  const displayName = firstName
    ? firstName.charAt(0).toUpperCase() + firstName.slice(1)
    : "Member";

  // Laravel response mein 'profile_img' aata hai
  const avatarUri =
    user?.profile_img ||
    user?.avatar ||
    user?.profile_image ||
    user?.image ||
    null;

  // Dynamic Membership Badge
  const membershipTitle =
    user?.membership_type || user?.role || "Champion Member";

  // Dynamic Stats (API se aayein to wo, warna default 0)
  const stats = [
    {
      id: "events",
      value: String(user?.events_count ?? "0"),
      label: "Events/Year",
    },
    {
      id: "nonprofits",
      value: String(user?.nonprofits_count ?? "0").padStart(2, "0"),
      label: "Nonprofits\nSupported",
    },
    {
      id: "given",
      value: `$${Number(user?.total_given ?? 0).toLocaleString()}`,
      label: "Total Given",
    },
  ];

  const handleMenuPress = (item: MenuItem) => {
    if (item.route) {
      router.push(item.route as any);
    }
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            await SecureStore.deleteItemAsync("auth_token");
            await SecureStore.deleteItemAsync("auth_user");
            setUser(null);
          } catch (error) {
            console.log("Logout error:", error);
          } finally {
            router.dismissAll();
            router.replace("/onboarding");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: isSmallScreen ? 14 : 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header / Profile Section */}
        <View style={styles.headerRow}>
          <View
            style={[
              styles.avatarWrapper,
              isSmallScreen && { width: 86, height: 86, borderRadius: 43 },
            ]}
          >
            <Image
              source={
                avatarUri
                  ? { uri: avatarUri }
                  : require("../../../assets/images/membership/profile.png")
              }
              style={[styles.avatar, isSmallScreen && { borderRadius: 39 }]}
              resizeMode="cover"
            />
          </View>

          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeLabel}>Welcome back,</Text>
            <Text
              style={[styles.userName, isSmallScreen && { fontSize: 23 }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {displayName}!
            </Text>

            <View style={styles.badgePill}>
              <Ionicons name="trophy-outline" size={16} color="#F5C518" />
              <Text style={styles.badgeText}>{membershipTitle}</Text>
            </View>
          </View>
        </View>

        {/* Stats Cards Row */}
        <View style={styles.statsRow}>
          {stats.map((stat) => (
            <View key={stat.id} style={styles.statCard}>
              <Text
                style={[styles.statValue, isSmallScreen && { fontSize: 16 }]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {stat.value}
              </Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Navigation Menu List */}
        <View style={styles.menuList}>
          {MENU_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuCard}
              activeOpacity={0.75}
              onPress={() => handleMenuPress(item)}
            >
              <View style={styles.menuLeft}>
                <View style={styles.iconBox}>
                  {item.iconLibrary === "ionicons" ? (
                    <Ionicons
                      name={item.iconName as any}
                      size={22}
                      color={item.iconColor}
                    />
                  ) : (
                    <MaterialCommunityIcons
                      name={item.iconName as any}
                      size={22}
                      color={item.iconColor}
                    />
                  )}
                </View>
                <Text style={styles.menuTitle}>{item.title}</Text>
              </View>

              <Ionicons name="chevron-forward" size={20} color="#1E468C" />
            </TouchableOpacity>
          ))}

          {/* Log Out Card */}
          <TouchableOpacity
            style={styles.logoutCard}
            activeOpacity={0.75}
            onPress={handleLogout}
          >
            <View style={styles.menuLeft}>
              <View style={styles.iconBox}>
                <Ionicons name="log-out-outline" size={22} color="#DC2626" />
              </View>
              <Text style={styles.logoutTitle}>Log Out</Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color="#DC2626" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollContent: {
    paddingTop: Platform.OS === "android" ? 54 : 24,
    paddingBottom: 110,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
  },
  avatarWrapper: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: "#FFFFFF",
    padding: 4,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    marginRight: 16,
  },
  avatar: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },
  welcomeContainer: {
    flex: 1,
    justifyContent: "center",
  },
  welcomeLabel: {
    fontSize: 15,
    color: "#64748B",
    fontWeight: "400",
    marginBottom: 2,
  },
  userName: {
    fontSize: 28,
    fontWeight: "700",
    color: "#1E468C",
    fontFamily: "Poppins-Bold",
    marginBottom: 10,
  },
  badgePill: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "#234B8E",
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 20,
    gap: 6,
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#E6F1F8",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E468C",
    fontFamily: "Poppins-Bold",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11.5,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 15,
  },
  menuList: {
    gap: 12,
  },
  menuCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  logoutCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginTop: 4,
  },
  menuLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    flex: 1,
  },
  iconBox: {
    width: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  menuTitle: {
    fontSize: 15.5,
    fontWeight: "600",
    color: "#1E468C",
  },
  logoutTitle: {
    fontSize: 15.5,
    fontWeight: "600",
    color: "#DC2626",
  },
});
