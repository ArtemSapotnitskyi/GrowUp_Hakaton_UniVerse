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

export interface PromptSuggestion {
  id: string;
  label: string;
  prompt?: string;
  showDocIcon?: boolean;
}

interface AiAssistantCardProps {
  suggestions: PromptSuggestion[];
  onSubmit: (prompt: string) => void;
  placeholder?: string;
}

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

  return (
    <View style={styles.card}>
      <View style={styles.inputRow}>
        <SparkleIcon />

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
          onPress={() => handleSend(query)}
          disabled={!hasText}
          accessibilityRole="button"
          accessibilityLabel="Send question"
          style={({ pressed }) => [
            styles.sendBtn,
            hasText && styles.sendBtnActive,
            pressed && hasText && styles.pressed,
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
    </View>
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
