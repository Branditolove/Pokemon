import React from 'react';
import { AppNavigator } from './src/presentation/navigation/AppNavigator';
import { NavigationProvider } from './src/presentation/navigation/NavigationContext';

export default function App() {
  return (
    <NavigationProvider>
      <AppNavigator />
    </NavigationProvider>
  );
}
