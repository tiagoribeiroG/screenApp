import React, { memo, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    Image,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    Modal,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useGallery, GalleryAsset } from '../hooks/useGallery';
import { colors } from '../../../shared/theme/colors';
import { typography } from '../../../shared/theme/typography';
import { spacing, radius } from '../../../shared/theme/spacing';
import { formatDate } from '../../../shared/utils/formatters';

const { width: SCREEN_W } = Dimensions.get('window');
const COLS = 3;
const CELL_SIZE = (SCREEN_W - spacing.lg * 2 - spacing.sm * (COLS - 1)) / COLS;

interface GridCellProps {
    asset: GalleryAsset;
    onPress: (asset: GalleryAsset) => void;
}

const GridCell = memo<GridCellProps>(({ asset, onPress }) => (
    <TouchableOpacity
        style={styles.cell}
        onPress={() => onPress(asset)}
        activeOpacity={0.8}
    >
        <Image source={{ uri: asset.uri }} style={styles.thumbnail} resizeMode="cover" />
    </TouchableOpacity>
));
GridCell.displayName = 'GridCell';

/**
 * `GalleryScreen` — Displays a grid of captured screenshots.
 * Supports preview, share, and swipe-to-delete.
 */
export const GalleryScreen = memo(() => {
    const { assets, isLoading, hasMore, loadMore, refresh, shareAsset, deleteAsset } =
        useGallery();
    const [selectedAsset, setSelectedAsset] = useState<GalleryAsset | null>(null);

    const handleCellPress = useCallback((asset: GalleryAsset) => {
        setSelectedAsset(asset);
    }, []);

    const handleClosePreview = useCallback(() => setSelectedAsset(null), []);

    const handleShare = useCallback(async () => {
        if (selectedAsset) await shareAsset(selectedAsset);
    }, [selectedAsset, shareAsset]);

    const handleDelete = useCallback(() => {
        if (!selectedAsset) return;
        Alert.alert('Delete Screenshot', 'This will permanently delete this screenshot.', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    await deleteAsset(selectedAsset);
                    setSelectedAsset(null);
                },
            },
        ]);
    }, [selectedAsset, deleteAsset]);

    const renderItem = useCallback(
        ({ item }: { item: GalleryAsset }) => (
            <GridCell asset={item} onPress={handleCellPress} />
        ),
        [handleCellPress]
    );

    const keyExtractor = useCallback((item: GalleryAsset) => item.id, []);

    const ListEmpty = () => (
        <View style={styles.empty}>
            <Ionicons name="images-outline" size={64} color={colors.textDisabled} />
            <Text style={styles.emptyTitle}>No Screenshots Yet</Text>
            <Text style={styles.emptySubtitle}>
                Enable Screen Capture and use the floating button to take your first screenshot.
            </Text>
        </View>
    );

    const ListFooter = () =>
        isLoading ? (
            <ActivityIndicator color={colors.primary} style={styles.loader} />
        ) : null;

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.header}>Gallery</Text>

            <FlatList
                data={assets}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                numColumns={COLS}
                contentContainerStyle={styles.grid}
                columnWrapperStyle={styles.row}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                onRefresh={refresh}
                refreshing={isLoading && assets.length === 0}
                ListEmptyComponent={!isLoading ? <ListEmpty /> : null}
                ListFooterComponent={<ListFooter />}
                showsVerticalScrollIndicator={false}
            />

            {/* ── Preview Modal ── */}
            <Modal
                visible={!!selectedAsset}
                transparent
                animationType="fade"
                onRequestClose={handleClosePreview}
            >
                <View style={styles.modalOverlay}>
                    {selectedAsset && (
                        <>
                            {/* Full-screen image */}
                            <Image
                                source={{ uri: selectedAsset.uri }}
                                style={styles.previewImage}
                                resizeMode="contain"
                            />

                            {/* Top bar */}
                            <View style={styles.previewTopBar}>
                                <TouchableOpacity onPress={handleClosePreview} style={styles.previewBtn}>
                                    <Ionicons name="close" size={24} color={colors.white} />
                                </TouchableOpacity>
                                <Text style={styles.previewDate}>
                                    {formatDate(selectedAsset.creationTime)}
                                </Text>
                                <View style={styles.previewActions}>
                                    <TouchableOpacity
                                        onPress={handleShare}
                                        style={[styles.previewBtn, styles.previewBtnGap]}
                                    >
                                        <Ionicons name="share-outline" size={22} color={colors.white} />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={handleDelete} style={styles.previewBtn}>
                                        <Ionicons name="trash-outline" size={22} color={colors.danger} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </>
                    )}
                </View>
            </Modal>
        </SafeAreaView>
    );
});

GalleryScreen.displayName = 'GalleryScreen';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        fontSize: typography.fontSize.xxl,
        fontWeight: typography.fontWeight.heavy,
        color: colors.textPrimary,
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.xl,
        paddingBottom: spacing.md,
    },
    grid: {
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.huge,
    },
    row: {
        gap: spacing.sm,
        marginBottom: spacing.sm,
    },
    cell: {
        width: CELL_SIZE,
        height: CELL_SIZE,
        borderRadius: radius.md,
        overflow: 'hidden',
        backgroundColor: colors.surface,
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    empty: {
        alignItems: 'center',
        paddingTop: 80,
        paddingHorizontal: spacing.xxxl,
    },
    emptyTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.semibold,
        color: colors.textSecondary,
        marginTop: spacing.lg,
    },
    emptySubtitle: {
        fontSize: typography.fontSize.sm,
        color: colors.textDisabled,
        textAlign: 'center',
        marginTop: spacing.sm,
        lineHeight: 20,
    },
    loader: {
        marginVertical: spacing.xl,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: colors.overlay,
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        position: 'absolute',
    },
    previewTopBar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    previewDate: {
        fontSize: typography.fontSize.sm,
        color: colors.white,
        fontWeight: typography.fontWeight.medium,
    },
    previewActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    previewBtn: {
        padding: spacing.sm,
    },
    previewBtnGap: {
        marginRight: spacing.xs,
    },
});
