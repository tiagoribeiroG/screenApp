import React, { memo } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing, radius } from '../theme/spacing';

interface SettingCardProps {
    icon: React.ComponentProps<typeof Ionicons>['name'];
    title: string;
    subtitle?: string;
    rightElement?: React.ReactNode;
    onPress?: () => void;
    children?: React.ReactNode;
}

/**
 * `SettingCard` — Reusable settings row card.
 * Displays an icon, title, optional subtitle, and a right-side element.
 */
export const SettingCard = memo<SettingCardProps>(
    ({ icon, title, subtitle, rightElement, onPress, children }) => {
        const Container = onPress ? TouchableOpacity : View;

        return (
            <Container
                style={styles.card}
                onPress={onPress}
                activeOpacity={0.75}
            >
                <View style={styles.header}>
                    {/* Left: icon + text */}
                    <View style={styles.iconWrap}>
                        <Ionicons name={icon} size={20} color={colors.primary} />
                    </View>
                    <View style={styles.textBlock}>
                        <Text style={styles.title}>{title}</Text>
                        {subtitle ? (
                            <Text style={styles.subtitle}>{subtitle}</Text>
                        ) : null}
                    </View>
                    {/* Right: toggle or chevron */}
                    {rightElement ? (
                        <View style={styles.right}>{rightElement}</View>
                    ) : onPress ? (
                        <Ionicons
                            name="chevron-forward"
                            size={16}
                            color={colors.textSecondary}
                        />
                    ) : null}
                </View>
                {/* Optional children below the header row */}
                {children ? <View style={styles.childrenWrap}>{children}</View> : null}
            </Container>
        );
    }
);

SettingCard.displayName = 'SettingCard';

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        marginBottom: spacing.sm,
        borderWidth: 1,
        borderColor: colors.border,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconWrap: {
        width: 36,
        height: 36,
        borderRadius: radius.md,
        backgroundColor: colors.primaryGlow,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: spacing.md,
    },
    textBlock: {
        flex: 1,
    },
    title: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.semibold,
        color: colors.textPrimary,
    },
    subtitle: {
        fontSize: typography.fontSize.sm,
        color: colors.textSecondary,
        marginTop: 2,
    },
    right: {
        marginLeft: spacing.sm,
    },
    childrenWrap: {
        marginTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: spacing.md,
    },
});
