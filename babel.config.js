// Build the plugins array, conditionally including strip-logs plugin
const path = require('path');
const plugins = [
  // Decorators must run before class-properties and TypeScript transforms
  ['@babel/plugin-proposal-decorators', { legacy: true }],
  ['@babel/plugin-proposal-class-properties', { loose: true }],
  // Finally, strip TypeScript syntax and handle 'declare' fields
  ['@babel/plugin-transform-typescript', { allowDeclareFields: true }],
];

// Strip logs based on LOG_LEVEL env var (only active when LOG_LEVEL is set)
// Usage: LOG_LEVEL=0 npm run dev:server  (strips all logs)
//        LOG_LEVEL=2 npm run dev:server  (keeps errors + warnings)
if (process.env.LOG_LEVEL !== undefined) {
  const logLevel = parseInt(process.env.LOG_LEVEL, 10);
  if (logLevel < 4) {
    // Only add plugin when we're actually stripping something
    // Use path.resolve with __dirname to ensure resolution relative to this file's location
    const pluginPath = path.resolve(__dirname, './babel-plugin-strip-logs');
    plugins.push([
      require.resolve(pluginPath),
      { logLevel: logLevel.toString() }
    ]);
    console.log(`[babel] Log stripping enabled: LOG_LEVEL=${logLevel}`);
  }
}

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins,
};
