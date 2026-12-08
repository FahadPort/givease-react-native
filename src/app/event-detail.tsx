import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Dimensions,
  Image,
  ScrollView,
  Share,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../components/poppins";

const { height } = Dimensions.get("window");

export default function EventDetailScreen() {
  const params = useLocalSearchParams<{
    month?: string;
    day?: string;
    title?: string;
    location?: string;
    organizer?: string;
    dateTime?: string;
    venue?: string;
    description?: string;
    imageUrl?: string;
    category?: string;
    eventType?: string;
    cause?: string;
  }>();

  const [isSaved, setIsSaved] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [addedToCalendar, setAddedToCalendar] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);

  const month = params.month || "SEP";
  const day = params.day || "10";
  const title = params.title || "Education for Tomorrow\nGala";
  const organizer = params.organizer || "Morehouse School of Medicine";
  const dateTime = params.dateTime || "Tue, Oct 14, 2026 • 6:00 PM – 10:00 PM";
  const locationText = params.location
    ? `${params.venue ? `${params.venue} • ` : ""}${params.location}`
    : "Atlanta Marriott Marquis • Atlanta, GA";
  const description =
    params.description ||
    "Join us for an inspiring evening supporting health equity, education and community impact.";
  const tags = [
    params.eventType,
    params.category || "In-Person",
    params.cause || "Community",
  ].filter(
    (tag, index, values): tag is string =>
      Boolean(tag) && values.indexOf(tag) === index,
  );
  const heroSource =
    params.imageUrl && !heroImageFailed
      ? { uri: params.imageUrl }
      : require("../../assets/images/events-detail/events-hero.png");

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${title.replace("\n", " ")} — ${dateTime} at ${locationText}`,
      });
    } catch (error) {
      console.log("Share error:", error);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Top Gala Event Image + Deep Blue Gradient Overlay */}
        <View style={styles.heroImage}>
          <Image
            source={heroSource}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            onError={() => setHeroImageFailed(true)}
          />
          <View style={styles.heroOverlay}>
            {/* Top Bar: Back Pill + Share & Heart Circles */}
            <View style={styles.topBar}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.backPill}
                onPress={() => router.back()}
              >
                <Ionicons name="arrow-back" size={18} color="#FFFFFF" />
                <Text style={styles.backText}>Back</Text>
              </TouchableOpacity>

              <View style={styles.topRightActions}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.iconCircle}
                  onPress={handleShare}
                >
                  <Ionicons
                    name="share-social-outline"
                    size={20}
                    color="#FFFFFF"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={styles.iconCircle}
                  onPress={() => setIsSaved((prev) => !prev)}
                >
                  <Ionicons
                    name={isSaved ? "heart" : "heart-outline"}
                    size={21}
                    color={isSaved ? "#25A5E3" : "#FFFFFF"}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Blue Detail Section */}
        <View style={styles.detailsBody}>
          {/* Date Badge + Title Row */}
          <View style={styles.titleRow}>
            <View style={styles.dateBadge}>
              <Text style={styles.dateMonth}>{month}</Text>
              <Text style={styles.dateDay}>{day}</Text>
            </View>

            <Text style={styles.eventTitle}>{title}</Text>
          </View>

          {/* Organizer */}
          <Text style={styles.organizer}>{organizer}</Text>

          {/* Date & Time Row */}
          <View style={styles.metaRow}>
            <Ionicons
              name="time-outline"
              size={18}
              color="rgba(255,255,255,0.88)"
            />
            <Text style={styles.metaText}>{dateTime}</Text>
          </View>

          {/* Location Row */}
          <View style={styles.metaRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color="rgba(255,255,255,0.88)"
            />
            <Text style={styles.metaText}>{locationText}</Text>
          </View>

          {/* Tag Pills */}
          <View style={styles.tagsRow}>
            {tags.map((tag) => (
              <View key={tag} style={styles.tagPill}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>

          {/* Description */}
          <Text style={styles.description}>{description}</Text>

          {/* Primary CTA: Register Now */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.registerBtn, isRegistered && styles.registerBtnDone]}
            onPress={() => setIsRegistered((prev) => !prev)}
          >
            <Text style={styles.registerBtnText}>
              {isRegistered ? "Registered" : "Register Now"}
            </Text>
          </TouchableOpacity>

          {/* Secondary CTA: Add to Calendar */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.calendarBtn}
            onPress={() => setAddedToCalendar((prev) => !prev)}
          >
            <Ionicons
              name={
                addedToCalendar
                  ? "checkmark-circle-outline"
                  : "calendar-outline"
              }
              size={19}
              color="#FFFFFF"
            />
            <Text style={styles.calendarBtnText}>
              {addedToCalendar ? "Added to Calendar" : "Add to Calendar"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#24438A",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 34,
  },
  heroImage: {
    width: "100%",
    height: height * 0.42,
  },
  heroOverlay: {
    flex: 1,
    zIndex: 1,
    backgroundColor: "rgba(31, 56, 122, 0.58)",
    paddingTop: 50,
    paddingHorizontal: 18,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
  },
  backText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  topRightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  detailsBody: {
    flex: 1,
    backgroundColor: "#24438A",
    marginTop: -24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 22,
    paddingHorizontal: 20,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 14,
  },
  dateBadge: {
    width: 66,
    height: 70,
    borderRadius: 12,
    backgroundColor: "#3D62B5",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  dateMonth: {
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.6,
  },
  dateDay: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 32,
  },
  eventTitle: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 23,
    fontWeight: "600",
    lineHeight: 29,
  },
  organizer: {
    color: "rgba(255, 255, 255, 0.9)",
    fontSize: 15,
    fontWeight: "500",
    marginBottom: 14,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 8,
  },
  metaText: {
    flex: 1,
    color: "rgba(255, 255, 255, 0.88)",
    fontSize: 13.5,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
    marginBottom: 18,
  },
  tagPill: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  tagText: {
    color: "#FFFFFF",
    fontSize: 12.5,
    fontWeight: "500",
  },
  description: {
    color: "rgba(255, 255, 255, 0.9)",
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 24,
  },
  registerBtn: {
    width: "100%",
    height: 52,
    borderRadius: 26,
    backgroundColor: "#25A5E3",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.65)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  registerBtnDone: {
    backgroundColor: "#1B8EC7",
  },
  registerBtnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  calendarBtn: {
    width: "100%",
    height: 50,
    borderRadius: 25,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.28)",
  },
  calendarBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
