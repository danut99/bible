const { withProjectBuildGradle } = require('expo/config-plugins');

const projectRepositories = /^allprojects \{\r?\n  repositories \{/m;
const hermesRepository = `    // Resolve Hermes metadata and AARs through the official React Native Maven proxy.
    exclusiveContent {
      forRepository {
        maven {
          name = 'ReactNativeHermes'
          url = uri('https://repo.reactnative.dev/maven2')
        }
      }
      filter {
        includeModule('com.facebook.hermes', 'hermes-android')
      }
    }`;

module.exports = function withAndroidHermesRepository(config) {
  return withProjectBuildGradle(config, mod => {
    const gradle = mod.modResults;
    if (gradle.contents.includes(hermesRepository)) return mod;
    if (gradle.language !== 'groovy' || !projectRepositories.test(gradle.contents)) {
      throw new Error('Could not find Expo’s Android project repositories for Hermes');
    }

    gradle.contents = gradle.contents.replace(projectRepositories, `$&\n${hermesRepository}`);
    return mod;
  });
};
