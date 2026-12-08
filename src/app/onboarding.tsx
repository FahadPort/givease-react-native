import { router } from "expo-router";
import {
  Dimensions,
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "../components/poppins";

const { width, height } = Dimensions.get("window");

const FEATURES = [
  {
    id: "1",
    title: "Find\nEvents",
    icon: require("../../assets/images/splashscreen/icon-01.png"),
  },
  {
    id: "2",
    title: "Support\nNonprofits",
    icon: require("../../assets/images/splashscreen/icon-02.png"),
  },
  {
    id: "3",
    title: "Partner with\nPurpose",
    icon: require("../../assets/images/splashscreen/icon-03.png"),
  },
  {
    id: "4",
    title: "Plan with\nImpact",
    icon: require("../../assets/images/splashscreen/icon-04.png"),
  },
];

export default function OnboardingScreen() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/splashscreen/bg-image.png")}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      {/* Full screen dark subtle overlay */}
      <View style={styles.fullOverlay} />

      {/* Curved Blue Bottom Sheet */}
      <View style={styles.bottomSheet}>
        {/* Top Cyan Rim Border */}
        <View style={styles.arcBorder} />

        {/* Blue Circle with White G Icon */}
        <View style={styles.logoCircle}>
          <Image
            source={require("../../assets/images/splashscreen/icon-white.png")}
            style={styles.logoIcon}
            resizeMode="contain"
          />
        </View>

        {/* Headings & Subtitle */}
        <Text style={styles.title}>
          The <Text style={styles.boldNum}>#1</Text> Nonprofit{"\n"}Event
          Platform
        </Text>
        <Text style={styles.subtitle}>
          Discover events. Support causes.{"\n"}Build stronger communities.
        </Text>

        {/* 4 Feature Boxes */}
        <View style={styles.featuresRow}>
          {FEATURES.map((item) => (
            <View key={item.id} style={styles.featureCard}>
              <Image
                source={item.icon}
                style={styles.featureIcon}
                resizeMode="contain"
              />
              <Text style={styles.featureLabel}>{item.title}</Text>
            </View>
          ))}
        </View>

        {/* Primary CTA Button */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.ctaButton}
          onPress={() => {
            router.push("/create-account");
          }}
        >
          <Text style={styles.ctaText}>Get Started</Text>
        </TouchableOpacity>

        {/* Sign In Link */}
        <View style={styles.signInRow}>
          <Text style={styles.signInPrompt}>Already have an account? </Text>
          <TouchableOpacity
            onPress={() => {
              router.push("/login");
            }}
          >
            <Text style={styles.signInLink}>Sign In</Text>
          </TouchableOpacity>
        </View>

        {/* Pagination Dots */}
        <View style={styles.dotsRow}>
          <View style={[styles.dot, styles.activeDot]} />
          <View style={styles.dot} />
          <View style={styles.dot} />
          <View style={styles.dot} />
        </View>
      </View>
    </View>
  );
}

const SHEET_HEIGHT = height * 0.6;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#5a1a1a",
  },
  fullOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(4, 2, 2, 0.25)",
  },
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    backgroundColor: "rgba(35, 62, 112, 0.88)",
    borderTopLeftRadius: width * 0.52,
    borderTopRightRadius: width * 0.52,
    alignItems: "center",
    paddingTop: 58,
    paddingHorizontal: 20,
  },
  arcBorder: {
    position: "absolute",
    top: -3,
    left: -2,
    right: -2,
    height: SHEET_HEIGHT,
    borderTopWidth: 3,
    borderColor: "#1CA7EC",
    borderTopLeftRadius: width * 0.52,
    borderTopRightRadius: width * 0.52,
  },
  logoCircle: {
    position: "absolute",
    top: -46,
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: "#25A5E3",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  logoIcon: {
    width: 64,
    height: 64,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 34,
    marginTop: 6,
  },
  boldNum: {
    fontWeight: "800",
  },
  subtitle: {
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: 13.5,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 10,
    marginBottom: 20,
  },
  featuresRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 8,
    marginBottom: 22,
  },
  featureCard: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
  },
  featureIcon: {
    width: 28,
    height: 28,
    tintColor: "#FFFFFF",
    marginBottom: 8,
  },
  featureLabel: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 14,
  },
  ctaButton: {
    width: "100%",
    height: 50,
    borderRadius: 25,
    backgroundColor: "#25A5E3",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.65)",
    marginBottom: 14,
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  signInRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  signInPrompt: {
    color: "rgba(255, 255, 255, 0.85)",
    fontSize: 13,
  },
  signInLink: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  dotsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.45)",
  },
  activeDot: {
    width: 18,
    backgroundColor: "#25A5E3",
  },
});
