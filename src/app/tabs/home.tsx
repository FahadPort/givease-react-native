import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  ImageBackground,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text, TextInput } from "../../components/poppins";
import { useEvents } from "../../services/events";

type QuickAction = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const QUICK_ACTIONS: QuickAction[] = [
  { id: "1", label: "Find\nEvents", icon: "sparkles-outline" },
  { id: "2", label: "Support\nNonprofits", icon: "heart-outline" },
  { id: "3", label: "Partner with\nPurpose", icon: "bulb-outline" },
  { id: "4", label: "Plan with\nImpact", icon: "trending-up-outline" },
];

export default function HomeTab() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedActionId, setSelectedActionId] = useState("1");
  const { events, loading, error, reload } = useEvents();

  const featuredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return events;

    return events.filter((event) =>
      [event.title, event.location, event.organizer, event.description]
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [events, searchQuery]);

  const renderHeader = () => (
    <>
      {/* Top Header: GIVEASE Logo + Bell Icon */}
      <View style={styles.headerRow}>
        <View style={styles.headerSpacer} />
        <Image
          source={require("../../../assets/images/home/logo-text.png")}
          style={styles.logoImage}
          resizeMode="contain"
        />
        <TouchableOpacity
          activeOpacity={0.75}
          style={styles.bellButton}
          onPress={() => console.log("Notifications pressed")}
        >
          <Ionicons name="notifications-outline" size={24} color="#25A5E3" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={19} color="#7A869A" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search events, nonprofits, or causes..."
          placeholderTextColor="#8C96A6"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Hero Banner */}
      <ImageBackground
        source={require("../../../assets/images/home/hero-image.png")}
        style={styles.heroBanner}
        resizeMode="cover"
      >
        <View style={styles.heroOverlay}>
          <Text style={styles.heroTitle}>People.{"\n"}Events.</Text>
          <Text style={styles.heroSubtitle}>Greater Impact.</Text>
        </View>
      </ImageBackground>

      {/* 4 Quick Action Cards */}
      <View style={styles.actionsRow}>
        {QUICK_ACTIONS.map((item) => {
          const isActive = item.id === selectedActionId;
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              style={[
                styles.actionCard,
                isActive ? styles.actionCardActive : styles.actionCardInactive,
              ]}
              onPress={() => setSelectedActionId(item.id)}
            >
              <Ionicons
                name={item.icon}
                size={28}
                color={isActive ? "#FFFFFF" : "#3A5F9E"}
              />
              <Text
                style={[
                  styles.actionLabel,
                  isActive
                    ? styles.actionLabelActive
                    : styles.actionLabelInactive,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Featured Events Section Header */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Events</Text>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => router.push("/tabs/events")}
        >
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      data={loading || error ? [] : featuredEvents}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={renderHeader}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      bounces={true}
      overScrollMode="always"
      ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      ListEmptyComponent={
        <View style={styles.statusContainer}>
          {loading ? (
            <View style={styles.loadingCard}>
              <View style={styles.loadingSpinner}>
                <ActivityIndicator size="large" color="#25A5E3" />
              </View>
              <Text style={styles.loadingTitle}>Finding events</Text>
              <Text style={styles.loadingSubtitle}>
                Loading the latest events for you
              </Text>
            </View>
          ) : error ? (
            <>
              <Text style={styles.statusText}>{error}</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.retryButton}
                onPress={reload}
              >
                <Text style={styles.retryText}>Try Again</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.statusText}>No events found.</Text>
          )}
        </View>
      }
      renderItem={({ item: event }) => (
        <View style={styles.cardWrapper}>
          <TouchableOpacity
            activeOpacity={0.88}
            style={styles.eventCard}
            onPress={() =>
              router.push({
                pathname: "/event-detail",
                params: {
                  month: event.month,
                  day: event.day,
                  title: event.title,
                  location: event.location,
                  organizer: event.organizer,
                  dateTime: event.dateTime,
                  venue: event.venue,
                  description: event.description,
                  imageUrl: event.imageUrl || "",
                  category: event.category,
                  eventType: event.eventType,
                  cause: event.cause,
                },
              })
            }
          >
            {/* Left Date Badge */}
            <View style={styles.dateBadge}>
              <Text style={styles.dateMonth}>{event.month}</Text>
              <Text style={styles.dateDay}>{event.day}</Text>
            </View>

            {/* Middle Event Info */}
            <View style={styles.eventInfo}>
              <Text style={styles.eventTitle} numberOfLines={1}>
                {event.title}
              </Text>
              <Text style={styles.eventLocation}>{event.location}</Text>
              <Text style={styles.eventOrganizer} numberOfLines={1}>
                {event.organizer}
              </Text>
            </View>

            {/* Right Arrow Button */}
            <View style={styles.arrowCircle}>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    paddingTop: 48,
    paddingBottom: 120,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  headerSpacer: {
    width: 32,
  },
  logoImage: {
    width: 195,
    height: 38,
  },
  bellButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E6EBF2",
    marginHorizontal: 18,
    paddingHorizontal: 15,
    height: 44,
    marginBottom: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: "#1F2937",
  },
  heroBanner: {
    width: "100%",
    height: 190,
    marginBottom: 16,
  },
  heroOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.28)",
    justifyContent: "center",
    paddingHorizontal: 22,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "700",
    lineHeight: 38,
  },
  heroSubtitle: {
    color: "#F1F5F9",
    fontSize: 18,
    fontWeight: "500",
    marginTop: 6,
  },
  actionsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 20,
  },
  actionCard: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 96,
  },
  actionCardActive: {
    backgroundColor: "#25A5E3",
    shadowColor: "#25A5E3",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 4,
  },
  actionCardInactive: {
    backgroundColor: "#F7F9FC",
    borderWidth: 1,
    borderColor: "#E8EDF4",
  },
  actionLabel: {
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
    lineHeight: 14,
  },
  actionLabelActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  actionLabelInactive: {
    color: "#3A5F9E",
    fontWeight: "500",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "500",
    color: "#3A5F9E",
  },
  seeAllText: {
    fontSize: 13.5,
    fontWeight: "600",
    color: "#25A5E3",
  },
  cardWrapper: {
    paddingHorizontal: 18,
  },
  statusContainer: {
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 24,
  },
  loadingCard: {
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderRadius: 18,
    backgroundColor: "#F8FBFF",
    borderWidth: 1,
    borderColor: "#E8F1FA",
  },
  loadingSpinner: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 29,
    backgroundColor: "#E6F5FC",
    marginBottom: 14,
  },
  loadingTitle: {
    color: "#3A5F9E",
    fontSize: 16,
    fontWeight: "600",
  },
  loadingSubtitle: {
    color: "#7A869A",
    fontSize: 12.5,
    marginTop: 4,
    textAlign: "center",
  },
  statusText: {
    color: "#64748B",
    fontSize: 14,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: "#25A5E3",
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  eventCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#EDF1F7",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  dateBadge: {
    width: 64,
    height: 68,
    borderRadius: 12,
    backgroundColor: "#4663A6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  dateMonth: {
    color: "#E2E8F0",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  dateDay: {
    color: "#FFFFFF",
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 30,
  },
  eventInfo: {
    flex: 1,
    paddingRight: 8,
  },
  eventTitle: {
    fontSize: 15.5,
    fontWeight: "700",
    color: "#3A5F9E",
    marginBottom: 3,
  },
  eventLocation: {
    fontSize: 11.5,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 2,
  },
  eventOrganizer: {
    fontSize: 12,
    color: "#7A869A",
  },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#25A5E3",
    alignItems: "center",
    justifyContent: "center",
  },
});
