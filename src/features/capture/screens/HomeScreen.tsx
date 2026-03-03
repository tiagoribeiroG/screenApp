import React, { memo } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { SettingCard } from '../../../shared/components/SettingCard';
import { AppToggle } from '../../../shared/components/AppToggle';
import { FloatingCaptureButton } from '../../../shared/components/FloatingCaptureButton';
import { useAppStore } from '../../../store/appStore';
import { useScreenCapture } from '../hooks/useScreenCapture';
import { colors } from '../../../shared/theme/colors';
import { typography } from '../../../shared/theme/typography';
import { spacing, radius } from '../../../shared/theme/spacing';
import type { SensitivityLevel, ScrollMode } from '../../../store/appStore';

interface SensitivityButtonProps {
    level: SensitivityLevel;
    current: SensitivityLevel;
    onPress: (level: SensitivityLevel) => void;
}

const SensitivityButton = memo<SensitivityButtonProps>(({ level, current, onPress }) => (
    <TouchableOpacity
        style={[styles.chip, current === level && styles.chipActive]}
        onPress={() => onPress(level)}
        activeOpacity={0.7}
    >
        <Text style={[styles.chipText, current === level && styles.chipTextActive]}>
            {level.charAt(0).toUpperCase() + level.slice(1)}
        </Text>
    </TouchableOpacity>
));
SensitivityButton.displayName = 'SensitivityButton';

interface ScrollModeButtonProps {
    mode: ScrollMode;
    current: ScrollMode;
    onPress: (mode: ScrollMode) => void;
}

const ScrollModeButton = memo<ScrollModeButtonProps>(({ mode, current, onPress }) => (
    <TouchableOpacity
        style={[styles.chip, current === mode && styles.chipActive]}
        onPress={() => onPress(mode)}
        activeOpacity={0.7}
    >
        <Text style={[styles.chipText, current === mode && styles.chipTextActive]}>
            {mode === 'auto' ? 'Auto Scroll' : 'Manual'}
        </Text>
    </TouchableOpacity>
));
ScrollModeButton.displayName = 'ScrollModeButton';

/**
 * `HomeScreen` — Main control panel for SnapFloat.
 * All logic delegated to Zustand store and hooks.
 */
export const HomeScreen = memo(() => {
    const {
        captureEnabled,
        setCaptureEnabled,
        floatingButtonEnabled,
        setFloatingButtonEnabled,
        shakeEnabled,
        setShakeEnabled,
        shakeSensitivity,
        setShakeSensitivity,
        autoScrollEnabled,
        setAutoScrollEnabled,
        scrollMode,
        setScrollMode,
        showInNotification,
        setShowInNotification,
    } = useAppStore();

    const { viewRef, captureStatus, capture } = useScreenCapture();

    // Master toggle animated scale
    const masterScale = useSharedValue(1);
    const masterStyle = useAnimatedStyle(() => ({
        transform: [{ scale: masterScale.value }],
    }));

    const handleMasterToggle = (value: boolean) => {
        masterScale.value = withSpring(1.05, {}, () => {
            masterScale.value = withSpring(1);
        });
        setCaptureEnabled(value);
    };

    const getCaptureStatusText = (): string => {
        switch (captureStatus) {
            case 'capturing': return 'Capturing…';
            case 'success': return '✓ Saved to Gallery';
            case 'error': return '✗ Capture Failed';
            case 'no-permission': return 'Permission Required';
            default: return captureEnabled ? 'Active & Ready' : 'Tap to Activate';
        }
    };

    const statusColor =
        captureStatus === 'success'
            ? colors.primary
            : captureStatus === 'error' || captureStatus === 'no-permission'
                ? colors.danger
                : captureEnabled
                    ? colors.primary
                    : colors.textSecondary;

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.background} />

            <ScrollView
                ref={viewRef as React.RefObject<ScrollView>}
                style={styles.scroll}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >
                {/* ── Header ── */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.appName}>SnapFloat</Text>
                        <Text style={styles.tagline}>Screen capture, elevated.</Text>
                    </View>
                    <View style={styles.headerIcon}>
                        <Ionicons name="camera" size={28} color={colors.primary} />
                    </View>
                </View>

                {/* ── Master Toggle ── */}
                <Animated.View style={[styles.masterCard, masterStyle]}>
                    <View style={styles.masterCardInner}>
                        <View style={styles.masterLeft}>
                            <View style={[styles.statusDot, { backgroundColor: captureEnabled ? colors.primary : colors.textDisabled }]} />
                            <View>
                                <Text style={styles.masterTitle}>Screen Capture</Text>
                                <Text style={[styles.masterStatus, { color: statusColor }]}>
                                    {getCaptureStatusText()}
                                </Text>
                            </View>
                        </View>
                        <AppToggle value={captureEnabled} onValueChange={handleMasterToggle} />
                    </View>
                </Animated.View>

                {/* ── Settings Section ── */}
                <Text style={styles.sectionTitle}>Capture Options</Text>

                {/* Floating Button card */}
                <SettingCard
                    icon="radio-button-on-outline"
                    title="Floating Button"
                    subtitle="Draggable capture overlay"
                    rightElement={
                        <AppToggle
                            value={floatingButtonEnabled}
                            onValueChange={setFloatingButtonEnabled}
                        />
                    }
                />

                {/* Shake to Screenshot */}
                <SettingCard
                    icon="phone-portrait-outline"
                    title="Shake to Screenshot"
                    subtitle="Shake your device to capture"
                    rightElement={
                        <AppToggle value={shakeEnabled} onValueChange={setShakeEnabled} />
                    }
                >
                    {shakeEnabled && (
                        <View>
                            <Text style={styles.subLabel}>Sensitivity</Text>
                            <View style={styles.chipRow}>
                                {(['low', 'medium', 'high'] as SensitivityLevel[]).map((level) => (
                                    <SensitivityButton
                                        key={level}
                                        level={level}
                                        current={shakeSensitivity}
                                        onPress={setShakeSensitivity}
                                    />
                                ))}
                            </View>
                        </View>
                    )}
                </SettingCard>

                {/* Auto Scroll Screenshot */}
                <SettingCard
                    icon="layers-outline"
                    title="Auto Scroll Screenshot"
                    subtitle="Capture full-page content"
                    rightElement={
                        <AppToggle value={autoScrollEnabled} onValueChange={setAutoScrollEnabled} />
                    }
                >
                    {autoScrollEnabled && (
                        <View>
                            <Text style={styles.subLabel}>Scroll Mode</Text>
                            <View style={styles.chipRow}>
                                {(['manual', 'auto'] as ScrollMode[]).map((mode) => (
                                    <ScrollModeButton
                                        key={mode}
                                        mode={mode}
                                        current={scrollMode}
                                        onPress={setScrollMode}
                                    />
                                ))}
                            </View>
                        </View>
                    )}
                </SettingCard>

                {/* Show in Notification */}
                <SettingCard
                    icon="notifications-outline"
                    title="Show in Notification"
                    subtitle="Quick access from notification tray"
                    rightElement={
                        <AppToggle
                            value={showInNotification}
                            onValueChange={setShowInNotification}
                        />
                    }
                />

                <View style={styles.bottomPad} />
            </ScrollView>

            {/* ── Floating Capture Button Overlay ── */}
            {captureEnabled && floatingButtonEnabled && (
                <FloatingCaptureButton onCapture={capture} />
            )}
        </SafeAreaView>
    );
});

HomeScreen.displayName = 'HomeScreen';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scroll: {
        flex: 1,
    },
    content: {
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.xxl,
    },
    appName: {
        fontSize: typography.fontSize.xxxl,
        fontWeight: typography.fontWeight.heavy,
        color: colors.textPrimary,
        letterSpacing: -0.5,
    },
    tagline: {
        fontSize: typography.fontSize.sm,
        color: colors.textSecondary,
        marginTop: 2,
    },
    headerIcon: {
        width: 52,
        height: 52,
        borderRadius: radius.full,
        backgroundColor: colors.primaryGlow,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.primary,
    },
    masterCard: {
        backgroundColor: colors.surfaceElevated,
        borderRadius: radius.xl,
        marginBottom: spacing.xxl,
        borderWidth: 1,
        borderColor: colors.border,
        overflow: 'hidden',
    },
    masterCardInner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.xl,
    },
    masterLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    masterTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: colors.textPrimary,
    },
    masterStatus: {
        fontSize: typography.fontSize.sm,
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: colors.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 1.2,
        marginBottom: spacing.md,
    },
    subLabel: {
        fontSize: typography.fontSize.sm,
        color: colors.textSecondary,
        marginBottom: spacing.sm,
        fontWeight: typography.fontWeight.medium,
    },
    chipRow: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    chip: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: radius.full,
        backgroundColor: colors.surfaceElevated,
        borderWidth: 1,
        borderColor: colors.border,
    },
    chipActive: {
        backgroundColor: colors.primaryGlow,
        borderColor: colors.primary,
    },
    chipText: {
        fontSize: typography.fontSize.sm,
        color: colors.textSecondary,
        fontWeight: typography.fontWeight.medium,
    },
    chipTextActive: {
        color: colors.primary,
    },
    bottomPad: {
        height: spacing.huge,
    },
});
