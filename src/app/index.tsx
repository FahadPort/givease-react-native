import { router } from "expo-router";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

export default function SplashScreen() {
  const scaleAnim = useRef(new Animated.Value(12)).current;
  const translateXAnim = useRef(new Animated.Value(80)).current;
  const textOpacityAnim = useRef(new Animated.Value(0)).current;
  const textTranslateYAnim = useRef(new Animated.Value(15)).current;

  useEffect(() => {
    let navTimer: ReturnType<typeof setTimeout>;

    const startTimer = setTimeout(() => {
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 900,
            useNativeDriver: true,
          }),
          Animated.timing(translateXAnim, {
            toValue: 0,
            duration: 900,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(textOpacityAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(textTranslateYAnim, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        navTimer = setTimeout(() => {
          router.replace("/onboarding");
        }, 700);
      });
    }, 500);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(navTimer);
    };
  }, []);

  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("../../assets/images/splashscreen/splash-icon.png")}
        style={[
          styles.icon,
          {
            transform: [{ translateX: translateXAnim }, { scale: scaleAnim }],
          },
        ]}
        resizeMode="contain"
      />

      <Animated.Image
        source={require("../../assets/images/splashscreen/logo-text.png")}
        style={[
          styles.logoText,
          {
            opacity: textOpacityAnim,
            transform: [{ translateY: textTranslateYAnim }],
          },
        ]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    width: 110,
    height: 110,
  },
  logoText: {
    width: 210,
    height: 45,
    marginTop: 14,
  },
});
