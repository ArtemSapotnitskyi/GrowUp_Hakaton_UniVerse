import { View, Text, StyleSheet } from "react-native";

export default function AnnouncementsRoute() {
  return (
    <View style={styles.root}>
      <Text>All Announcements</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", alignItems: "center" },
});
