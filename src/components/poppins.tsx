import {
  Text as ReactNativeText,
  TextInput as ReactNativeTextInput,
  StyleSheet,
  TextInputProps,
  TextProps,
} from "react-native";

const getFontFamily = (style: TextProps["style"]) => {
  const flattened = StyleSheet.flatten(style);

  if (flattened?.fontFamily) return flattened.fontFamily;

  const weight = flattened?.fontWeight;
  if (
    weight === "700" ||
    weight === "800" ||
    weight === "900" ||
    weight === "bold" ||
    weight === 700 ||
    weight === 800 ||
    weight === 900
  ) {
    return "Poppins-Bold";
  }
  if (weight === "600" || weight === 600) {
    return "Poppins-SemiBold";
  }
  if (weight === "500" || weight === 500) {
    return "Poppins-Medium";
  }

  return "Poppins-Regular";
};

export function Text({ style, ...props }: TextProps) {
  const flattened = StyleSheet.flatten(style);
  const isBigHeading =
    typeof flattened?.fontSize === "number" && flattened.fontSize >= 20;

  return (
    <ReactNativeText
      {...props}
      style={[
        isBigHeading ? null : { fontFamily: getFontFamily(style) },
        style,
      ]}
    />
  );
}

export function TextInput({ style, ...props }: TextInputProps) {
  return (
    <ReactNativeTextInput
      {...props}
      style={[{ fontFamily: getFontFamily(style) }, style]}
    />
  );
}
