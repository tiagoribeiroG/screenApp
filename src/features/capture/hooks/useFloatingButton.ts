import { useCallback } from 'react';
import { useAppStore } from '../../../store/appStore';

interface UseFloatingButtonReturn {
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    toggle: () => void;
}

/**
 * `useFloatingButton` — Controls the visibility of the floating capture button.
 * Reads from and writes to the Zustand store (persisted in MMKV).
 */
export function useFloatingButton(): UseFloatingButtonReturn {
    const { floatingButtonEnabled, setFloatingButtonEnabled } = useAppStore();

    const show = useCallback(() => setFloatingButtonEnabled(true), [setFloatingButtonEnabled]);
    const hide = useCallback(() => setFloatingButtonEnabled(false), [setFloatingButtonEnabled]);
    const toggle = useCallback(
        () => setFloatingButtonEnabled(!floatingButtonEnabled),
        [floatingButtonEnabled, setFloatingButtonEnabled]
    );

    return { isVisible: floatingButtonEnabled, show, hide, toggle };
}
