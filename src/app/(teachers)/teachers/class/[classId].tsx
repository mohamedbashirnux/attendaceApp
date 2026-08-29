import { useLocalSearchParams, useRouter } from "expo-router";
import { Hash, User } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Host } from "@expo/ui";
import { Button, LazyColumn, ListItem } from "@expo/ui/jetpack-compose";

import AppBar from "@/components/app-bar";
import { BrandColor, Colors, Spacing } from "@/constants/theme";
import { fetchClassStudents, type ClassDetail } from "@/lib/teachers/api";
import { loadToken } from "@/lib/teachers/secure-store";

export default function TeacherClassScreen() {
  const { classId } = useLocalSearchParams<{ classId: string }>();
  const router = useRouter();

  const [screen, setScreen] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [errorMsg, setErrorMsg] = useState("");
  const [data, setData] = useState<ClassDetail | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const goBackToClasses = () => {
    router.replace("/teachers/teacher-dashboard");
  };

  const loadData = async (token: string) => {
    const result = await fetchClassStudents(token, classId);
    setData(result);
    setScreen("ready");
  };

  const load = async () => {
    const token = await loadToken();

    if (!token) {
      router.replace("/lectures-portal");
      return;
    }

    setErrorMsg("");

    try {
      await loadData(token);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Failed to load class.",
      );
      setScreen("error");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId]);

  const handleRefresh = async () => {
    const token = await loadToken();
    if (!token) return;

    setRefreshing(true);

    try {
      await loadData(token);
    } catch (error) {
      setErrorMsg(
        error instanceof Error ? error.message : "Failed to load class.",
      );
    } finally {
      setRefreshing(false);
    }
  };

  if (screen === "loading") {
    return (
      <View style={[styles.container, { backgroundColor: Colors.background }]}>
        <AppBar title="Students" showBack onBackPress={goBackToClasses} />
        <View style={styles.center}>
          <ActivityIndicator size="large" color={BrandColor} />
        </View>
      </View>
    );
  }

  if (screen === "error" || !data) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.background }]}>
        <AppBar title="Students" showBack onBackPress={goBackToClasses} />
        <View style={styles.center}>
          <View
            style={[
              styles.errorCard,
              { backgroundColor: Colors.backgroundElement },
            ]}
          >
            <Text style={[styles.errorTitle, { color: Colors.text }]}>
              Couldn't load this class
            </Text>
            <Text
              style={[styles.errorMessage, { color: Colors.textSecondary }]}
            >
              {errorMsg || "Please try again."}
            </Text>
            <Host colorScheme="light" style={styles.errorHost}>
              <Button
                onClick={load}
                colors={{ containerColor: BrandColor, contentColor: "#ffffff" }}
                contentPadding={{ start: 16, end: 16, top: 14, bottom: 14 }}>
                <Text style={styles.primaryButtonText}>Try Again</Text>
              </Button>
            </Host>
          </View>
        </View>
      </View>
    );
  }

  const students = data.students as Array<Record<string, unknown>>;

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="Students" showBack onBackPress={goBackToClasses} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[BrandColor]}
            tintColor={BrandColor}
          />
        }
      >
        <View style={styles.tableHeader}>
          <Text style={[styles.thNo, { color: Colors.textSecondary }]}>
            No.
          </Text>
          <Text style={[styles.th, { color: Colors.textSecondary }]}>ID</Text>
          <Text style={[styles.thName, { color: Colors.textSecondary }]}>
            Name
          </Text>
        </View>

        {students.length === 0 ? (
          <Text style={[styles.emptyText, { color: Colors.textSecondary }]}>
            No students enrolled yet.
          </Text>
        ) : (
          <View style={styles.listWrap}>
            <Host colorScheme="light" style={styles.hostFlex}>
              <LazyColumn
                contentPadding={{ start: 0, end: 0, top: 0, bottom: 0 }}>
                {students.map((student, index) => (
                  <ListItem
                    key={String(student.student_id)}
                    colors={{ containerColor: Colors.backgroundElement }}>
                    <ListItem.LeadingContent>
                      <View style={styles.indexBadge}>
                        <Hash size={12} color={BrandColor} />
                        <Text
                          style={[styles.indexText, { color: BrandColor }]}>
                          {index + 1}
                        </Text>
                      </View>
                    </ListItem.LeadingContent>
                    <ListItem.HeadlineContent>
                      <Text
                        style={[styles.studentName, { color: Colors.text }]}
                        numberOfLines={1}>
                        {String(student.full_name)}
                      </Text>
                    </ListItem.HeadlineContent>
                    <ListItem.SupportingContent>
                      <Text
                        style={[
                          styles.studentId,
                          { color: Colors.textSecondary },
                        ]}>
                        ID: {String(student.student_id)}
                      </Text>
                    </ListItem.SupportingContent>
                    <ListItem.TrailingContent>
                      <User size={18} color={Colors.textSecondary} />
                    </ListItem.TrailingContent>
                  </ListItem>
                ))}
              </LazyColumn>
            </Host>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scroll: {
    padding: Spacing.three,
    paddingBottom: 40,
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.three,
  },

  errorCard: {
    width: "100%",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
  },

  errorTitle: {
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 8,
  },

  errorMessage: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 22,
  },

  errorHost: {
    width: "100%",
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  tableHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingBottom: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: BrandColor,
    marginBottom: 12,
  },

  th: {
    flex: 1,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  thName: {
    flex: 1.4,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  thNo: {
    width: 40,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
  },

  studentName: {
    fontSize: 15,
    fontWeight: "700",
  },

  studentId: {
    fontSize: 12,
    fontWeight: "600",
  },

  listWrap: {
    borderRadius: 22,
    overflow: "hidden",
  },

  hostFlex: {
    minHeight: 80,
  },

  indexBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "rgba(95,97,230,0.12)",
  },

  indexText: {
    fontSize: 11,
    fontWeight: "800",
  },

  emptyText: {
    fontSize: 13,
    fontWeight: "600",
    paddingVertical: 20,
    textAlign: "center",
  },
});
