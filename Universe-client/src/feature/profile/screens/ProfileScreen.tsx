import { View, Text, StyleSheet } from "react-native";

export default function ProfileScreen() {
  return (
    <View style={style.root}>
      <View style={style.content}>
        <Text>Hello From Profile Screen</Text>
      </View>
    </View>
  );
}

const style = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F6F5F0",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
});
