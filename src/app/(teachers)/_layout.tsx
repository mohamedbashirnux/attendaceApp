import { Drawer } from 'expo-router/drawer';

import TeacherPortalDrawer from '@/components/teacher-portal-drawer';

export default function TeachersLayout() {
  return (
    <Drawer
      screenOptions={{ headerShown: false }}
      drawerContent={(props) => <TeacherPortalDrawer {...props} />}
    />
  );
}
