# CertTrack Deployment Guide

## Prerequisites
Before building for production, ensure you have the **EAS CLI** installed:
```bash
npm install -g eas-cli
```

## 1. Authentication (Login Requirements)
You must have an **Expo Account** to use EAS Build.
1.  **Sign Up**: Create an account at [expo.dev](https://expo.dev/signup) if you haven't already.
2.  **Login**: Run the following command in your terminal and follow the prompts:
    ```bash
    eas login
    ```
    *You will be asked for your Email/Username and Password.*

## 2. Project Configuration (One-Time Setup)
If this is the first time running EAS for this project, you need to link it to your Expo account:
```bash
cd mobile
eas build:configure
```
*Select `All` if asked for platforms. This will generate/update the `eas.json` ID.*

## 3. Production Build Commands

### Android (.apk / .aab)
To build a production bundle for the Google Play Store (App Bundle):
```bash
cd mobile
eas build --platform android --profile production
```
*   **Note**: For detailed build logs and credentials management, follow the interactive prompts. EAS will handle Keystore generation for you.
*   **Artifact**: The output will be an `.aab` file (for Play Store) or `.apk` (if configured for direct install).

### iOS (.ipa)
To build a production bundle for the Apple App Store:
```bash
cd mobile
eas build --platform ios --profile production
```
*   **Requirement**: You must have a paid **Apple Developer Account**.
*   **Credentials**: EAS will ask you to log in with your Apple ID to generate Certificates and Provisioning Profiles automatically.

## 4. Monitoring Builds
You can monitor the build status in your terminal or via the URL provided in the output (e.g., `https://expo.dev/accounts/.../builds/...`).

## Troubleshooting
- **Build Failed?** Check the logs on the Expo dashboard. Common issues include missing assets or `app.json` configuration errors.
- **Credentials Error?** Run `eas credentials` to manage your keys manually if needed.
