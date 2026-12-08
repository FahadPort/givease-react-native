import { StyleSheet, View } from "react-native";
import { Text } from "../../components/poppins";

export default function GiveTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Give</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 110,
    backgroundColor: "#FFFFFF",
  },
  title: {
    color: "#3A5F9E",
    fontSize: 28,
    fontWeight: "700",
  },
});
