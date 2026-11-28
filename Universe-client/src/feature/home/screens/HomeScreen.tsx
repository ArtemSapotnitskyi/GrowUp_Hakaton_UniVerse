import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import HeaderBar from "@/components/ui/HeaderBar/HeaderBar";
import Announcement from "@/feature/home/components/Announcement";
import AiAssistantCard, {
  PromptSuggestion,
} from "@/feature/home/components/AiAssistantCard";

const ASSISTANT_SUGGESTIONS: PromptSuggestion[] = [
  { id: "deanery", label: "Deanery application", showDocIcon: true },
  { id: "retake", label: "Exam retake rules" },
  { id: "library", label: "Library hours" },
];

export default function HomeScreen() {
  const router = useRouter();

  const handleOpenAssistant = (prompt: string) => {
    router.push({
      pathname: "/assistant",
      params: { prompt },
    });
  };

  return (
    <View style={style.root}>
      <HeaderBar title="Today" coins={233} />

      <View style={style.content}>
        <Announcement />
        <AiAssistantCard
          suggestions={ASSISTANT_SUGGESTIONS}
          onSubmit={handleOpenAssistant}
        />
      </View>
    </View>
  );
}

const style = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F2EE",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 16,
  },
});
