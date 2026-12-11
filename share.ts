import { Platform, Share } from 'react-native';

export async function shareText(message: string): Promise<'shared' | 'copied' | 'cancelled'> {
  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ text: message });
        return 'shared';
      } catch {
        // user cancelled or browser blocked native web share; fall back to clipboard
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(message);
        return 'copied';
      } catch {
        return 'cancelled';
      }
    }
    return 'cancelled';
  }

  try {
    const result = await Share.share({ message });
    return result.action === Share.sharedAction ? 'shared' : 'cancelled';
  } catch {
    return 'cancelled';
  }
}

export function formatShareMessage({ title, text, reference }: { title?: string; text: string; reference: string }) {
  const header = title ? `${title}\n` : '';
  return `${header}${text}\n(${reference} · Tova)`;
}
