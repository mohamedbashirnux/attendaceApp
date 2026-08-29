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
            <Pressable
              onPress={load}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
            >
              <RefreshCw size={18} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Try Again</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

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
          <Text style={[styles.th, { color: Colors.textSecondary }]}>
            ID
          </Text>
          <Text style={[styles.thName, { color: Colors.textSecondary }]}>
            Name
          </Text>
        </View>

        {data.students.length === 0 ? (
          <Text
            style={[styles.emptyText, { color: Colors.textSecondary }]}
          >
            No students enrolled yet.
          </Text>
        ) : (
          data.students.map((rawStudent, index) => {
            const student = rawStudent as Record<string, unknown>;
            const isLast = index === data.students.length - 1;

            return (
              <View
                key={student.student_id as string}
                style={[
                  styles.tableRow,
                  !isLast && styles.tableRowBorder,
                ]}
              >
                <Text
                  style={[styles.tdNo, { color: Colors.text }]}
                  numberOfLines={1}
                >
                  {index + 1}
                </Text>
                <Text
                  style={[styles.tdId, { color: Colors.text }]}
                  numberOfLines={1}
                >
                  {String(student.student_id)}
                </Text>
                <Text
                  style={[styles.tdName, { color: Colors.text }]}
                >
                  {String(student.full_name)}
                </Text>
              </View>
            );
          })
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

  primaryButton: {
    width: "100%",
    minHeight: 50,
    borderRadius: 15,
    backgroundColor: BrandColor,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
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
    marginBottom: 4,
  },

  tableRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 14,
  },

  tableRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(128,128,128,0.13)",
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

  tdId: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    paddingTop: 2,
  },

  tdName: {
    flex: 1.4,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 20,
    paddingRight: 4,
  },

  tdNo: {
    width: 40,
    fontSize: 13,
    fontWeight: "700",
    paddingTop: 2,
  },

  emptyText: {
    fontSize: 13,
    fontWeight: "600",
    paddingVertical: 20,
    textAlign: "center",
  },

  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.985 }],
  },
});
