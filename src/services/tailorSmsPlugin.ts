import { Capacitor, PluginListenerHandle, registerPlugin } from '@capacitor/core';
import { SimCardInfo, SmsPermissionsSnapshot, SmsRecipientStatus } from '../types/models';

export interface SmsStatusUpdateEvent {
  batchId: string;
  recipientId: string;
  status: SmsRecipientStatus;
  errorCode: string;
  errorMessage: string;
  timestamp: number;
}

export interface NativeUpdateSyncResponse {
  updates: SmsStatusUpdateEvent[];
  batches: Array<{
    batchId: string;
    status: string;
    scheduledAt: number;
  }>;
}

export interface TailorSmsPluginInterface {
  checkPermissionsStatus(): Promise<SmsPermissionsSnapshot>;
  requestSmsPermissions(): Promise<SmsPermissionsSnapshot>;
  openExactAlarmSettings(): Promise<{ opened: boolean }>;
  getSimCards(): Promise<{
    sims: SimCardInfo[];
    airplaneMode: boolean;
    hasActiveSim: boolean;
    permissionGranted: boolean;
  }>;
  sendSingleSms(options: {
    batchId: string;
    recipientId: string;
    phoneNumber: string;
    message: string;
    subscriptionId: number;
  }): Promise<{
    accepted: boolean;
    errorCode: string;
    errorMessage: string;
  }>;
  scheduleSmsBatch(options: {
    batchId: string;
    scheduledAtEpochMs: number;
    message: string;
    subscriptionId: number;
    simLabel: string;
    recipients: Array<{
      recipientId: string;
      customerId: string;
      customerName: string;
      phoneNumber: string;
    }>;
  }): Promise<{
    scheduled: boolean;
    exactAlarmUsed: boolean;
  }>;
  cancelScheduledBatch(options: { batchId: string }): Promise<{ cancelled: boolean }>;
  syncNativeUpdates(): Promise<NativeUpdateSyncResponse>;
  addListener(
    eventName: 'smsStatusUpdate',
    listenerFunc: (event: SmsStatusUpdateEvent) => void
  ): Promise<PluginListenerHandle>;
}

/**
 * Honest Web/Browser fallback when running outside an Android APK.
 * Never simulates fake SMS delivery.
 */
class TailorSmsWebFallback implements TailorSmsPluginInterface {
  async checkPermissionsStatus(): Promise<SmsPermissionsSnapshot> {
    return {
      sms: 'denied',
      phoneState: 'denied',
      exactAlarm: false,
      sdkInt: 0,
    };
  }

  async requestSmsPermissions(): Promise<SmsPermissionsSnapshot> {
    return this.checkPermissionsStatus();
  }

  async openExactAlarmSettings(): Promise<{ opened: boolean }> {
    return { opened: false };
  }

  async getSimCards(): Promise<{
    sims: SimCardInfo[];
    airplaneMode: boolean;
    hasActiveSim: boolean;
    permissionGranted: boolean;
  }> {
    return {
      sims: [],
      airplaneMode: false,
      hasActiveSim: false,
      permissionGranted: false,
    };
  }

  async sendSingleSms(): Promise<{
    accepted: boolean;
    errorCode: string;
    errorMessage: string;
  }> {
    return {
      accepted: false,
      errorCode: 'NATIVE_ANDROID_REQUIRED',
      errorMessage: 'Web preview cannot access a mobile SIM. Install the Android APK on your phone to send real SMS.',
    };
  }

  async scheduleSmsBatch(): Promise<{ scheduled: boolean; exactAlarmUsed: boolean }> {
    return { scheduled: true, exactAlarmUsed: false };
  }

  async cancelScheduledBatch(): Promise<{ cancelled: boolean }> {
    return { cancelled: true };
  }

  async syncNativeUpdates(): Promise<NativeUpdateSyncResponse> {
    return { updates: [], batches: [] };
  }

  async addListener(): Promise<PluginListenerHandle> {
    return { remove: async () => undefined };
  }
}

export const TailorSms = registerPlugin<TailorSmsPluginInterface>('TailorSms', {
  web: () => new TailorSmsWebFallback(),
});

export function isAndroidNativeRuntime(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}
