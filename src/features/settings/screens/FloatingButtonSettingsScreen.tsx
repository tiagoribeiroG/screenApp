import React, { memo, useState, useCallback } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { SettingCard } from '../../../shared/components/SettingCard';
import { useAppStore, ButtonIcon, ButtonCorner } from '../../../store/appStore';
import { colors } from '../../../shared/theme/colors';
import { typography } from '../../../shared/theme/typography';
import { spacing, radius } from '../../../shared/theme/spacing';

const ICONS: { id: ButtonIcon; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
    { id: 'camera', icon: 'camera' },
    { id: 'flash', icon: 'flash' },
    { id: 'ellipse', icon: 'ellipse' },
];

const CORNERS: { id: ButtonCorner; label: string }[] = [
    { id: 'top-left', label: 'Top Left' },
    { id: 'top-right', label: 'Top Right' },
    { id: 'bottom-left', label: 'Bottom Left' },
    { id: 'bottom-right', label: 'Bottom Right' },
];

/**
 * `FloatingButtonSettingsScreen` — Customize the floating capture button.
 * Controls: size, opacity, icon, and default corner position.
 */
export const FloatingButtonSettingsScreen = memo(() => {
    const { floatingButton, setFloatingButtonSettings } = useAppStore();

    const handleSizeChange = useCallback(
        (val: number) => {
            setFloatingButtonSettings({ size: Math.round(val) });
        },
        [setFloatingButtonSettings]
    );

    const handleOpacityChange = useCallback(
        (val: number) => {
            setFloatingButtonSettings({ opacity: parseFloat(val.toFixed(2)) });
        },
        [setFloatingButtonSettings]
    );

    const handleIconSelect = useCallback(
        (icon: ButtonIcon) => setFloatingButtonSettings({ icon }),
        [setFloatingButtonSettings]
    );

    const handleCornerSelect = useCallback(
        (corner: ButtonCorner) => setFloatingButtonSettings({ corner }),
        [setFloatingButtonSettings]
    );

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                <Text style={styles.header}>Floating Button</Text>

                {/* ── Size ── */}
                <SettingCard
                    icon="resize-outline"
                    title="Button Size"
                    subtitle={`${floatingButton.size}px`}
                >
                    <Slider
                        minimumValue={40}
                        maximumValue={80}
                        step={2}
                        value={floatingButton.size}
                        onValueChange={handleSizeChange}
                        minimumTrackTintColor={colors.primary}
                        maximumTrackTintColor={colors.border}
                        thumbTintColor={colors.primary}
                        style={styles.slider}
                    />
                </SettingCard>

                {/* ── Opacity ── */}
                <SettingCard
                    icon="eye-outline"
                    title="Opacity"
                    subtitle={`${Math.round(floatingButton.opacity * 100)}%`}
                >
                    <Slider
                        minimumValue={0.2}
                        maximumValue={1.0}
                        step={0.05}
                        value={floatingButton.opacity}
                        onValueChange={handleOpacityChange}
                        minimumTrackTintColor={colors.primary}
                        maximumTrackTintColor={colors.border}
                        thumbTintColor={colors.primary}
                        style={styles.slider}
                    />
                </SettingCard>

                {/* ── Icon ── */}
                <SettingCard icon="shapes-outline" title="Button Icon">
                    <View style={styles.iconRow}>
                        {ICONS.map(({ id, icon }) => (
                            <TouchableOpacity
                                key={id}
                                style={[
                                    styles.iconBtn,
                                    floatingButton.icon === id && styles.iconBtnActive,
                                ]}
                                onPress={() => handleIconSelect(id)}
                                activeOpacity={0.7}
                            >
                                <Ionicons
                                    name={icon}
                                    size={24}
                                    color={floatingButton.icon === id ? colors.primary : colors.textSecondary}
                                />
                            </TouchableOpacity>
                        ))}
                    </View>
                </SettingCard>

                {/* ── Corner ── */}
                <SettingCard icon="navigate-outline" title="Default Position">
                    <View style={styles.cornerGrid}>
                        {CORNERS.map(({ id, label }) => (
                            <TouchableOpacity
                                key={id}
                                style={[
                                    styles.cornerBtn,
                                    floatingButton.corner === id && styles.cornerBtnActive,
                                ]}
                                onPress={() => handleCornerSelect(id)}
                                activeOpacity={0.7}
                            >
                                <Text
                                    style={[
                                        styles.cornerText,
                                        floatingButton.corner === id && styles.cornerTextActive,
                                    ]}
                                >
                                    {label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </SettingCard>

                {/* Button preview */}
                <View style={styles.previewContainer}>
                    <Text style={styles.previewLabel}>Preview</Text>
                    <View
                        style={[
                            styles.previewBtn,
                            {
                                width: floatingButton.size,
                                height: floatingButton.size,
                                borderRadius: floatingButton.size / 2,
                                opacity: floatingButton.opacity,
                            },
                        ]}
                    >
                        <Ionicons
                            name={
                                ICONS.find((i) => i.id === floatingButton.icon)?.icon ?? 'camera'
                            }
                            size={floatingButton.size * 0.42}
                            color={colors.primary}
                        />
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
});

FloatingButtonSettingsScreen.displayName = 'FloatingButtonSettingsScreen';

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
    slider: {
        width: '100%',
        height: 40,
    },
    iconRow: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    iconBtn: {
        width: 52,
        height: 52,
        borderRadius: radius.md,
        backgroundColor: colors.surfaceElevated,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconBtnActive: {
        backgroundColor: colors.primaryGlow,
        borderColor: colors.primary,
    },
    cornerGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    cornerBtn: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radius.full,
        backgroundColor: colors.surfaceElevated,
        borderWidth: 1,
        borderColor: colors.border,
    },
    cornerBtnActive: {
        backgroundColor: colors.primaryGlow,
        borderColor: colors.primary,
    },
    cornerText: {
        fontSize: typography.fontSize.sm,
        color: colors.textSecondary,
        fontWeight: typography.fontWeight.medium,
    },
    cornerTextActive: {
        color: colors.primary,
    },
    previewContainer: {
        alignItems: 'center',
        marginTop: spacing.xxl,
    },
    previewLabel: {
        fontSize: typography.fontSize.sm,
        color: colors.textSecondary,
        marginBottom: spacing.lg,
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        fontWeight: typography.fontWeight.semibold,
    },
    previewBtn: {
        backgroundColor: 'rgba(0,212,170,0.15)',
        borderWidth: 1.5,
        borderColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
});
