# Install VetFormulary on Android

The ZIP is a **Progressive Web App (PWA)** deployment bundle, not an APK. It has no backend, package-install step, build dependencies, or patient-data collection. The clinical references and calculator work offline after the service worker has successfully cached the app.

## Deploy once

1. Extract the ZIP. Keep the directory structure intact.
2. Upload the contents to an HTTPS static web host (e.g. your existing clinic intranet with trusted HTTPS, or a static hosting provider/account you control). The folder must serve `index.html`, `manifest.webmanifest`, `sw.js`, all JavaScript/CSS files, and `icons/` from the same origin. The app also supports a subdirectory on that host.
3. Ensure `sw.js` is served as JavaScript and `manifest.webmanifest` as JSON or web app manifest. Do not serve these missing paths as HTML by using a broad SPA fallback.
4. Open the **HTTPS** website in Chrome on Android. Wait for the first load to complete while online.
5. Use the app's **Install app** button if Chrome offers it, or the Chrome menu → **Install app / Add to Home screen**. Labels vary by browser/device.
6. Open from the home screen and test with airplane mode. The formulary, notes, calculator and disease guides should load from the cache; external source links need internet.

A file opened from Downloads (file://) or an ordinary HTTP LAN address does not provide the secure origin required for PWA installation and offline service workers. Desktop development on localhost is allowed by most browsers, but localhost on your Mac is **not** localhost on Android.

## Clinical information and privacy

This package contains clinic-specific reference notes. Host privately or on a clinic-approved HTTPS service if they should not be publicly visible. Static browser bookmarks and calculations are stored/processed locally; browser storage is not encrypted by the app and is not shared between devices. The app does not collect identifiers or store patient records.

Source-checked entries are not independently validated by a veterinary clinician. Unverified or high-risk regimens are shown as review notes rather than calculator presets. External references may be revised, and local Bulgarian SPCs take precedence.

## Updating

Version 3 adds 27 parasite and 23 infectious-disease guides. Both dedicated catalogs and their data are included in the offline cache. Ensure the new disease-data.js file is deployed alongside the other files.

Deploy all version-matched files together. Bump the service-worker cache name in `sw.js` whenever changing the app or reference data. Close other tabs/app windows and reopen the installed app online to allow the new service worker to activate. Test offline again after updating. A previously saved version may still be accessible offline until the update activates.

## Browser installation documentation

https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
