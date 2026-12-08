import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import {
  ActivityIndicator,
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

// Replace this with the Laravel application's registration API endpoint.
const REGISTER_API_URL = "https://demo-web-preview.com/givease/api/signup-api";

const ROLES = ["Individual", "Nonprofit", "Corporate", "Event Planner"];

export default function CreateAccountScreen() {
  const [selectedRole, setSelectedRole] = useState("Individual");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleRegister = async () => {
    setErrorMessage("");

    if (
      !fullName.trim() ||
      !email.trim() ||
      !password.trim() ||
      !confirmPassword.trim()
    ) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (!agreed) {
      setErrorMessage(
        "Please agree to the Terms of Service and Privacy Policy.",
      );
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(REGISTER_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          // Adjust these field names to match the Laravel backend requirements.
          name: fullName.trim(),
          // name: fullName.trim(), // Uncomment this if the backend requires a "name" field.
          email: email.trim(),
          password: password,
          password_confirmation: confirmPassword,
          role: selectedRole.toLowerCase(), // Use `selectedRole` directly if capitalized roles are required.
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg =
          data?.message ||
          (data?.errors && Object.values(data.errors).flat()[0]) ||
          "Registration failed. Please check your details.";
        setErrorMessage(String(msg));
        return;
      }

      // Handle the nested response structure used by the login flow, such as data.data.token.
      const token = data?.data?.token || data?.token || data?.access_token;
      const user = data?.data?.user || data?.user;

      if (token) {
        await SecureStore.setItemAsync("auth_token", String(token));
        if (user) {
          await SecureStore.setItemAsync("auth_user", JSON.stringify(user));
        }
        router.replace("/tabs/home");
      } else {
        // If the backend does not return a token during registration, navigate to login.
        router.replace("/login");
      }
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
          {/* Header Row: "Join" + GIVEASE Logo */}
          <View style={styles.brandRow}>
            <Text style={styles.joinText}>Join</Text>
            <Image
              source={require("../../assets/images/createaccount/logo-text.png")}
              style={styles.logoText}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.subtitle}>
            Be part of a stronger, more generous world.
          </Text>

          {/* Error Banner */}
          {errorMessage ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Role Selector Pills */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.rolesRow}
          >
            {ROLES.map((role) => {
              const active = selectedRole === role;
              return (
                <TouchableOpacity
                  key={role}
                  activeOpacity={0.8}
                  disabled={loading}
                  style={[styles.rolePill, active && styles.rolePillActive]}
                  onPress={() => setSelectedRole(role)}
                >
                  <Text
                    style={[styles.roleText, active && styles.roleTextActive]}
                  >
                    {role}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Full Name */}
          <View style={styles.inputBox}>
            <Ionicons name="person-outline" size={20} color="#4A6FA5" />
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor="#7A869A"
              editable={!loading}
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          {/* Email Address */}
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

          {/* Create Password */}
          <View style={styles.inputBox}>
            <Ionicons name="lock-closed-outline" size={20} color="#4A6FA5" />
            <TextInput
              style={styles.input}
              placeholder="Create Password"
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

          {/* Confirm Password */}
          <View style={styles.inputBox}>
            <Ionicons name="lock-closed-outline" size={20} color="#4A6FA5" />
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              placeholderTextColor="#7A869A"
              secureTextEntry={!showPassword}
              editable={!loading}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>

          {/* Terms Checkbox */}
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.termsRow}
            disabled={loading}
            onPress={() => setAgreed((prev) => !prev)}
          >
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && (
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              )}
            </View>
            <Text style={styles.termsText}>
              I agree to the{" "}
              <Text style={styles.linkBlue}>Terms of Service</Text> and{" "}
              <Text style={styles.linkBlue}>Privacy Policy</Text>
            </Text>
          </TouchableOpacity>

          {/* Primary Submit Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.primaryBtn, loading && { opacity: 0.7 }]}
            disabled={loading}
            onPress={handleRegister}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom Curved Blue Sheet + Social Sign Up */}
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
            <Text style={styles.footerPrompt}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text style={styles.footerUnderline}>Sign In</Text>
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
    paddingTop: 80,
    paddingHorizontal: 22,
    paddingBottom: 10,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  joinText: {
    fontSize: 32,
    fontWeight: "600",
    color: "#3A5F9E",
  },
  logoText: {
    width: 175,
    height: 40,
  },
  subtitle: {
    fontSize: 13.5,
    color: "#5C6470",
    textAlign: "center",
    marginTop: 6,
    marginBottom: 18,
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
  rolesRow: {
    flexDirection: "row",
    gap: 8,
    paddingBottom: 16,
  },
  rolePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#DCE3EC",
    backgroundColor: "#FFFFFF",
  },
  rolePillActive: {
    backgroundColor: "#25A5E3",
    borderColor: "#25A5E3",
  },
  roleText: {
    fontSize: 12.5,
    fontWeight: "500",
    color: "#3A5F9E",
  },
  roleTextActive: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F6F9",
    borderRadius: 26,
    borderWidth: 1,
    borderColor: "#EAEEF3",
    paddingHorizontal: 16,
    height: 50,
    marginBottom: 12,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: "#1F2937",
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    marginBottom: 18,
    gap: 10,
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
  termsText: {
    flex: 1,
    fontSize: 12.5,
    color: "#5C6470",
  },
  linkBlue: {
    color: "#3A5F9E",
    fontWeight: "600",
  },
  primaryBtn: {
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
