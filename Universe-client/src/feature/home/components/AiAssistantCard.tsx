import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  FlatList,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import { AiAssistantCardProps } from "../types";

const SparkleIcon = () => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path
      d="M10.5 5.2L12.1 10.1L17 11.7L12.1 13.3L10.5 18.2L8.9 13.3L4 11.7L8.9 10.1L10.5 5.2Z"
      stroke="#003C7D"
      strokeWidth={1.8}
      strokeLinejoin="round"
    />
    <Path
      d="M17.5 3.5V7.5M15.5 5.5H19.5"
      stroke="#003C7D"
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </Svg>
);

export default function AiAssistantCard({
  suggestions,
  onSubmit,
  onOpen,
  placeholder = "Ask about rules or fill a form",
}: AiAssistantCardProps) {
  const [query, setQuery] = useState("");
  const hasText = query.trim().length > 0;

  const handleSend = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    setQuery("");
    onSubmit(trimmed);
  };

  const handleCardPress = () => {
    if (!onOpen) return;

    const draft = query.trim();
    if (draft) {
      setQuery("");
      onOpen(draft);
      return;
    }

    onOpen();
  };

  return (
    <Pressable
      onPress={handleCardPress}
      disabled={!onOpen}
      accessibilityRole="button"
      accessibilityLabel="Open AI Assistant"
      style={({ pressed }) => [
        styles.card,
        pressed && Boolean(onOpen) && styles.cardPressed,
      ]}
    >
      <View style={styles.inputRow}>
        <Pressable
          onPress={handleCardPress}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Open AI Assistant chat"
          style={({ pressed }) => [pressed && styles.pressed]}
        >
          <SparkleIcon />
        </Pressable>

        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor="#66625B"
          style={styles.input}
          returnKeyType="send"
          onSubmitEditing={() => handleSend(query)}
        />

        <Pressable
          onPress={() => {
            if (hasText) {
              handleSend(query);
            } else {
              handleCardPress();
            }
          }}
          accessibilityRole="button"
          accessibilityLabel={hasText ? "Send question" : "Open AI Assistant"}
          style={({ pressed }) => [
            styles.sendBtn,
            hasText && styles.sendBtnActive,
            pressed && styles.pressed,
          ]}
        >
          <Feather
            name="arrow-up"
            size={20}
            color={hasText ? "#FFFFFF" : "#5F5A55"}
          />
        </Pressable>
      </View>

      {suggestions.length > 0 && (
        <FlatList
          data={suggestions}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.chipsContent}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleSend(item.prompt ?? item.label)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
            >
              {item.showDocIcon && (
                <Feather name="file-text" size={16} color="#15171A" />
              )}
              <Text style={styles.chipText}>{item.label}</Text>
            </Pressable>
          )}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingVertical: 12,
    gap: 10,
    overflow: "hidden",
  },
  cardPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  inputRow: {
    marginHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEECE6",
    borderRadius: 18,
    paddingLeft: 16,
    paddingRight: 8,
    height: 58,
    gap: 10,
  },
  input: {
    flex: 1,
    fontFamily: "Onest_400Regular",
    fontSize: 16,
    color: "#15171A",
    paddingVertical: 0,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnActive: {
    backgroundColor: "#003C7D",
  },
  chipsContent: {
    paddingHorizontal: 12,
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E2DC",
    backgroundColor: "#FFFFFF",
    gap: 6,
  },
  chipText: {
    fontFamily: "Onest_400Regular",
    fontSize: 14,
    color: "#15171A",
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
});
