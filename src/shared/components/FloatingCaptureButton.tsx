import React, { memo, useRef, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    PanResponder,
    Dimensions,
    Modal,
    TouchableOpacity,
} from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    withRepeat,
    withSequence,
    withTiming,
    cancelAnimation,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { colors } from '../theme/colors';
import { useAppStore } from '../../store/appStore';
import { logger } from '../utils/logger';

interface FloatingCaptureButtonProps {
    onCapture: () => Promise<void>;
}

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

const ICON_MAP: Record<string, React.ComponentProps<typeof Ionicons>['name']> = {
    camera: 'camera',
    flash: 'flash',
    ellipse: 'ellipse',
};

/**
 * `FloatingCaptureButton`
 * A full-screen transparent Modal containing a draggable capture button.
 * - Drag via PanResponder
 * - Position persisted in Zustand/MMKV between sessions
 * - Haptic feedback on capture
 * - Pulse animation when idle
 */
export const FloatingCaptureButton = memo<FloatingCaptureButtonProps>(
    ({ onCapture }) => {
        const { floatingButton, updateButtonPosition } = useAppStore();
        const { size, opacity, icon, positionX, positionY } = floatingButton;

        const posX = useRef(positionX);
        const posY = useRef(positionY);

        const [position, setPosition] = useState({ x: positionX, y: positionY });
        const [isCapturing, setIsCapturing] = useState(false);

        // Pulse scale animation
        const scale = useSharedValue(1);
        const buttonOpacity = useSharedValue(opacity);

        // Start idle pulse
        React.useEffect(() => {
            scale.value = withRepeat(
                withSequence(
                    withTiming(1.08, { duration: 900 }),
                    withTiming(1.0, { duration: 900 })
                ),
                -1,
                true
            );
        }, [scale]);

        const animatedStyle = useAnimatedStyle(() => ({
            transform: [{ scale: scale.value }],
            opacity: buttonOpacity.value,
        }));

        const panResponder = useRef(
            PanResponder.create({
                onStartShouldSetPanResponder: () => true,
                onMoveShouldSetPanResponder: (_, gs) =>
                    Math.abs(gs.dx) > 4 || Math.abs(gs.dy) > 4,

                onPanResponderGrant: () => {
                    // Increase opacity on press
                    buttonOpacity.value = withTiming(1, { duration: 150 });
                    cancelAnimation(scale);
                    scale.value = withTiming(0.95, { duration: 100 });
                },

                onPanResponderMove: (_, gs) => {
                    const newX = Math.max(0, Math.min(SCREEN_W - size, posX.current + gs.dx));
                    const newY = Math.max(0, Math.min(SCREEN_H - size, posY.current + gs.dy));
                    setPosition({ x: newX, y: newY });
                },

                onPanResponderRelease: (_, gs) => {
                    const movedX = Math.abs(gs.dx);
                    const movedY = Math.abs(gs.dy);

                    const newX = Math.max(0, Math.min(SCREEN_W - size, posX.current + gs.dx));
                    const newY = Math.max(0, Math.min(SCREEN_H - size, posY.current + gs.dy));

                    posX.current = newX;
                    posY.current = newY;
                    updateButtonPosition(newX, newY);

                    buttonOpacity.value = withTiming(opacity, { duration: 300 });
                    scale.value = withSpring(1);

                    // If not dragged — treat as tap → capture
                    if (movedX < 8 && movedY < 8) {
                        handleCapture();
                    } else {
                        // Resume pulse
                        startPulse();
                    }
                },
            })
        ).current;

        const startPulse = () => {
            scale.value = withRepeat(
                withSequence(
                    withTiming(1.08, { duration: 900 }),
                    withTiming(1.0, { duration: 900 })
                ),
                -1,
                true
            );
        };

        const handleCapture = async () => {
            if (isCapturing) return;
            setIsCapturing(true);
            try {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                await onCapture();
            } catch (error) {
                logger.error('Capture error in FloatingButton', error);
            } finally {
                setIsCapturing(false);
                startPulse();
            }
        };

        return (
            <Modal
                transparent
                animationType="fade"
                statusBarTranslucent
                visible
            >
                <View style={styles.overlay} pointerEvents="box-none">
                    <Animated.View
                        {...panResponder.panHandlers}
                        style={[
                            styles.button,
                            {
                                width: size,
                                height: size,
                                borderRadius: size / 2,
                                left: position.x,
                                top: position.y,
                            },
                            animatedStyle,
                        ]}
                    >
                        <TouchableOpacity
                            style={styles.inner}
                            onPress={handleCapture}
                            activeOpacity={0.9}
                        >
                            <Ionicons
                                name={ICON_MAP[icon] ?? 'camera'}
                                size={size * 0.42}
                                color={colors.primary}
                            />
                            {isCapturing && (
                                <View style={styles.capturingDot} />
                            )}
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </Modal>
        );
    }
);

FloatingCaptureButton.displayName = 'FloatingCaptureButton';

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    button: {
        position: 'absolute',
        backgroundColor: 'rgba(0,212,170,0.15)',
        borderWidth: 1.5,
        borderColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        // Elevation
        shadowColor: colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 10,
    },
    inner: {
        flex: 1,
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    capturingDot: {
        position: 'absolute',
        bottom: 6,
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.primary,
    },
});
