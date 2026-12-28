// Capacitor reads this file when you run any "npx cap ..." command.
// The app ID (called "bundle ID" on iPhone) lives in ONE place: ventr.config.json.
// Change it with:  npm run set-id -- com.yourdomain.ventr   (see docs/APP_ID.md)
const cfg = require("./ventr.config.json");

if (!cfg.bundleId || cfg.bundleId === "REPLACE_WITH_YOUR_BUNDLE_ID") {
  throw new Error(
    "Ventr: you haven't chosen your app ID yet. Run: npm run set-id -- com.yourdomain.ventr  (read docs/APP_ID.md first)"
  );
}

module.exports = {
  appId: cfg.bundleId,
  appName: cfg.appName || "Ventr",
  webDir: "www",
  ios: { contentInset: "always", backgroundColor: "#ffffff" },
  android: { backgroundColor: "#ffffff" },
  plugins: {
    // Sends web requests natively, so nearby search isn't blocked by browser rules.
    CapacitorHttp: { enabled: true },
    LocalNotifications: { iconColor: "#C2412B" }
  }
};
