import type { ExpoConfig } from 'expo/config';

import easJson from './eas.json';

// Dev and production are separate apps, so both can be on one phone.
// eas.json sets APP_VARIANT. Anything built without it is the dev app.
const isProduction = process.env.APP_VARIANT === 'production';

// Printed by `eas init`. This is an identifier, not a secret.
const EAS_PROJECT_ID = '1219f101-f4f2-43e4-87ab-4a62f6c3a083';

// The server address is baked into the build, and the .env files point at dev and
// localhost. Without this check a production app could silently use one of those.
if (isProduction) {
    const serverUrl = process.env.EXPO_PUBLIC_SERVER_URL;
    if (
        !serverUrl?.startsWith('https://') ||
        serverUrl === easJson.build.dev.env.EXPO_PUBLIC_SERVER_URL
    ) {
        throw new Error(
            'Set EXPO_PUBLIC_SERVER_URL to the production server in eas.json (build.production.env).'
        );
    }
}

const config: ExpoConfig = {
    name: isProduction ? 'WorkoutTracker' : 'WT Dev',
    slug: 'workouttracker-mobileapp',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/images/icon.png',
    scheme: isProduction ? 'workouttrackermobileapp' : 'workouttrackermobileapp-dev',
    userInterfaceStyle: 'automatic',
    newArchEnabled: true,
    ios: {
        supportsTablet: true,
        bundleIdentifier: isProduction
            ? 'com.jacobbaca.workouttracker'
            : 'com.jacobbaca.workouttracker.dev',
        infoPlist: {
            // The app only uses standard HTTPS. Without this, every TestFlight build
            // waits for the export compliance question to be answered by hand.
            ITSAppUsesNonExemptEncryption: false,
        },
    },
    android: {
        adaptiveIcon: {
            backgroundColor: '#E6F4FE',
            foregroundImage: './assets/images/android-icon-foreground.png',
            backgroundImage: './assets/images/android-icon-background.png',
            monochromeImage: './assets/images/android-icon-monochrome.png',
        },
        edgeToEdgeEnabled: true,
        predictiveBackGestureEnabled: false,
    },
    web: {
        output: 'static',
        favicon: './assets/images/favicon.png',
    },
    plugins: [
        'expo-router',
        [
            'expo-splash-screen',
            {
                image: './assets/images/splash-icon.png',
                imageWidth: 200,
                resizeMode: 'contain',
                backgroundColor: '#ffffff',
                dark: {
                    backgroundColor: '#000000',
                },
            },
        ],
        'expo-secure-store',
    ],
    experiments: {
        typedRoutes: true,
        reactCompiler: true,
    },
    jsEngine: 'hermes',
    extra: { eas: { projectId: EAS_PROJECT_ID } },
};

export default config;
