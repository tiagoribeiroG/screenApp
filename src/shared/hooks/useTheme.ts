import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { spacing, radius } from '../theme/spacing';

/**
 * Central theme hook — returns the full theme object.
 * Can be extended to support light mode in the future.
 */
export function useTheme() {
    return {
        colors,
        typography,
        spacing,
        radius,
    } as const;
}

export type Theme = ReturnType<typeof useTheme>;
