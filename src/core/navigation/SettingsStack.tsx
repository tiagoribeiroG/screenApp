import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SettingsScreen } from '../../features/settings/screens/SettingsScreen';
import { FloatingButtonSettingsScreen } from '../../features/settings/screens/FloatingButtonSettingsScreen';
import { colors } from '../../shared/theme/colors';

export type SettingsStackParamList = {
    Settings: undefined;
    FloatingButtonSettings: undefined;
};

const Stack = createNativeStackNavigator<SettingsStackParamList>();

/** Settings Stack Navigator: Settings → FloatingButtonSettings */
export function SettingsStack() {
    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: colors.background },
                headerTintColor: colors.primary,
                headerTitleStyle: { color: colors.textPrimary },
                headerShadowVisible: false,
                contentStyle: { backgroundColor: colors.background },
            }}
        >
            <Stack.Screen
                name="Settings"
                component={SettingsScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="FloatingButtonSettings"
                component={FloatingButtonSettingsScreen}
                options={{ title: 'Floating Button' }}
            />
        </Stack.Navigator>
    );
}
