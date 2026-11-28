import { View, Text, StyleSheet } from "react-native";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";

export default function ShopScreen() {
  return (
    <View style={style.root}>
      <HeaderBar title="Flea Market" coins={233} />

      <View style={style.content}>
        <Text>Hello From Flea Market Screen</Text>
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
