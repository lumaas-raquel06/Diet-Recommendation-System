import React from 'react';
import { View } from 'react-native';
import { router, Tabs } from 'expo-router';
import { Icon } from '../../components/UI';
import { usePlan } from '../../hooks/PlanContext';
import { useTheme } from '../../theme/ThemeProvider';

const icons = {
  home: ['home-outline', 'home'],
  library: ['book-open-variant-outline', 'book-open-variant'],
  plans: ['calendar-month-outline', 'calendar-month'],
  saved: ['bookmark-outline', 'bookmark'],
  profile: ['account-outline', 'account'],
};

export default function TabLayout() {
  const {planLeaveGuard}=usePlan();
  const { colors } = useTheme();
  return (
    <Tabs screenListeners={({route,navigation})=>({tabPress:event=>{const state=navigation.getState();if(state.routes[state.index]?.name==='plans' && route.name!=='plans' && planLeaveGuard.current){event.preventDefault();planLeaveGuard.current(()=>router.navigate(`/${route.name}`));}}})} screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: colors.accent,
      tabBarInactiveTintColor: colors.muted,
      tabBarActiveBackgroundColor: colors.soft,
      tabBarItemStyle: { borderRadius: 12, marginHorizontal: 3 },
      tabBarStyle: { height: 64, paddingTop: 5, paddingBottom: 7, borderTopColor: colors.line, backgroundColor: colors.surface },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700' },
      tabBarIcon: ({ color, focused }) => (
        <View style={{
          alignItems: 'center',
          justifyContent: 'center',
          width: 36,
          height: 27,
          borderTopWidth: 3,
          borderTopColor: focused ? colors.accent : 'transparent',
        }}>
          <Icon name={icons[route.name][focused ? 1 : 0]} color={color} size={21} />
        </View>
      ),
    })}>
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="library" options={{ title: 'Food library' }} />
      <Tabs.Screen name="plans" options={{ title: 'Meal plan' }} />
      <Tabs.Screen name="saved" options={{ title: 'Saved' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
