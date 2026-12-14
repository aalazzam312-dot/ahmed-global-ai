# AHMAD GLOBAL AI mobile apps

This Expo React Native project is the iOS/Android customer-app shell for the existing AHMAD GLOBAL AI service. It opens the existing authenticated customer workspace at:

- https://aalazzam312-dot.github.io/ahmed-global-ai/workspace.html

It does not create a second user database or a separate owner login. Owner-console URLs are not included in the app navigation.

## Local development

```bash
npm install
npx expo start
```

## Build Android and iOS

Install EAS CLI, sign in to an Expo account, then run:

```bash
eas build:configure
eas build --platform android --profile production
eas build --platform ios --profile production
```

For store release, the owner must supply their own Google Play Console and Apple Developer accounts, complete store identity/privacy declarations, and approve the final builds. This repository addition alone does not publish either app or create store accounts.

## Important release checks

- Verify Supabase login/session persistence in the native WebView on real Android and iOS devices.
- Test OTP/password recovery, uploads, file downloads, video playback, deep links, and logout.
- Add the final app icon/splash artwork and privacy-policy URL.
- Review Apple App Store and Google Play policies for apps that primarily display web content. A richer native experience may be required for approval.
