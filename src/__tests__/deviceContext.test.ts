import { Platform } from 'react-native';

jest.mock('expo-constants', () => ({
    __esModule: true,
    default: { expoConfig: { version: '1.2.3' } },
}));

import { getDeviceContext } from '../Utils/deviceContext';
import Constants from 'expo-constants';

function setPlatformVersion(value: unknown) {
    Object.defineProperty(Platform, 'Version', { value, configurable: true, writable: true });
}

describe('getDeviceContext', () => {
    const originalVersion = Platform.Version;

    afterEach(() => {
        setPlatformVersion(originalVersion);
        (Constants as any).expoConfig = { version: '1.2.3' };
    });

    it('reports the app version from the expo config', () => {
        expect(getDeviceContext().appVersion).toBe('1.2.3');
    });

    it('reports the platform the app is running on', () => {
        expect(getDeviceContext().platform).toBe(Platform.OS);
    });

    it('stringifies a numeric OS version, as Android reports', () => {
        setPlatformVersion(34);

        expect(getDeviceContext().osVersion).toBe('34');
    });

    it('keeps a string OS version as-is, as iOS reports', () => {
        setPlatformVersion('18.2');

        expect(getDeviceContext().osVersion).toBe('18.2');
    });

    it('omits the OS version when the platform does not report one', () => {
        setPlatformVersion(undefined);

        expect(getDeviceContext().osVersion).toBeUndefined();
    });

    it('omits the app version when the expo config has none', () => {
        (Constants as any).expoConfig = undefined;

        expect(getDeviceContext().appVersion).toBeUndefined();
    });
});
