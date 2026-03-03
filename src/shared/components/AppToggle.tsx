import React, { memo, useCallback } from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    interpolateColor,
    Easing,
} from 'react-native-reanimated';
import { colors } from '../theme/colors';

interface AppToggleProps {
    value: boolean;
    onValueChange: (value: boolean) => void;
    disabled?: boolean;
    style?: ViewStyle;
}

const TRACK_WIDTH = 52;
const TRACK_HEIGHT = 30;
const THUMB_SIZE = 24;
const THUMB_TRAVEL = TRACK_WIDTH - THUMB_SIZE - 4; // 24
const DURATION = 220;

/**
 * `AppToggle` — Animated toggle using Reanimated 3.
 * Smooth thumb slide + track color interpolation.
 */
export const AppToggle = memo<AppToggleProps>(
    ({ value, onValueChange, disabled = false, style }) => {
        const progress = useSharedValue(value ? 1 : 0);

        React.useEffect(() => {
            progress.value = withTiming(value ? 1 : 0, {
                duration: DURATION,
                easing: Easing.out(Easing.cubic),
            });
        }, [value, progress]);

        const handlePress = useCallback(() => {
            if (!disabled) {
                onValueChange(!value);
            }
        }, [disabled, value, onValueChange]);

        const trackAnimatedStyle = useAnimatedStyle(() => ({
            backgroundColor: interpolateColor(
                progress.value,
                [0, 1],
                [colors.toggleInactive, colors.toggleActive]
            ),
        }));

        const thumbAnimatedStyle = useAnimatedStyle(() => ({
            transform: [
                {
                    translateX: withTiming(progress.value * THUMB_TRAVEL, {
                        duration: DURATION,
                        easing: Easing.out(Easing.cubic),
                    }),
                },
            ],
        }));

        return (
            <TouchableOpacity
                onPress={handlePress}
                activeOpacity={0.8}
                disabled={disabled}
                style={style}
                accessibilityRole="switch"
                accessibilityState={{ checked: value, disabled }}
            >
                <Animated.View style={[styles.track, trackAnimatedStyle]}>
                    <Animated.View style={[styles.thumb, thumbAnimatedStyle]} />
                </Animated.View>
            </TouchableOpacity>
        );
    }
);

AppToggle.displayName = 'AppToggle';

const styles = StyleSheet.create({
    track: {
        width: TRACK_WIDTH,
        height: TRACK_HEIGHT,
        borderRadius: TRACK_HEIGHT / 2,
        justifyContent: 'center',
        paddingHorizontal: 3,
    },
    thumb: {
        width: THUMB_SIZE,
        height: THUMB_SIZE,
        borderRadius: THUMB_SIZE / 2,
        backgroundColor: colors.white,
        // Subtle shadow for elevation
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 4,
    },
});
