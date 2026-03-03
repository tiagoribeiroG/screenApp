import React, { memo, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { SettingsStackParamList } from '../../core/navigation/SettingsStack';
import { useNavigation } from '@react-navigation/native';
import { SettingCard } from '../../../shared/components/SettingCard';
import { colors } from '../../../shared/theme/colors';
import { typography } from '../../../shared/theme/typography';
import { spacing } from '../../../shared/theme/spacing';

type NavProp = NativeStackNavigationProp<SettingsStackParamList, 'Settings'>;

/**
 * `SettingsScreen` — Root settings menu.
 * Navigates into sub-screens for each feature setting.
 */
export const SettingsScreen = memo(() => {
    const navigation = useNavigation<NavProp>();

    const handleFloatingButtonSettings = useCallback(() => {
        navigation.navigate('FloatingButtonSettings');
    }, [navigation]);

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <Text style={styles.header}>Settings</Text>

                <Text style={styles.sectionTitle}>Capture</Text>
                <SettingCard
                    icon="radio-button-on-outline"
                    title="Floating Button"
                    subtitle="Customize appearance & position"
                    onPress={handleFloatingButtonSettings}
                />

                <Text style={styles.sectionTitle}>App</Text>
                <SettingCard
                    icon="information-circle-outline"
                    title="Version"
                    subtitle="SnapFloat 1.0.0"
                />
                <SettingCard
                    icon="shield-checkmark-outline"
                    title="Privacy"
                    subtitle="No data collection. Captures stay on device."
                />
            </ScrollView>
        </SafeAreaView>
    );
});

SettingsScreen.displayName = 'SettingsScreen';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
        paddingBottom: 80,
    },
    header: {
        fontSize: typography.fontSize.xxl,
        fontWeight: typography.fontWeight.heavy,
        color: colors.textPrimary,
        marginBottom: spacing.xxl,
    },
    sectionTitle: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginBottom: spacing.md,
        marginTop: spacing.sm,
    },
});
