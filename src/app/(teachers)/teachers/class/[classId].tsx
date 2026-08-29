import { useLocalSearchParams, useRouter } from "expo-router";
import { RefreshCw } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button, FieldGroup, Host, List, ListItem } from "@expo/ui";

import AppBar from "@/components/app-bar";
import { BrandColor, Colors, Spacing } from "@/constants/theme";
import {
  fetchClassStudents,
  type ClassDetail,
} from "@/lib/teachers/api";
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
            <Host colorScheme="light" style={styles.retryHost}>
              <Button
                variant="filled"
                label="Try Again"
                onPress={load}
                style={styles.primaryButton}
              />
            </Host>
          </View>
        </View>
      </View>
    );
  }

  const classInfo = data.class as Record<string, any>;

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
        <View style={styles.headerInfo}>
          <Text style={[styles.headerLabel, { color: Colors.textSecondary }]}>
            CLASS
          </Text>
          <Text style={[styles.headerValue, { color: Colors.text }]}>
            {String(classInfo.class_name ?? "—")}
          </Text>
        </View>

        {data.students.length === 0 ? (
          <Text
            style={[styles.emptyText, { color: Colors.textSecondary }]}
          >
            No students enrolled yet.
          </Text>
        ) : (
          <FieldGroup>
            <List>
              {data.students.map((rawStudent, index) => {
                const student = rawStudent as Record<string, unknown>;
                return (
                  <ListItem
                    key={student.student_id as string}
                    onPress={() => {}}>
                    {`${index + 1}. ${String(student.full_name)}`}
                  </ListItem>
                );
              })}
            </List>
          </FieldGroup>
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

  retryHost: {
    width: "100%",
  },
  primaryButton: {
    width: "100%",
    backgroundColor: BrandColor,
    borderRadius: 15,
  },

  headerInfo: {
    marginBottom: Spacing.three,
  },
  headerLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  headerValue: {
    fontSize: 20,
    fontWeight: "800",
  },

  emptyText: {
    fontSize: 13,
    fontWeight: "600",
    paddingVertical: 20,
    textAlign: "center",
  },
});
