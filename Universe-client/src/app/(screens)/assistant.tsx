import { View, Text, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";

export default function AssistantRoute() {
  const { prompt } = useLocalSearchParams<{ prompt?: string }>();

  return (
    <View style={styles.root}>
      <Text>AI Assistant {prompt ? `— ${prompt}` : ""}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: "center", alignItems: "center" },
});
