import 'react-native-gesture-handler';
import React from 'react';
import { AppProvider } from './src/core/providers/AppProvider';

/**
 * SnapFloat — App entry point.
 * `react-native-gesture-handler` import MUST be the very first import.
 */
export default function App() {
  return <AppProvider />;
}
