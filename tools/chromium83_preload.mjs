// Chromium 83 simulation preload: remove APIs that postdate Chromium 83
// (String.prototype.replaceAll = Chrome 85, Object.hasOwn = Chrome 93)
// before the game code loads. Used by chromium83_boot_test.mjs.
delete String.prototype.replaceAll;
delete Object.hasOwn;
