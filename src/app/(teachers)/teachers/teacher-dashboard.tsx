import { useRouter } from "expo-router";
import {
  BookOpen,
  CircleCheck,
  Clock,
  GraduationCap,
  Layers,
  LogOut,
  RefreshCw,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Host } from "@expo/ui";
import {
  Button,
  LazyColumn,
  ListItem,
} from "@expo/ui/jetpack-compose";
import { clickable } from "@expo/ui/jetpack-compose/modifiers";

import AppBar from "@/components/app-bar";
import { BrandColor, Colors, Spacing } from "@/constants/theme";
import {
  fetchClassStudents,
  fetchTeacherProfile,
  type TeacherProfile,
} from "@/lib/teachers/api";
import {
  clearSession,
  loadProfile,
  loadToken,
} from "@/lib/teachers/secure-store";

type TeacherData = {
  name: string;
  teacherId: string;
  faculty: string;
  classes: Record<string, any>[];
};

type ClassMeta = {
  faculty_name: string;
  department_name: string;
};

function getValue(profile: TeacherProfile, keys: string[]): string {
  const source = profile as Record<string, any>;

  for (const key of keys) {
    const value = source[key];

    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return String(value);
    }
  }

  return "Not available";
}

function normalizeTeacher(profile: TeacherProfile): TeacherData {
  const source = profile as Record<string, any>;

  return {
    name:
      getValue(profile, ["full_name", "name", "teacher_name"]) || "Teacher",

    teacherId: getValue(profile, ["teacher_id", "teacherId", "id"]),

    faculty:
      source.faculty_name ??
      getValue(profile, ["faculty"]) ??
      "Not available",

    classes: Array.isArray(source.allocations) ? source.allocations : [],
  };
}

function formatTime(iso: string): string {
  const date = new Date(iso);

  if (isNaN(date.getTime())) return iso;

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function TeacherDashboardScreen() {
  const router = useRouter();

  const [screen, setScreen] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  const [errorMsg, setErrorMsg] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<TeacherProfile | null>(null);

  const [classMeta, setClassMeta] = useState<
    Record<string, ClassMeta>
  >({});

  const [refreshing, setRefreshing] = useState(false);

  const teacher = useMemo(
    () => (profile ? normalizeTeacher(profile) : null),
    [profile],
  );

  const loadData = async (authToken: string) => {
    setErrorMsg("");

    const data = await fetchTeacherProfile(authToken);

    setProfile(data);
    setScreen("ready");
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const savedToken = await loadToken();

        if (!savedToken) {
          router.replace("/lectures-portal");
          return;
        }

        if (!mounted) return;

        setToken(savedToken);

        const cachedProfile = await loadProfile<TeacherProfile>();

        if (cachedProfile && mounted) {
          setProfile(cachedProfile);
          setScreen("ready");
        }

        try {
          await loadData(savedToken);
        } catch (error) {
          if (!cachedProfile && mounted) {
            setErrorMsg(
              error instanceof Error
                ? error.message
                : "Unable to load your profile.",
            );

            setScreen("error");
          }
        }
      } catch (error) {
        if (!mounted) return;

        setErrorMsg(
          error instanceof Error
            ? error.message
            : "Something went wrong while loading your account.",
        );

        setScreen("error");
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!teacher || !token) return;

    let cancelled = false;

    Promise.all(
      teacher.classes.map((c) =>
        fetchClassStudents(token, c.class_id)
          .then((detail) => ({
            class_id: String(c.class_id),
            faculty_name: String(
              (detail.class as Record<string, any>).faculty_name ?? "",
            ),
            department_name: String(
              (detail.class as Record<string, any>).department_name ?? "",
            ),
          }))
          .catch(() => ({
            class_id: String(c.class_id),
            faculty_name: "",
            department_name: "",
          })),
      ),
    ).then((results) => {
      if (cancelled) return;

      const map: Record<string, ClassMeta> = {};

      results.forEach((r) => {
        map[r.class_id] = {
          faculty_name: r.faculty_name,
          department_name: r.department_name,
        };
      });

      setClassMeta(map);
    });

    return () => {
      cancelled = true;
    };
  }, [teacher, token]);

  const handleRefresh = async () => {
    if (!token) return;

    setRefreshing(true);

    try {
      await loadData(token);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "Unable to refresh your profile.",
      );
    } finally {
      setRefreshing(false);
    }
  };

  const handleRetry = async () => {
    if (!token) {
      router.replace("/lectures-portal");
      return;
    }

    setScreen("loading");

    try {
      await loadData(token);
    } catch (error) {
      const cached = await loadProfile<TeacherProfile>();

      if (cached) {
        setProfile(cached);
        setScreen("ready");
      } else {
        setErrorMsg(
          error instanceof Error
            ? error.message
            : "Unable to load your profile.",
        );

        setScreen("error");
      }
    }
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await clearSession();
          router.replace("/lectures-portal");
        },
      },
    ]);
  };

  if (screen === "error" && (!profile || !teacher)) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.background }]}>
        <AppBar title="Teacher Portal" />

        <View style={styles.center}>
          <View
            style={[
              styles.errorCard,
              {
                backgroundColor: Colors.backgroundElement,
              },
            ]}
          >
            <View style={styles.errorIcon}>
              <RefreshCw size={26} color={BrandColor} />
            </View>

            <Text style={[styles.errorTitle, { color: Colors.text }]}>
              We couldn't load your classes
            </Text>

            <Text
              style={[styles.errorMessage, { color: Colors.textSecondary }]}
            >
              {errorMsg || "Please check your connection and try again."}
            </Text>

            <Host colorScheme="light" style={styles.errorHost}>
              <Button
                onClick={handleRetry}
                colors={{ containerColor: BrandColor, contentColor: "#ffffff" }}
                contentPadding={{ start: 16, end: 16, top: 14, bottom: 14 }}>
                <Text style={styles.primaryButtonText}>Try Again</Text>
              </Button>

              <Button
                onClick={handleLogout}
                colors={{
                  containerColor: Colors.background,
                  contentColor: BrandColor,
                }}
                contentPadding={{ start: 16, end: 16, top: 14, bottom: 14 }}>
                <Text style={styles.secondaryButtonText}>Logout</Text>
              </Button>
            </Host>
          </View>
        </View>
      </View>
    );
  }

  if (!token) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.background }]} />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="Teacher Portal" />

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
        <Text style={[styles.sectionTitle, { color: Colors.text }]}>
          My Classes
        </Text>

        {!teacher ? (
          <View
            style={[
              styles.classesCard,
              { backgroundColor: Colors.backgroundElement },
            ]}
          >
            <ActivityIndicator size="small" color={BrandColor} />
          </View>
        ) : teacher.classes.length === 0 ? (
          <View
            style={[
              styles.classesCard,
              { backgroundColor: Colors.backgroundElement },
            ]}
          >
            <Text
              style={[styles.emptyText, { color: Colors.textSecondary }]}
            >
              No classes assigned yet.
            </Text>
          </View>
        ) : (
          <View style={styles.listWrap}>
            <Host colorScheme="light" style={styles.hostFlex}>
              <LazyColumn contentPadding={{ start: 0, end: 0, top: 0, bottom: 0 }}>
                {teacher.classes.map((item, index) => {
                  const meta = classMeta[String(item.class_id)];
                  return (
                    <ListItem
                      key={String(item.subject_class_id ?? index)}
                      colors={{ containerColor: Colors.backgroundElement }}
                      modifiers={[
                        clickable(() =>
                          router.push(
                            `/teachers/class/${item.class_id}` as Parameters<
                              typeof router.push
                            >[0],
                          ),
                        ),
                      ]}>
                      <ListItem.LeadingContent>
                        <BookOpen size={22} color={BrandColor} />
                      </ListItem.LeadingContent>
                      <ListItem.HeadlineContent>
                        <Text
                          style={[styles.classSubject, { color: Colors.text }]}
                          numberOfLines={1}
                        >
                          {item.subject_name}
                        </Text>
                      </ListItem.HeadlineContent>
                      <ListItem.SupportingContent>
                        <View style={styles.supportingRow}>
                          <Text
                            style={[
                              styles.classDetailText,
                              { color: Colors.textSecondary },
                            ]}
                            numberOfLines={1}
                          >
                            {meta?.faculty_name || teacher.faculty}
                            {" · "}
                            {meta?.department_name || "—"}
                          </Text>
                          <Text
                            style={[
                              styles.classDetailText,
                              { color: Colors.textSecondary },
                            ]}
                          >
                            {`${item.class_name} · ${formatTime(
                              item.start_time,
                            )} - ${formatTime(item.end_time)}`}
                          </Text>
                        </View>
                      </ListItem.SupportingContent>
                      <ListItem.TrailingContent>
                        {item.status ? (
                          <View
                            style={[
                              styles.classStatus,
                              { backgroundColor: "rgba(95,97,230,0.12)" },
                            ]}
                          >
                            <CircleCheck size={12} color={BrandColor} />
                            <Text
                              style={[
                                styles.classStatusText,
                                { color: BrandColor },
                              ]}
                            >
                              {item.status}
                            </Text>
                          </View>
                        ) : (
                          <Text
                            style={[styles.classViewText, { color: BrandColor }]}
                          >
                            View →
                          </Text>
                        )}
                      </ListItem.TrailingContent>
                    </ListItem>
                  );
                })}
              </LazyColumn>
            </Host>
          </View>
        )}

        <Host colorScheme="light" style={styles.logoutHost}>
          <Button
            onClick={handleLogout}
            colors={{
              containerColor: Colors.background,
              contentColor: BrandColor,
            }}
            contentPadding={{ start: 16, end: 16, top: 14, bottom: 14 }}>
            <Text style={styles.secondaryButtonText}>Logout</Text>
          </Button>
        </Host>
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

  sectionTitle: {
    fontSize: 19,
    fontWeight: "900",
    marginBottom: 14,
  },

  errorCard: {
    width: "100%",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
  },

  errorIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: "rgba(95,97,230,0.10)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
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
    gap: 10,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  secondaryButtonText: {
    color: BrandColor,
    fontSize: 15,
    fontWeight: "800",
  },

  classesCard: {
    borderRadius: 22,
    padding: 16,
  },

  emptyText: {
    fontSize: 13,
    fontWeight: "600",
  },

  listWrap: {
    borderRadius: 22,
    overflow: "hidden",
  },

  hostFlex: {
    minHeight: 80,
  },

  supportingRow: {
    gap: 4,
  },

  classSubject: {
    fontSize: 16,
    fontWeight: "800",
  },

  classDetailText: {
    fontSize: 12,
    fontWeight: "600",
  },

  classStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },

  classStatusText: {
    fontSize: 11,
    fontWeight: "700",
  },

  classViewText: {
    fontSize: 12,
    fontWeight: "800",
  },

  logoutHost: {
    marginTop: 18,
  },
});
