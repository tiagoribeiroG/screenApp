import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { captureRef } from 'react-native-view-shot';
import { logger } from '../../../shared/utils/logger';
import { isLocalFileUri } from '../../../shared/utils/validators';
import { generateScreenshotFilename } from '../../../shared/utils/formatters';

export interface CaptureResult {
    uri: string;
    filename: string;
    saved: boolean;
}

/**
 * ScreenCaptureService
 *
 * Handles screen capture via `react-native-view-shot` (captureRef).
 * Saves captured image to the device's media library via `expo-media-library`.
 *
 * NOTE: React Native's JS thread cannot natively capture the entire screen
 * without `captureRef`. Wrap the root view with a ref and pass it here.
 */
export class ScreenCaptureService {
    /**
     * Capture a React Native view by ref and save it to the gallery.
     * @param ref - A React ref attached to the view to capture
     * @param hasPermission - Whether MEDIA_LIBRARY permission is already granted
     */
    static async captureView(
        ref: React.RefObject<unknown>,
        hasPermission: boolean
    ): Promise<CaptureResult | null> {
        if (!hasPermission) {
            logger.warn('captureView called without media permission');
            return null;
        }

        try {
            // 1. Capture the view as a temporary file
            const uri = await captureRef(ref, {
                format: 'jpg',
                quality: 0.92,
                result: 'tmpfile',
            });

            if (!isLocalFileUri(uri)) {
                logger.error('Invalid file URI from captureRef', uri);
                return null;
            }

            const filename = generateScreenshotFilename();

            // 2. Copy to a named file in cache directory
            const cacheUri = `${FileSystem.cacheDirectory}${filename}`;
            await FileSystem.copyAsync({ from: uri, to: cacheUri });

            // 3. Save to media library (device gallery)
            const asset = await MediaLibrary.createAssetAsync(cacheUri);
            logger.log('Screenshot saved:', asset.uri);

            // 4. Clean up temp file
            await FileSystem.deleteAsync(uri, { idempotent: true });

            return { uri: asset.uri, filename, saved: true };
        } catch (error) {
            logger.error('ScreenCaptureService.captureView failed', error);
            return null;
        }
    }

    /**
     * Delete a screenshot asset from the media library.
     * Validates the asset URI before deleting.
     */
    static async deleteAsset(assetId: string): Promise<boolean> {
        if (!assetId) {
            logger.warn('deleteAsset called with empty assetId');
            return false;
        }
        try {
            await MediaLibrary.deleteAssetsAsync([assetId]);
            return true;
        } catch (error) {
            logger.error('deleteAsset failed', error);
            return false;
        }
    }
}
