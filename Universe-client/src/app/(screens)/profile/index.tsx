import { View, Text, StyleSheet } from "react-native";
import ProfileScreen from "@/feature/profile/screens/ProfileScreen";

export default function ProfileRoute() {
  return (
    <View style={styles.root}>
      <ProfileScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", alignItems: "center" },
});
