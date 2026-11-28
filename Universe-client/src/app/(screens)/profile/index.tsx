import { View, Text, StyleSheet } from "react-native";

export default function ProfileRoute() {
  return (
    <View style={styles.root}>
      <Text>Profile</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", alignItems: "center" },
});
