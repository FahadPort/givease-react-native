import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text, TextInput } from "../components/poppins";

const { width } = Dimensions.get("window");

// Replace this with the Laravel application's login API endpoint.
const LOGIN_API_URL = "https://demo-web-preview.com/givease/api/login-api";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async () => {
    setErrorMessage("");

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(LOGIN_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password,
          // Uncomment this field if the API requires a device name:
          // device_name: "mobile-app",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle Laravel validation errors and invalid credential responses.
        const msg =
          data?.message ||
          (data?.errors && Object.values(data.errors).flat()[0]) ||
          "Invalid email or password.";
        setErrorMessage(String(msg));
        return;
      }

      // Laravel APIs may return the token and user directly or inside a data object.
      // Use data?.data?.token and data?.data?.user for a { data: { token, user } } response.
      const token = data?.token || data?.access_token || data?.data?.token;
      const user = data?.user || data?.data?.user;

      if (!token) {
        setErrorMessage("Authentication token missing from server response.");
        return;
      }

      // Save the authentication token and user details securely on the device.
      // Save the authentication token and user details securely on the device.
      await SecureStore.setItemAsync("auth_token", String(token));
      if (user) {
        await SecureStore.setItemAsync("auth_user", JSON.stringify(user));
      }

      // 👇 Temporary check: login ke waqt console mein token & user verify karein
      const savedToken = await SecureStore.getItemAsync("auth_token");
      const savedUser = await SecureStore.getItemAsync("auth_user");
      console.log("Login Success - Raw Response:", data);
      console.log("Saved auth_token:", savedToken);
      console.log("Saved auth_user:", savedUser);

      router.replace("/tabs/home");
    } catch (error) {
      setErrorMessage("Network error. Please check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topSection}>
          {/* G Icon + GIVEASE Logo */}
          <Image
            source={require("../../assets/images/createaccount/splash-icon.png")}
            style={styles.topIcon}
            resizeMode="contain"
          />
          <Image
            source={require("../../assets/images/createaccount/logo-text.png")}
            style={styles.logoText}
            resizeMode="contain"
          />

          <Text style={styles.tagline}>G I V I N G M A D E E A S Y</Text>

          <Text style={styles.heading}>Welcome Back</Text>
          <Text style={styles.subtitle}>Continue making an impact.</Text>

          {/* Error Banner */}
          {errorMessage ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Email Input */}
          <View style={styles.inputBox}>
            <Ionicons name="mail-outline" size={20} color="#4A6FA5" />
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor="#7A869A"
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputBox}>
            <Ionicons name="lock-closed-outline" size={20} color="#4A6FA5" />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#7A869A"
              secureTextEntry={!showPassword}
              editable={!loading}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword((prev) => !prev)}>
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#3A609C"
              />
            </TouchableOpacity>
          </View>

          {/* Remember Me & Forgot Password */}
          <View style={styles.optionsRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.rememberRow}
              onPress={() => setRememberMe((prev) => !prev)}
            >
              <View
                style={[styles.checkbox, rememberMe && styles.checkboxChecked]}
              >
                {rememberMe && (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                )}
              </View>
              <Text style={styles.rememberText}>Remember me</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                Alert.alert(
                  "Forgot Password",
                  "Reset password screen coming soon.",
                )
              }
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          {/* Sign In Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
            disabled={loading}
            onPress={handleLogin}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Sign In</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom Curved Blue Sheet + Social Sign In */}
        <View style={styles.bottomSheet}>
          <View style={styles.arcBorder} />

          <View style={styles.badgeCircle}>
            <Image
              source={require("../../assets/images/createaccount/icon-white.png")}
              style={styles.badgeIcon}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.socialTitle}>Or sign up with</Text>

          <View style={styles.socialRow}>
            <TouchableOpacity style={styles.socialCard} activeOpacity={0.85}>
              <Ionicons name="logo-apple" size={26} color="#111111" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialCard} activeOpacity={0.85}>
              <Ionicons name="logo-google" size={24} color="#EA4335" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.socialCard} activeOpacity={0.85}>
              <Ionicons name="logo-linkedin" size={25} color="#0A66C2" />
            </TouchableOpacity>
          </View>

          <View style={styles.footerLinkRow}>
            <Text style={styles.footerPrompt}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/create-account")}>
              <Text style={styles.footerUnderline}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "space-between",
  },
  topSection: {
    paddingTop: 56,
    paddingHorizontal: 22,
    paddingBottom: 64,
    alignItems: "center",
  },
  topIcon: {
    width: 74,
    height: 74,
    marginBottom: 6,
  },
  logoText: {
    width: 215,
    height: 46,
  },
  tagline: {
    fontSize: 10.5,
    fontWeight: "600",
    color: "#6B7280",
    marginTop: 6,
    marginBottom: 18,
  },
  heading: {
    fontSize: 28,
    fontWeight: "500",
    color: "#3A5F9E",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13.5,
    color: "#5C6470",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 20,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: "#DC2626",
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    backgroundColor: "#F4F6F9",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#EAEEF3",
    paddingHorizontal: 16,
    height: 52,
    marginBottom: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: "#1F2937",
  },
  optionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 2,
    marginBottom: 22,
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#25A5E3",
    borderColor: "#25A5E3",
  },
  rememberText: {
    fontSize: 13,
    color: "#5C6470",
  },
  forgotText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#3A5F9E",
  },
  primaryBtn: {
    width: "100%",
    height: 52,
    borderRadius: 26,
    backgroundColor: "#25A5E3",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#25A5E3",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 16.5,
    fontWeight: "700",
  },
  bottomSheet: {
    width: "100%",
    backgroundColor: "#4663A6",
    borderTopLeftRadius: width * 0.52,
    borderTopRightRadius: width * 0.52,
    alignItems: "center",
    paddingTop: 42,
    paddingBottom: 32,
    paddingHorizontal: 24,
  },
  arcBorder: {
    position: "absolute",
    top: -2,
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 2.5,
    borderColor: "#25A5E3",
    borderTopLeftRadius: width * 0.52,
    borderTopRightRadius: width * 0.52,
  },
  badgeCircle: {
    position: "absolute",
    top: -24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#25A5E3",
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },
  badgeIcon: {
    width: 30,
    height: 30,
  },
  socialTitle: {
    color: "#FFFFFF",
    fontSize: 13.5,
    fontWeight: "500",
    marginBottom: 14,
  },
  socialRow: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 18,
  },
  socialCard: {
    width: 60,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },
  footerLinkRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  footerPrompt: {
    color: "rgba(255, 255, 255, 0.9)",
    fontSize: 13,
  },
  footerUnderline: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
});
