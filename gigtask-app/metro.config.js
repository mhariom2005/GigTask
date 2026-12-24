const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Ensure CommonJS (.cjs) files used by Firebase JS SDK resolve properly.
if (!config.resolver.sourceExts.includes('cjs')) {
  config.resolver.sourceExts.push('cjs');
}

// Note for Expo SDK 53+: if you hit Firebase module export resolution errors,
// uncomment the line below and restart with `npx expo start -c`:
// config.resolver.unstable_enablePackageExports = false;

module.exports = config;
