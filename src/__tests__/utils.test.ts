import { isValidFilePath, isLocalFileUri, isImageExtension } from '../shared/utils/validators';
import { formatFileSize } from '../shared/utils/formatters';

describe('Validation Utilities', () => {
    it('isValidFilePath should return true for valid paths', () => {
        expect(isValidFilePath('/data/user/0/com.app/cache/image.jpg')).toBe(true);
        expect(isValidFilePath('file:///data/app.png')).toBe(true);
    });

    it('isValidFilePath should return false for empty paths', () => {
        expect(isValidFilePath('')).toBe(false);
        expect(isValidFilePath(' ')).toBe(false);
        expect(isValidFilePath('/')).toBe(false); // Too short
    });

    it('isLocalFileUri should correctly identify file URIs', () => {
        expect(isLocalFileUri('file:///data/image.jpg')).toBe(true);
        expect(isLocalFileUri('/data/image.jpg')).toBe(true);
        expect(isLocalFileUri('https://example.com/image.jpg')).toBe(false);
    });

    it('isImageExtension should validate image extensions', () => {
        expect(isImageExtension('snapfloat.jpg')).toBe(true);
        expect(isImageExtension('snapfloat.PNG')).toBe(true);
        expect(isImageExtension('snapfloat.pdf')).toBe(false);
    });
});

describe('Formatter Utilities', () => {
    it('formatFileSize should correctly format bytes', () => {
        expect(formatFileSize(500)).toBe('500 B');
        expect(formatFileSize(1500)).toBe('1.5 KB');
        expect(formatFileSize(1500000)).toBe('1.4 MB');
    });
});
