import { useRouter } from "expo-router";
import {
  BookOpen,
  Building2,
  Calendar,
  CircleCheck,
  GraduationCap,
  Hash,
  IdCard,
  Layers,
  LogOut,
  Phone,
  RefreshCw,
  User,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Host } from "@expo/ui";
import { Button } from "@expo/ui/jetpack-compose";

import AppBar from "@/components/app-bar";
import { BrandColor, Colors, Spacing } from "@/constants/theme";
import { fetchProfile, type StudentProfile } from "@/lib/students/api";
import {
  clearSession,
  loadProfile,
  loadToken,
} from "@/lib/students/secure-store";

type DisplayItem = {
  key: string;
  label: string;
  value: string;
  Icon: React.ComponentType<any>;
};

function getValue(profile: StudentProfile, keys: string[]): string {
  const source = profile as Record<string, any>;

  for (const key of keys) {
    const value = source[key];

    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return String(value);
    }
  }

  return "Not available";
}

function normalizeProfile(profile: StudentProfile) {
  const source = profile as Record<string, any>;
  const classData = source.class ?? {};

  return {
    name:
      getValue(profile, ["full_name", "name", "student_name", "first_name"]) ||
      "Student",

    studentId: getValue(profile, ["student_id", "studentId", "id"]),

    faculty: classData.faculty_name ?? source.faculty ?? "Not available",

    department:
      classData.department_name ?? source.department ?? "Not available",

    className: classData.class_name ?? source.class_name ?? "Not available",

    semester: classData.semester_label ?? source.semester ?? "Not available",

    studyMode:
      classData.study_mode_label ?? source.study_mode ?? "Not available",

    academicYear:
      classData.academic_year ?? source.academic_year ?? "Not available",

    phone: getValue(profile, ["phone", "phone_number"]),

    status: getValue(profile, ["status"]),
  };
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "S";

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function isActiveStatus(status: string) {
  const value = status.toLowerCase();

  return (
    value.includes("active") ||
    value.includes("enrolled") ||
    value.includes("current")
  );
}

export default function StudentDashboardScreen() {
  const router = useRouter();

  const [screen, setScreen] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  const [errorMsg, setErrorMsg] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);

  const [refreshing, setRefreshing] = useState(false);

  const student = useMemo(
    () => (profile ? normalizeProfile(profile) : null),
    [profile],
  );

  const loadData = async (authToken: string) => {
    setErrorMsg("");

    const data = await fetchProfile(authToken);

    setProfile(data);
    setScreen("ready");
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const savedToken = await loadToken();

        if (!savedToken) {
          router.replace("/student-portal");
          return;
        }

        if (!mounted) return;

        setToken(savedToken);

        // Show cached data immediately.
        const cachedProfile = await loadProfile<StudentProfile>();

        if (cachedProfile && mounted) {
          setProfile(cachedProfile);
          setScreen("ready");
        }

        // Then fetch fresh data.
        try {
          await loadData(savedToken);
        } catch (error) {
          // If cached data exists, keep showing it.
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
      router.replace("/student-portal");
      return;
    }

    setScreen("loading");

    try {
      await loadData(token);
    } catch (error) {
      const cached = await loadProfile<StudentProfile>();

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
    await clearSession();
    router.replace("/student-portal");
  };

  /*
   * -------------------------
   * LOADING
   * -------------------------
   */

  if (screen === "loading") {
    return (
      <View style={[styles.container, { backgroundColor: Colors.background }]}>
        <AppBar title="Student Portal" />

        <View style={styles.loadingContainer}>
          <View
            style={[
              styles.loadingIcon,
              {
                backgroundColor: Colors.backgroundElement,
              },
            ]}
          >
            <ActivityIndicator size="large" color={BrandColor} />
          </View>

          <Text style={[styles.loadingTitle, { color: Colors.text }]}>
            Loading your profile
          </Text>

          <Text
            style={[styles.loadingSubtitle, { color: Colors.textSecondary }]}
          >
            Please wait while we get your latest information.
          </Text>
        </View>
      </View>
    );
  }

  /*
   * -------------------------
   * ERROR
   * -------------------------
   */

  if (screen === "error" || !profile || !student) {
    return (
      <View style={[styles.container, { backgroundColor: Colors.background }]}>
        <AppBar title="Student Portal" />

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
              We couldn't load your profile
            </Text>

            <Text
              style={[styles.errorMessage, { color: Colors.textSecondary }]}
            >
              {errorMsg || "Please check your connection and try again."}
            </Text>

            <Host colorScheme="light" style={styles.errorHost}>
              <Button
                onClick={handleRetry}
                colors={{ containerColor: BrandColor, contentColor: "#FFFFFF" }}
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

  /*
   * -------------------------
   * DATA — everything in one grid, no duplicates
   * -------------------------
   */

  const infoItems: DisplayItem[] = [
    {
      key: "name",
      label: "Full Name",
      value: String(student.name),
      Icon: User,
    },
    {
      key: "student_id",
      label: "Student ID",
      value: String(student.studentId),
      Icon: IdCard,
    },
    {
      key: "phone",
      label: "Phone",
      value: String(student.phone),
      Icon: Phone,
    },
    {
      key: "faculty",
      label: "Faculty",
      value: String(student.faculty),
      Icon: Building2,
    },
    {
      key: "department",
      label: "Department",
      value: String(student.department),
      Icon: Layers,
    },
    {
      key: "class",
      label: "Class",
      value: String(student.className),
      Icon: GraduationCap,
    },
    {
      key: "academic_year",
      label: "Academic Year",
      value: String(student.academicYear),
      Icon: Hash,
    },
    {
      key: "semester",
      label: "Semester",
      value: String(student.semester),
      Icon: Calendar,
    },
    {
      key: "study_mode",
      label: "Study Mode",
      value: String(student.studyMode),
      Icon: BookOpen,
    },
    {
      key: "status",
      label: "Status",
      value: String(student.status),
      Icon: CircleCheck,
    },
  ];

  const active = isActiveStatus(student.status);

  /*
   * -------------------------
   * DASHBOARD
   * -------------------------
   */

  return (
    <View style={[styles.container, { backgroundColor: Colors.background }]}>
      <AppBar title="Student Portal" />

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
        {/* STUDENT INFO — ONE COMPACT CARD */}

        <View
          style={[
            styles.infoCard,
            {
              backgroundColor: Colors.backgroundElement,
            },
          ]}
        >
          <Text style={[styles.cardTitle, { color: Colors.text }]}>
            Student Info
          </Text>

          <View style={styles.infoGrid}>
            {infoItems.map((item) => (
              <View key={item.key} style={styles.infoCell}>
                <View style={styles.infoCellIcon}>
                  <item.Icon size={15} color={BrandColor} />
                </View>

                <Text
                  style={[styles.infoCellLabel, { color: Colors.textSecondary }]}
                >
                  {item.label}
                </Text>

                <Text
                  style={[styles.infoCellValue, { color: Colors.text }]}
                  numberOfLines={2}
                >
                  {item.value}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* LOGOUT */}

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

/*
 * ==========================================
 * SECTION HEADER
 * ==========================================
 */

function SectionHeader({
  title,
  subtitle,
  textColor,
  secondaryColor,
}: {
  title: string;
  subtitle: string;
  textColor: string;
  secondaryColor: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: textColor }]}>{title}</Text>

      <Text style={[styles.sectionSubtitle, { color: secondaryColor }]}>
        {subtitle}
      </Text>
    </View>
  );
}

/*
 * ==========================================
 * STYLES
 * ==========================================
 */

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

  /*
   * Loading
   */

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },

  loadingIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  loadingTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 8,
  },

  loadingSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    maxWidth: 300,
  },

  /*
   * Error
   */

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

  /*
   * Hero
   */

  hero: {
    borderRadius: 26,
    padding: 20,
    marginBottom: 6,
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: BrandColor,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 15,
  },

  avatarText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "900",
  },

  heroInfo: {
    flex: 1,
  },

  welcomeText: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 3,
  },

  studentName: {
    fontSize: 21,
    fontWeight: "900",
    lineHeight: 27,
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 7,
    gap: 6,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "800",
  },

  /*
   * Sections
   */

  sectionHeader: {
    marginTop: 20,
    marginBottom: 10,
    paddingHorizontal: 2,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 3,
  },

  sectionSubtitle: {
    fontSize: 12,
    fontWeight: "500",
  },

  /*
   * Info — one card, compact 2-column grid
   */

  infoCard: {
    borderRadius: 22,
    padding: 16,
    marginTop: 4,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 14,
  },

  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    columnGap: 14,
    rowGap: 18,
  },

  infoCell: {
    width: "46%",
  },

  infoCellIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(95,97,230,0.12)",
    marginBottom: 6,
  },

  infoCellLabel: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 2,
  },

  infoCellValue: {
    fontSize: 13,
    fontWeight: "800",
  },

  /*
   * Logout
   */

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

  errorHost: {
    width: "100%",
    gap: 10,
  },

  logoutHost: {
    marginTop: 18,
  },
});
