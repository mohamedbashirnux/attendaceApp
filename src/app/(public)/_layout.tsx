import { Drawer } from 'expo-router/drawer';

import AppDrawer from '@/components/app-drawer';

export default function PublicLayout() {
  return (
    <Drawer
      screenOptions={{ headerShown: false }}
      drawerContent={(props) => <AppDrawer {...props} />}
    />
  );
}
