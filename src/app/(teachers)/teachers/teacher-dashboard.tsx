import { useRouter } from "expo-router";
import {
  BookOpen,
  Building2,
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

            <Pressable
              onPress={handleRetry}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
            >
              <RefreshCw size={18} color="#FFFFFF" />

              <Text style={styles.primaryButtonText}>Try Again</Text>
            </Pressable>

            <Pressable
              onPress={handleLogout}
              style={({ pressed }) => [
                styles.secondaryButton,
                {
                  borderColor: BrandColor,
                },
                pressed && styles.pressed,
              ]}
            >
              <LogOut size={18} color={BrandColor} />

              <Text style={[styles.secondaryButtonText, { color: BrandColor }]}>
                Logout
              </Text>
            </Pressable>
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
          teacher.classes.map((item, index) => {
            const meta = classMeta[String(item.class_id)];

            return (
              <Pressable
                key={item.subject_class_id ?? index}
                onPress={() =>
                  router.push(
                    `/teachers/class/${item.class_id}` as Parameters<
                      typeof router.push
                    >[0],
                  )
                }
                style={({ pressed }) => [
                  styles.classCard,
                  { backgroundColor: Colors.backgroundElement },
                  pressed && styles.cardPressed,
                ]}
              >
                <View style={styles.classTop}>
                  <BookOpen size={18} color={BrandColor} />

                  <Text
                    style={[styles.classSubject, { color: Colors.text }]}
                    numberOfLines={1}
                  >
                    {item.subject_name}
                  </Text>
                </View>

                <View style={styles.classDetailRow}>
                  <Building2 size={14} color={Colors.textSecondary} />
                  <Text
                    style={[
                      styles.classDetailText,
                      { color: Colors.textSecondary },
                    ]}
                  >
                    {meta?.faculty_name || teacher.faculty}
                  </Text>
                </View>

                <View style={styles.classDetailRow}>
                  <Layers size={14} color={Colors.textSecondary} />
                  <Text
                    style={[
                      styles.classDetailText,
                      { color: Colors.textSecondary },
                    ]}
                  >
                    {meta?.department_name || "—"}
                  </Text>
                </View>

                <View style={styles.classDetailRow}>
                  <GraduationCap size={14} color={Colors.textSecondary} />
                  <Text
                    style={[
                      styles.classDetailText,
                      { color: Colors.textSecondary },
                    ]}
                  >
                    {item.class_name}
                  </Text>

                  <Clock size={14} color={Colors.textSecondary} />

                  <Text
                    style={[
                      styles.classDetailText,
                      { color: Colors.textSecondary },
                    ]}
                  >
                    {`${formatTime(item.start_time)} - ${formatTime(
                      item.end_time,
                    )}`}
                  </Text>
                </View>

                <View style={styles.classBottom}>
                  {item.status ? (
                    <View
                      style={[
                        styles.classStatus,
                        { backgroundColor: "rgba(95,97,230,0.12)" },
                      ]}
                    >
                      <CircleCheck size={12} color={BrandColor} />

                      <Text
                        style={[styles.classStatusText, { color: BrandColor }]}
                      >
                        {item.status}
                      </Text>
                    </View>
                  ) : null}

                  <Text
                    style={[styles.classViewText, { color: BrandColor }]}
                  >
                    View students →
                  </Text>
                </View>
              </Pressable>
            );
          })
        )}

        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            {
              borderColor: BrandColor,
            },
            pressed && styles.pressed,
          ]}
        >
          <LogOut size={18} color={BrandColor} />

          <Text style={[styles.logoutText, { color: BrandColor }]}>Logout</Text>
        </Pressable>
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

  primaryButton: {
    width: "100%",
    minHeight: 50,
    borderRadius: 15,
    backgroundColor: BrandColor,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginBottom: 10,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },

  secondaryButton: {
    width: "100%",
    minHeight: 50,
    borderRadius: 15,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  secondaryButtonText: {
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

  classCard: {
    borderRadius: 22,
    padding: 16,
    marginBottom: 14,
  },

  cardPressed: {
    opacity: 0.7,
  },

  classTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },

  classSubject: {
    flex: 1,
    fontSize: 17,
    fontWeight: "900",
  },

  classDetailRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },

  classDetailText: {
    fontSize: 13,
    fontWeight: "600",
  },

  classBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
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

  logoutButton: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 18,
  },

  logoutText: {
    fontSize: 15,
    fontWeight: "800",
  },

  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.985 }],
  },
});
