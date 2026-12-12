
import { StyleSheet, Text, TextInput, View } from "react-native";

type SearchBarProps = {
  value: string;
  onChangeText: (value: string) => void;
};

export default function SearchBar({
  value,
  onChangeText,
}: SearchBarProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.searchIcon}>⌕</Text>

      <TextInput
        style={styles.input}
        placeholder="Search products..."
        placeholderTextColor="#99938D"
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4E8EF",
    borderRadius: 12,
    paddingHorizontal: 13,
    height: 48,
    marginBottom: 20,
  },
  searchIcon: {
    color: "#77716B",
    fontSize: 23,
    marginRight: 9,
  },
  input: {
    flex: 1,
    color: "#17161A",
    fontSize: 13,
    paddingVertical: 0,
  },
});
