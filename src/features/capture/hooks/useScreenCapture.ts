import { useRef, useState, useCallback } from 'react';
import { usePermissions } from '../../../shared/hooks/usePermissions';
import { ScreenCaptureService, CaptureResult } from '../services/ScreenCaptureService';
import { logger } from '../../../shared/utils/logger';

export type CaptureStatus = 'idle' | 'capturing' | 'success' | 'error' | 'no-permission';

interface UseScreenCaptureReturn {
    viewRef: React.RefObject<unknown>;
    captureStatus: CaptureStatus;
    lastCapture: CaptureResult | null;
    capture: () => Promise<void>;
    requestPermission: () => Promise<boolean>;
    mediaPermissionStatus: string;
}

/**
 * `useScreenCapture` — Core capture logic hook.
 * Manages permission state, calls ScreenCaptureService, and tracks result.
 */
export function useScreenCapture(): UseScreenCaptureReturn {
    const viewRef = useRef(null);
    const [captureStatus, setCaptureStatus] = useState<CaptureStatus>('idle');
    const [lastCapture, setLastCapture] = useState<CaptureResult | null>(null);

    const { mediaPermissionStatus, requestMediaPermission } = usePermissions();

    const capture = useCallback(async () => {
        if (captureStatus === 'capturing') return;

        // Check if we have permission; if not, request it
        const hasPermission = mediaPermissionStatus === 'granted';
        if (!hasPermission) {
            const granted = await requestMediaPermission();
            if (!granted) {
                setCaptureStatus('no-permission');
                logger.warn('Capture blocked — no media permission');
                // Reset after 3s
                setTimeout(() => setCaptureStatus('idle'), 3000);
                return;
            }
        }

        setCaptureStatus('capturing');
        try {
            const result = await ScreenCaptureService.captureView(viewRef, true);
            if (result) {
                setLastCapture(result);
                setCaptureStatus('success');
            } else {
                setCaptureStatus('error');
            }
        } catch (error) {
            logger.error('useScreenCapture.capture failed', error);
            setCaptureStatus('error');
        } finally {
            // Reset status after 2.5s
            setTimeout(() => setCaptureStatus('idle'), 2500);
        }
    }, [captureStatus, mediaPermissionStatus, requestMediaPermission]);

    return {
        viewRef,
        captureStatus,
        lastCapture,
        capture,
        requestPermission: requestMediaPermission,
        mediaPermissionStatus,
    };
}
