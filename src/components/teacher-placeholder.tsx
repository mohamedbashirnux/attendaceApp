import AppBar from "@/components/app-bar";
import { BrandColor, Colors } from "@/constants/theme";
import { Text, View } from "react-native";

type TeacherPlaceholderProps = {
  title: string;
  message: string;
};

export default function TeacherPlaceholder({
  title,
  message,
}: TeacherPlaceholderProps) {
  return (
    <View style={{ flex: 1, backgroundColor: Colors.background }}>
      <AppBar title={title} />

      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 32,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            backgroundColor: "rgba(95,97,230,0.12)",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 16,
          }}
        >
          <Text style={{ fontSize: 28, color: BrandColor }}>•</Text>
        </View>

        <Text
          style={{
            fontSize: 18,
            fontWeight: "800",
            color: Colors.text,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          {title}
        </Text>

        <Text
          style={{
            fontSize: 14,
            fontWeight: "500",
            color: Colors.textSecondary,
            textAlign: "center",
            lineHeight: 20,
          }}
        >
          {message}
        </Text>
      </View>
    </View>
  );
}
