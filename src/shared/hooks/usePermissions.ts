import { useState, useCallback } from 'react';
import * as MediaLibrary from 'expo-media-library';
import { logger } from '../utils/logger';

export type PermissionStatus = 'idle' | 'loading' | 'granted' | 'denied' | 'blocked';

interface UsePermissionsReturn {
    mediaPermissionStatus: PermissionStatus;
    requestMediaPermission: () => Promise<boolean>;
}

/**
 * Hook for managing on-demand media library permissions.
 * Never requests on startup — only when the user triggers an action.
 */
export function usePermissions(): UsePermissionsReturn {
    const [mediaPermissionStatus, setMediaPermissionStatus] =
        useState<PermissionStatus>('idle');

    const requestMediaPermission = useCallback(async (): Promise<boolean> => {
        setMediaPermissionStatus('loading');
        try {
            const { status, canAskAgain } = await MediaLibrary.requestPermissionsAsync();
            if (status === 'granted') {
                setMediaPermissionStatus('granted');
                return true;
            }
            if (!canAskAgain) {
                setMediaPermissionStatus('blocked');
                return false;
            }
            setMediaPermissionStatus('denied');
            return false;
        } catch (error) {
            logger.error('Failed to request media permissions', error);
            setMediaPermissionStatus('denied');
            return false;
        }
    }, []);

    return { mediaPermissionStatus, requestMediaPermission };
}
