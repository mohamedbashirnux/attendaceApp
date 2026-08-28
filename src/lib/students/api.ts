export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL as string;

export type StudentProfile = Record<string, unknown>;

export async function loginStudent(
  studentId: string,
  password: string,
): Promise<{ token: string; student: StudentProfile }> {
  const response = await fetch(`${API_BASE_URL}/api/student/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ student_id: studentId, password }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error((data && data.error) || 'Login failed');
  }
  return data as { token: string; student: StudentProfile };
}

export async function fetchProfile(token: string): Promise<StudentProfile> {
  const response = await fetch(`${API_BASE_URL}/api/student/me`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error((data && data.error) || 'Failed to load profile');
  }
  return data.student as StudentProfile;
}