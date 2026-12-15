import { Asset } from 'expo-asset';
import { Platform, Share } from 'react-native';

type ShareResult = 'shared' | 'copied' | 'cancelled';

export async function shareText(message: string): Promise<ShareResult> {
  if (Platform.OS === 'web') {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ text: message });
        return 'shared';
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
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

export async function prepareWebShareFile(moduleId: number, filename: string): Promise<File | null> {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined' ||
      typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return null;

  try {
    const response = await fetch(Asset.fromModule(moduleId).uri);
    if (!response.ok) return null;
    return new File([await response.blob()], filename, { type: 'image/webp' });
  } catch {
    return null;
  }
}

export async function shareImage({ moduleId, file, title, message }: {
  moduleId: number;
  file?: File;
  title: string;
  message: string;
}): Promise<ShareResult> {
  if (Platform.OS === 'web') {
    if (file && typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ title, text: message, files: [file] });
        return 'shared';
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return 'cancelled';
      }
    }
  } else {
    try {
      const { isAvailableAsync, shareAsync } = await import('expo-sharing');
      if (await isAvailableAsync()) {
        const asset = Asset.fromModule(moduleId);
        // Android can display a bundled drawable by name. Sharing requires a file in the cache.
        const shareableAsset = Platform.OS === 'android' && !asset.uri.includes(':')
          ? new Asset({ name: asset.name, type: asset.type, hash: asset.hash, uri: asset.uri })
          : asset;
        const { localUri } = await shareableAsset.downloadAsync();
        if (localUri?.startsWith('file://')) {
          await shareAsync(localUri, { mimeType: 'image/webp', dialogTitle: title });
          return 'shared';
        }
      }
    } catch {
      // Older app builds can still share the badge's name through the system share sheet.
    }
  }
  return shareText(message);
}

export function formatShareMessage({ title, text, reference }: { title?: string; text: string; reference: string }) {
  const header = title ? `${title}\n` : '';
  return `${header}${text}\n(${reference ? reference + ' · ' : ''}Tova)`;
}
