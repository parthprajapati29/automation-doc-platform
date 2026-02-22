/**
 * Main tab navigator - Docs, API Tester, Profile.
 */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../context/ThemeContext';

import DocsScreen from '../screens/DocsScreen';
import NoteEditScreen from '../screens/NoteEditScreen';
import ApiTesterScreen from '../screens/ApiTesterScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();
const DocsStack = createNativeStackNavigator();

const headerOptions = (isDark) => ({
  headerStyle: { backgroundColor: isDark ? '#1e293b' : '#f1f5f9' },
  headerTintColor: isDark ? '#f8fafc' : '#0f172a',
  headerTitleStyle: { fontWeight: '600' },
});

function DocsStackScreen({ isDark }) {
  return (
    <DocsStack.Navigator screenOptions={headerOptions(isDark)}>
      <DocsStack.Screen name="DocsList" component={DocsScreen} options={{ title: 'Documentation' }} />
      <DocsStack.Screen name="NoteEdit" component={NoteEditScreen} options={{ title: 'Edit Note' }} />
    </DocsStack.Navigator>
  );
}

export default function MainTabs() {
  const { isDark } = useTheme();
  const tabStyle = {
    activeTintColor: '#3b82f6',
    inactiveTintColor: isDark ? '#94a3b8' : '#64748b',
    style: { backgroundColor: isDark ? '#1e293b' : '#ffffff', borderTopColor: isDark ? '#334155' : '#e2e8f0' },
  };

  return (
    <Tab.Navigator screenOptions={tabStyle}>
      <Tab.Screen
        name="Docs"
        component={() => <DocsStackScreen isDark={isDark} />}
        options={{ headerShown: false, tabBarLabel: 'Docs' }}
      />
      <Tab.Screen
        name="ApiTester"
        component={ApiTesterScreen}
        options={{ tabBarLabel: 'API Tester', ...headerOptions(isDark) }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile', ...headerOptions(isDark) }}
      />
    </Tab.Navigator>
  );
}
