const { readFile, writeFile } = require('node:fs/promises');
const { join } = require('node:path');
const { withFinalizedMod } = require('expo/config-plugins');

const iconForeground = /<foreground\s+android:drawable="@mipmap\/ic_launcher_foreground"\s*\/>/;
// Insets on each edge fit the full shepherd into Android's 66 dp circular safe zone.
const paddedForeground = [
  '<foreground>',
  '        <inset android:drawable="@mipmap/ic_launcher_foreground" android:inset="20%"/>',
  '    </foreground>',
].join('\n');

module.exports = function withAndroidLauncherIcon(config) {
  if (!config.android?.adaptiveIcon?.foregroundImage) return config;

  return withFinalizedMod(config, ['android', async mod => {
    const directory = join(mod.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res', 'mipmap-anydpi-v26');

    for (const name of ['ic_launcher.xml', 'ic_launcher_round.xml']) {
      const path = join(directory, name);
      const current = await readFile(path, 'utf8');
      if (current.includes(paddedForeground)) continue;
      if (!iconForeground.test(current)) {
        throw new Error(`Expo-generated foreground is missing from ${name}`);
      }
      await writeFile(path, current.replace(iconForeground, paddedForeground), 'utf8');
    }

    return mod;
  }]);
};
