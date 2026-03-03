import { MMKV } from 'react-native-mmkv';
import { create } from 'zustand';
import { persist, createJSONStorage, StateStorage } from 'zustand/middleware';

// ─── MMKV Storage ───────────────────────────────────────────────────────────

let _storage: MMKV | null = null;

export const getStorage = () => {
    if (!_storage) {
        _storage = new MMKV({ id: 'snapfloat-store' });
    }
    return _storage;
};

/** Zustand-compatible MMKV storage adapter */
const mmkvStorage: StateStorage = {
    getItem: (key: string): string | null => {
        const value = getStorage().getString(key);
        return value ?? null;
    },
    setItem: (key: string, value: string): void => {
        getStorage().set(key, value);
    },
    removeItem: (key: string): void => {
        getStorage().delete(key);
    },
};

// ─── Types ───────────────────────────────────────────────────────────────────

export type SensitivityLevel = 'low' | 'medium' | 'high';
export type ScrollMode = 'manual' | 'auto';
export type ButtonIcon = 'camera' | 'flash' | 'ellipse';
export type ButtonCorner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface FloatingButtonSettings {
    size: number;
    opacity: number;
    icon: ButtonIcon;
    corner: ButtonCorner;
    positionX: number;
    positionY: number;
}

export interface AppSettings {
    // Master toggle
    captureEnabled: boolean;

    // Floating button
    floatingButtonEnabled: boolean;
    floatingButton: FloatingButtonSettings;

    // Shake to screenshot
    shakeEnabled: boolean;
    shakeSensitivity: SensitivityLevel;

    // Auto scroll screenshot
    autoScrollEnabled: boolean;
    scrollMode: ScrollMode;

    // Notification
    showInNotification: boolean;
}

interface AppState extends AppSettings {
    // Actions
    setCaptureEnabled: (value: boolean) => void;
    setFloatingButtonEnabled: (value: boolean) => void;
    setFloatingButtonSettings: (settings: Partial<FloatingButtonSettings>) => void;
    setShakeEnabled: (value: boolean) => void;
    setShakeSensitivity: (level: SensitivityLevel) => void;
    setAutoScrollEnabled: (value: boolean) => void;
    setScrollMode: (mode: ScrollMode) => void;
    setShowInNotification: (value: boolean) => void;
    updateButtonPosition: (x: number, y: number) => void;
}

// ─── Default state ───────────────────────────────────────────────────────────

const defaultFloatingButtonSettings: FloatingButtonSettings = {
    size: 56,
    opacity: 0.85,
    icon: 'camera',
    corner: 'bottom-right',
    positionX: 300,
    positionY: 600,
};

// ─── Store ───────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>()(
    persist(
        (set) => ({
            // Defaults
            captureEnabled: false,
            floatingButtonEnabled: false,
            floatingButton: defaultFloatingButtonSettings,
            shakeEnabled: false,
            shakeSensitivity: 'medium',
            autoScrollEnabled: false,
            scrollMode: 'manual',
            showInNotification: false,

            // Actions
            setCaptureEnabled: (value) => set({ captureEnabled: value }),
            setFloatingButtonEnabled: (value) => set({ floatingButtonEnabled: value }),
            setFloatingButtonSettings: (settings) =>
                set((state) => ({
                    floatingButton: { ...state.floatingButton, ...settings },
                })),
            setShakeEnabled: (value) => set({ shakeEnabled: value }),
            setShakeSensitivity: (level) => set({ shakeSensitivity: level }),
            setAutoScrollEnabled: (value) => set({ autoScrollEnabled: value }),
            setScrollMode: (mode) => set({ scrollMode: mode }),
            setShowInNotification: (value) => set({ showInNotification: value }),
            updateButtonPosition: (x, y) =>
                set((state) => ({
                    floatingButton: { ...state.floatingButton, positionX: x, positionY: y },
                })),
        }),
        {
            name: 'app-settings',
            storage: createJSONStorage(() => mmkvStorage),
        }
    )
);
