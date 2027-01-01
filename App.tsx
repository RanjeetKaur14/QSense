/**
 * Application root. OWNER: Role 3.
 * Provider order matters: location is available to every screen, app state wraps
 * the journey, and the navigator sits inside both.
 */
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import RootNavigator from '@/navigation/RootNavigator';
import { AppStateProvider } from '@/state/AppStateContext';
import { LocationProvider } from '@/state/LocationContext';

const App: React.FC = () => (
  <SafeAreaProvider>
    <StatusBar style="dark" />
    <LocationProvider>
      <AppStateProvider>
        <RootNavigator />
      </AppStateProvider>
    </LocationProvider>
  </SafeAreaProvider>
);

export default App;
