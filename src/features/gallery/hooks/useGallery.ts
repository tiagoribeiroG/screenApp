import { useState, useCallback, useEffect } from 'react';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { usePermissions } from '../../../shared/hooks/usePermissions';
import { ScreenCaptureService } from '../../capture/services/ScreenCaptureService';
import { logger } from '../../../shared/utils/logger';

export interface GalleryAsset {
    id: string;
    uri: string;
    filename: string;
    creationTime: number;
    width: number;
    height: number;
}

interface UseGalleryReturn {
    assets: GalleryAsset[];
    isLoading: boolean;
    hasMore: boolean;
    loadMore: () => Promise<void>;
    refresh: () => Promise<void>;
    shareAsset: (asset: GalleryAsset) => Promise<void>;
    deleteAsset: (asset: GalleryAsset) => Promise<void>;
    mediaPermissionStatus: string;
    requestPermission: () => Promise<boolean>;
}

const PAGE_SIZE = 30;

/**
 * `useGallery` — Loads screenshots from the device media library.
 * Supports pagination, sharing, and deletion.
 */
export function useGallery(): UseGalleryReturn {
    const [assets, setAssets] = useState<GalleryAsset[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [endCursor, setEndCursor] = useState<string | undefined>(undefined);
    const { mediaPermissionStatus, requestMediaPermission } = usePermissions();

    const mapAsset = (a: MediaLibrary.Asset): GalleryAsset => ({
        id: a.id,
        uri: a.uri,
        filename: a.filename,
        creationTime: a.creationTime,
        width: a.width,
        height: a.height,
    });

    const loadAssets = useCallback(
        async (reset = false) => {
            if (isLoading) return;
            const hasPermission = mediaPermissionStatus === 'granted';
            if (!hasPermission) {
                const granted = await requestMediaPermission();
                if (!granted) return;
            }

            setIsLoading(true);
            try {
                const page = await MediaLibrary.getAssetsAsync({
                    mediaType: MediaLibrary.MediaType.photo,
                    first: PAGE_SIZE,
                    after: reset ? undefined : endCursor,
                    sortBy: MediaLibrary.SortBy.creationTime,
                });

                const mapped = page.assets.map(mapAsset);
                setAssets((prev) => (reset ? mapped : [...prev, ...mapped]));
                setEndCursor(page.endCursor);
                setHasMore(page.hasNextPage);
            } catch (error) {
                logger.error('useGallery.loadAssets failed', error);
            } finally {
                setIsLoading(false);
            }
        },
        [isLoading, mediaPermissionStatus, requestMediaPermission, endCursor]
    );

    // Initial load
    useEffect(() => {
        loadAssets(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadMore = useCallback(async () => {
        if (hasMore) await loadAssets(false);
    }, [hasMore, loadAssets]);

    const refresh = useCallback(async () => {
        setEndCursor(undefined);
        setHasMore(true);
        await loadAssets(true);
    }, [loadAssets]);

    const shareAsset = useCallback(async (asset: GalleryAsset) => {
        try {
            const canShare = await Sharing.isAvailableAsync();
            if (canShare) {
                await Sharing.shareAsync(asset.uri);
            }
        } catch (error) {
            logger.error('shareAsset failed', error);
        }
    }, []);

    const deleteAsset = useCallback(
        async (asset: GalleryAsset) => {
            const success = await ScreenCaptureService.deleteAsset(asset.id);
            if (success) {
                setAssets((prev) => prev.filter((a) => a.id !== asset.id));
            }
        },
        []
    );

    return {
        assets,
        isLoading,
        hasMore,
        loadMore,
        refresh,
        shareAsset,
        deleteAsset,
        mediaPermissionStatus,
        requestPermission: requestMediaPermission,
    };
}
