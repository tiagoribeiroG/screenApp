import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../../features/capture/screens/HomeScreen';
import { GalleryScreen } from '../../features/gallery/screens/GalleryScreen';
import { SettingsStack } from './SettingsStack';
import { colors } from '../../shared/theme/colors';
import { typography } from '../../shared/theme/typography';

export type TabParamList = {
    Home: undefined;
    Gallery: undefined;
    SettingsTab: undefined;
};

const Tab = createBottomTabNavigator<TabParamList>();

/**
 * Bottom Tab Navigator — Home | Gallery | Settings
 */
export function TabNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    borderTopWidth: 1,
                    paddingBottom: 6,
                    paddingTop: 6,
                    height: 64,
                },
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textDisabled,
                tabBarLabelStyle: {
                    fontSize: typography.fontSize.xs,
                    fontWeight: typography.fontWeight.medium,
                },
                tabBarIcon: ({
                    focused,
                    color,
                    size,
                }: {
                    focused: boolean;
                    color: string;
                    size: number;
                }) => {
                    let iconName: React.ComponentProps<typeof Ionicons>['name'] = 'home-outline';
                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Gallery') {
                        iconName = focused ? 'images' : 'images-outline';
                    } else if (route.name === 'SettingsTab') {
                        iconName = focused ? 'settings' : 'settings-outline';
                    }
                    return <Ionicons name={iconName} size={size} color={color} />;
                },
            })}
        >
            <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
            <Tab.Screen name="Gallery" component={GalleryScreen} options={{ title: 'Gallery' }} />
            <Tab.Screen
                name="SettingsTab"
                component={SettingsStack}
                options={{ title: 'Settings' }}
            />
        </Tab.Navigator>
    );
}
