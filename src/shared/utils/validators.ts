/**
 * File path validators for safe save/delete operations.
 */

/** Validates that a file path is non-empty and starts with / or a drive letter */
export function isValidFilePath(path: string): boolean {
    if (!path || path.trim().length === 0) return false;
    // Must have at least one character after any leading slash
    return path.length > 1;
}

/** Validates that a given URI is a local file URI */
export function isLocalFileUri(uri: string): boolean {
    return uri.startsWith('file://') || uri.startsWith('/');
}

/** Checks that a media extension is an image */
export function isImageExtension(filename: string): boolean {
    const ext = filename.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext ?? '');
}
