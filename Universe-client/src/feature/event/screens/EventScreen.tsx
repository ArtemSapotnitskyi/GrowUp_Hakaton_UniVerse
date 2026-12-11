import { View, Text, StyleSheet } from "react-native";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import { useUserCoins } from "@/shared/hooks/useUserCoins";

export default function EventScreen() {
  const { coins } = useUserCoins();

  return (
    <View style={style.root}>
      <HeaderBar title="Events" coins={coins} />

      <View style={style.content}>
        <Text>Hello From Event Screen</Text>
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
