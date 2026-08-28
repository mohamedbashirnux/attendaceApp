export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL as string;

export type TeacherProfile = Record<string, unknown>;

export async function loginTeacher(
  username: string,
  password: string,
): Promise<{ token: string; teacher: TeacherProfile }> {
  const response = await fetch(`${API_BASE_URL}/api/teacher/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error((data && data.error) || 'Login failed');
  }
  return data as { token: string; teacher: TeacherProfile };
}

export async function fetchTeacherProfile(token: string): Promise<TeacherProfile> {
  const response = await fetch(`${API_BASE_URL}/api/teacher/me`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error((data && data.error) || 'Failed to load profile');
  }
  return data.teacher as TeacherProfile;
}

export type ClassDetail = {
  class: Record<string, unknown>;
  students: Record<string, unknown>[];
};

export async function fetchClassStudents(
  token: string,
  classId: string | number,
): Promise<ClassDetail> {
  const response = await fetch(
    `${API_BASE_URL}/api/teacher/class/${classId}/students`,
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error((data && data.error) || 'Failed to load class');
  }
  return data as ClassDetail;
}

export async function updateTeacherAccount(
  token: string,
  payload: {
    currentPassword: string;
    newPassword?: string;
    newUsername?: string;
  },
): Promise<void> {
  const body: Record<string, string> = {
    current_password: payload.currentPassword,
  };
  if (payload.newPassword) body.new_password = payload.newPassword;
  if (payload.newUsername) body.new_username = payload.newUsername;

  const response = await fetch(
    `${API_BASE_URL}/api/teacher/update-account`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    },
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error((data && data.error) || "Failed to update account");
  }
}
