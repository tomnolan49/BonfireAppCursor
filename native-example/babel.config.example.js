// Rename to babel.config.js at your React Native / Expo project root.
// Reanimated plugin must be listed last.

module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: ["react-native-reanimated/plugin"],
  };
};
