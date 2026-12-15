export const preferencesKey = 'tova.preferences.v1';

export const readerTextSizes = [16, 18, 20, 23, 26] as const;

export type Preferences = {
  bell: boolean;
  readerTextSize: number;
  winterDecor: boolean;
};

export const defaultPreferences: Preferences = { bell: true, readerTextSize: 20, winterDecor: true };

export function readPreferences(raw: string | null): Preferences {
  try {
    const stored = raw ? JSON.parse(raw) as Partial<Preferences> : null;
    return {
      bell: typeof stored?.bell === 'boolean' ? stored.bell : defaultPreferences.bell,
      readerTextSize: readerTextSizes.find(size => size === stored?.readerTextSize) ?? defaultPreferences.readerTextSize,
      winterDecor: typeof stored?.winterDecor === 'boolean' ? stored.winterDecor : defaultPreferences.winterDecor,
    };
  } catch {
    return defaultPreferences;
  }
}

export function stepReaderTextSize(current: number, direction: -1 | 1): number {
  const index = readerTextSizes.findIndex(size => size === current);
  const next = Math.max(0, Math.min(readerTextSizes.length - 1, (index < 0 ? 2 : index) + direction));
  return readerTextSizes[next];
}
