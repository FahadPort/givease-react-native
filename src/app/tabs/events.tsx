import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ImageBackground,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text, TextInput } from "../../components/poppins";
import { useEvents } from "../../services/events";

const FILTER_PILLS = ["Date", "Cause", "Location", "Type"] as const;
type FilterKey = (typeof FILTER_PILLS)[number];
type FilterOption = { value: string; label: string };

const getDateLabel = (date: string) => {
  const parsedDate = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsedDate);
};

export default function EventsTab() {
  const [selectedCategory, setSelectedCategory] = useState("All Events");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterKey | null>(null);
  const [selectedFilters, setSelectedFilters] = useState<
    Partial<Record<FilterKey, string>>
  >({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const { events, loading, error, reload } = useEvents();

  const toggleSave = (id: string) => {
    setSavedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filterOptions = useMemo<Record<FilterKey, FilterOption[]>>(() => {
    const uniqueOptions = (values: string[]) =>
      [...new Set(values.filter(Boolean))].map((value) => ({
        value,
        label: value,
      }));

    return {
      Date: [...new Set(events.map((event) => event.date).filter(Boolean))]
        .sort()
        .map((date) => ({ value: date, label: getDateLabel(date) })),
      Cause: uniqueOptions(events.map((event) => event.cause)),
      Location: uniqueOptions(events.map((event) => event.location)),
      Type: uniqueOptions(
        events.map((event) => event.eventType || ""),
      ),
    };
  }, [events]);

  const categories = useMemo(
    () => [
      "All Events",
      ...new Set(
        events
          .map((event) => event.category)
          .filter(
            (category) =>
              category !== "All Events" && category !== "My Events",
          ),
      ),
      "My Events",
    ],
    [events],
  );

  const filteredEvents = useMemo(() => {
    return events.filter((item) => {
      const matchesCategory =
        selectedCategory === "All Events"
          ? true
          : selectedCategory === "My Events"
            ? Boolean(savedIds[item.id])
            : item.category === selectedCategory;

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.organizer.toLowerCase().includes(q) ||
        item.cause.toLowerCase().includes(q);

      const matchesDate =
        !selectedFilters.Date || item.date === selectedFilters.Date;
      const matchesCause =
        !selectedFilters.Cause || item.cause === selectedFilters.Cause;
      const matchesLocation =
        !selectedFilters.Location || item.location === selectedFilters.Location;
      const matchesType =
        !selectedFilters.Type || item.eventType === selectedFilters.Type;

      return (
        matchesCategory &&
        matchesSearch &&
        matchesDate &&
        matchesCause &&
        matchesLocation &&
        matchesType
      );
    });
  }, [events, selectedCategory, searchQuery, savedIds, selectedFilters]);

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.listContent}
      data={loading || error ? [] : filteredEvents}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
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
      ListHeaderComponent={
        <View>
          {/* Blue-Tinted Top Banner with Title, Category Pills & Search */}
          <ImageBackground
            source={require("../../../assets/images/splashscreen/bg-image.png")}
            style={styles.heroHeader}
            resizeMode="cover"
          >
            <View style={styles.heroBlueOverlay}>
              {/* Title & Filter Menu Button */}
              <View style={styles.topTitleRow}>
                <Text style={styles.screenTitle}>Events</Text>
                <TouchableOpacity
                  activeOpacity={0.75}
                  style={styles.menuBtn}
                  onPress={() => console.log("Sort/Filter menu pressed")}
                >
                  <Ionicons name="filter-outline" size={24} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              {/* Category Chips: All Events | Virtual | In-Person | My Events */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoriesRow}
              >
                {categories.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <TouchableOpacity
                      key={category}
                      activeOpacity={0.85}
                      onPress={() => setSelectedCategory(category)}
                      style={[
                        styles.categoryPill,
                        isActive
                          ? styles.categoryPillActive
                          : styles.categoryPillInactive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.categoryText,
                          isActive
                            ? styles.categoryTextActive
                            : styles.categoryTextInactive,
                        ]}
                      >
                        {category}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Search Bar inside Header */}
              <View style={styles.searchBar}>
                <Ionicons name="search-outline" size={19} color="#7A869A" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search events, nonprofits, or causes..."
                  placeholderTextColor="#8C96A6"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
            </View>
          </ImageBackground>

          {/* Secondary Dropdown Filter Row: Date | Cause | Location | Type */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTER_PILLS.map((filter) => {
              const isSelected = activeFilter === filter;
              return (
                <TouchableOpacity
                  key={filter}
                  activeOpacity={0.8}
                  onPress={() => setActiveFilter((prev) => (prev === filter ? null : filter))}
                  style={[
                    styles.filterPill,
                    (isSelected || Boolean(selectedFilters[filter])) &&
                      styles.filterPillSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      (isSelected || Boolean(selectedFilters[filter])) &&
                        styles.filterTextSelected,
                    ]}
                    numberOfLines={1}
                  >
                    {selectedFilters[filter]
                      ? filterOptions[filter].find(
                          (option) => option.value === selectedFilters[filter],
                        )?.label || filter
                      : filter}
                  </Text>
                  <Ionicons
                    name={isSelected ? "chevron-up" : "chevron-down"}
                    size={14}
                    color={
                      isSelected || selectedFilters[filter]
                        ? "#FFFFFF"
                        : "#3A5F9E"
                    }
                  />
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          {activeFilter && (
            <View style={styles.filterOptionsPanel}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterOptionsRow}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[
                    styles.filterOption,
                    !selectedFilters[activeFilter] && styles.filterOptionSelected,
                  ]}
                  onPress={() => {
                    setSelectedFilters((previous) => ({
                      ...previous,
                      [activeFilter]: undefined,
                    }));
                    setActiveFilter(null);
                  }}
                >
                  <Text
                    style={[
                      styles.filterOptionText,
                      !selectedFilters[activeFilter] &&
                        styles.filterOptionTextSelected,
                    ]}
                  >
                    All {activeFilter.toLowerCase()}s
                  </Text>
                </TouchableOpacity>
                {filterOptions[activeFilter].map((option) => {
                  const isOptionSelected =
                    selectedFilters[activeFilter] === option.value;
                  return (
                    <TouchableOpacity
                      key={option.value}
                      activeOpacity={0.8}
                      style={[
                        styles.filterOption,
                        isOptionSelected && styles.filterOptionSelected,
                      ]}
                      onPress={() => {
                        setSelectedFilters((previous) => ({
                          ...previous,
                          [activeFilter]: option.value,
                        }));
                        setActiveFilter(null);
                      }}
                    >
                      <Text
                        style={[
                          styles.filterOptionText,
                          isOptionSelected && styles.filterOptionTextSelected,
                        ]}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>
      }
      renderItem={({ item }) => {
        const isSaved = Boolean(savedIds[item.id]);
        return (
          <View style={styles.cardPad}>
            <TouchableOpacity
              activeOpacity={0.88}
              style={styles.eventCard}
              onPress={() =>
                router.push({
                  pathname: "/event-detail",
                  params: {
                    month: item.month,
                    day: item.day,
                    title: item.title,
                    location: item.location,
                    organizer: item.organizer,
                    dateTime: item.dateTime,
                    venue: item.venue,
                    description: item.description,
                    imageUrl: item.imageUrl || "",
                    category: item.category,
                    eventType: item.eventType || "",
                    cause: item.cause,
                  },
                })
              }
            >
              {/* Date Badge */}
              <View style={styles.dateBadge}>
                <Text style={styles.dateMonth}>{item.month}</Text>
                <Text style={styles.dateDay}>{item.day}</Text>
              </View>

              {/* Event Details */}
              <View style={styles.eventMeta}>
                <Text style={styles.eventTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.eventLocation}>{item.location}</Text>
                <Text style={styles.eventOrganizer} numberOfLines={1}>
                  {item.organizer}
                </Text>
              </View>

              {/* Heart / Save Icon */}
              <TouchableOpacity
                activeOpacity={0.75}
                style={styles.heartBtn}
                onPress={() => toggleSave(item.id)}
              >
                <Ionicons
                  name={isSaved ? "heart" : "heart-outline"}
                  size={20}
                  color={isSaved ? "#25A5E3" : "#4A6FA5"}
                />
              </TouchableOpacity>
            </TouchableOpacity>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  listContent: {
    paddingBottom: 120,
  },
  heroHeader: {
    width: "100%",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
  },
  heroBlueOverlay: {
    backgroundColor: "rgba(38, 68, 124, 0.84)",
    paddingTop: 48,
    paddingBottom: 18,
  },
  topTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    marginBottom: 14,
  },
  screenTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "600",
  },
  menuBtn: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  categoriesRow: {
    paddingHorizontal: 18,
    gap: 8,
    marginBottom: 14,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
  },
  categoryPillActive: {
    backgroundColor: "#25A5E3",
  },
  categoryPillInactive: {
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "500",
  },
  categoryTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  categoryTextInactive: {
    color: "#FFFFFF",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    marginHorizontal: 18,
    paddingHorizontal: 15,
    height: 44,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
    color: "#1F2937",
  },
  filterRow: {
    flexDirection: "row",
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 14,
    gap: 8,
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: "#F4F6F9",
    borderWidth: 1,
    borderColor: "#E5E9F0",
  },
  filterPillSelected: {
    backgroundColor: "#25A5E3",
    borderColor: "#25A5E3",
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: "500",
    color: "#3A5F9E",
  },
  filterTextSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  filterOptionsPanel: {
    marginHorizontal: 18,
    marginBottom: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E5E9F0",
  },
  filterOptionsRow: {
    paddingHorizontal: 10,
    gap: 8,
  },
  filterOption: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#DCE4EF",
    backgroundColor: "#FFFFFF",
  },
  filterOptionSelected: {
    borderColor: "#25A5E3",
    backgroundColor: "#25A5E3",
  },
  filterOptionText: {
    color: "#3A5F9E",
    fontSize: 12,
    fontWeight: "500",
  },
  filterOptionTextSelected: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  cardPad: {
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
  eventMeta: {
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
  heartBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F4F6F9",
    alignItems: "center",
    justifyContent: "center",
  },
});
