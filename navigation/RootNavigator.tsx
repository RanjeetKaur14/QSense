/**
 * The single navigation root (Master Specification §35, §36).
 * OWNER: Role 3. There is no second navigator anywhere in this app.
 *
 * All nine screens are registered here. Roles 1 and 4 implement their own screen
 * files; this file only mounts them.
 */
import React from 'react';
import { NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { colors, type as typography } from '@/constants/theme';
import type { RootStackParamList } from './types';

// Role 3
import HomeScreen from '@/screens/HomeScreen';
import BeforeYouGoScreen from '@/screens/BeforeYouGoScreen';
import TokenModeScreen from '@/screens/TokenModeScreen';
import TokenEntryScreen from '@/screens/TokenEntryScreen';
import ETAScreen from '@/screens/ETAScreen';

// Role 1
import CentreSelectionScreen from '@/screens/CentreSelectionScreen';
import ServiceSelectionScreen from '@/screens/ServiceSelectionScreen';

// Role 4
import TrendScreen from '@/screens/TrendScreen';
import CompareCentresScreen from '@/screens/CompareCentresScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navTheme: Theme = {
  dark: false,
  colors: {
    primary: colors.stamp,
    background: colors.bg,
    card: colors.bg,
    text: colors.text,
    border: colors.border,
    notification: colors.stamp,
  },
};

const RootNavigator: React.FC = () => (
  <NavigationContainer theme={navTheme}>
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { ...typography.heading },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="CentreSelection"
        component={CentreSelectionScreen}
        options={{ title: 'Choose a centre' }}
      />
      <Stack.Screen
        name="ServiceSelection"
        component={ServiceSelectionScreen}
        options={{ title: 'Choose a service' }}
      />
      <Stack.Screen
        name="BeforeYouGo"
        component={BeforeYouGoScreen}
        options={{ title: 'Before you go' }}
      />
      <Stack.Screen
        name="TokenMode"
        component={TokenModeScreen}
        options={{ title: 'Your token' }}
      />
      <Stack.Screen
        name="TokenEntry"
        component={TokenEntryScreen}
        options={{ title: 'Enter tokens' }}
      />
      <Stack.Screen name="ETA" component={ETAScreen} options={{ title: 'Your wait' }} />
      <Stack.Screen name="Trend" component={TrendScreen} options={{ title: 'Queue right now' }} />
      <Stack.Screen
        name="CompareCentres"
        component={CompareCentresScreen}
        options={{ title: 'Compare centres' }}
      />
    </Stack.Navigator>
  </NavigationContainer>
);

export default RootNavigator;
