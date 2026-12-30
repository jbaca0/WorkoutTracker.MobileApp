import Constants from 'expo-constants';
import { Platform } from 'react-native';

export interface DeviceContext {
    appVersion?: string;
    platform?: string;
    osVersion?: string;
}

/**
 * Context attached to every feedback submission. These fields carry more dedup
 * signal than the user's prose does, so they are captured automatically rather
 * than asked for.
 */
export function getDeviceContext(): DeviceContext {
    const version = Constants.expoConfig?.version;

    return {
        appVersion: version ?? undefined,
        platform: Platform.OS,
        osVersion: Platform.Version !== undefined ? String(Platform.Version) : undefined,
    };
}
