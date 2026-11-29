package com.tailormate.studio.sms;

import android.Manifest;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.provider.Settings;
import android.telephony.PhoneNumberUtils;
import android.telephony.SmsManager;
import android.telephony.SubscriptionInfo;
import android.telephony.SubscriptionManager;
import android.telephony.TelephonyManager;
import androidx.core.content.ContextCompat;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Shared native helper that dispatches individual single or multipart SMS messages
 * via Android's SmsManager using the selected SIM subscription.
 */
public final class SmsDispatchHelper {
    private static final AtomicInteger REQUEST_SEQ = new AtomicInteger(1000);

    private SmsDispatchHelper() {}

    public static final class DispatchResult {
        public final boolean acceptedByApi;
        public final String errorCode;
        public final String errorMessage;

        DispatchResult(boolean acceptedByApi, String errorCode, String errorMessage) {
            this.acceptedByApi = acceptedByApi;
            this.errorCode = errorCode;
            this.errorMessage = errorMessage;
        }
    }

    public static boolean isAirplaneModeOn(Context context) {
        return Settings.Global.getInt(context.getContentResolver(), Settings.Global.AIRPLANE_MODE_ON, 0) != 0;
    }

    public static boolean hasSendSmsPermission(Context context) {
        return ContextCompat.checkSelfPermission(context, Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED;
    }

    public static boolean hasReadPhoneStatePermission(Context context) {
        return ContextCompat.checkSelfPermission(context, Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED;
    }

    public static boolean hasActiveSim(Context context) {
        if (hasReadPhoneStatePermission(context)) {
            SubscriptionManager subMgr = context.getSystemService(SubscriptionManager.class);
            if (subMgr != null) {
                try {
                    List<SubscriptionInfo> list = subMgr.getActiveSubscriptionInfoList();
                    if (list != null) {
                        return !list.isEmpty();
                    }
                } catch (SecurityException ignored) {}
            }
        }
        TelephonyManager tm = (TelephonyManager) context.getSystemService(Context.TELEPHONY_SERVICE);
        if (tm != null) {
            int state = tm.getSimState();
            return state == TelephonyManager.SIM_STATE_READY;
        }
        return false;
    }

    public static String sanitizePhoneNumber(String raw) {
        if (raw == null) return "";
        String trimmed = raw.trim();
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < trimmed.length(); i++) {
            char c = trimmed.charAt(i);
            if (c >= '0' && c <= '9') {
                sb.append(c);
            } else if (c == '+' && sb.length() == 0) {
                sb.append(c);
            }
        }
        return sb.toString();
    }

    public static boolean isValidSmsPhone(String sanitized) {
        if (sanitized == null || sanitized.isEmpty()) return false;
        String digitsOnly = sanitized.startsWith("+") ? sanitized.substring(1) : sanitized;
        if (digitsOnly.length() < 7 || digitsOnly.length() > 15) return false;
        return PhoneNumberUtils.isWellFormedSmsAddress(sanitized);
    }

    @SuppressWarnings("deprecation")
    public static SmsManager resolveSmsManager(Context context, int subscriptionId) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            SmsManager base = context.getSystemService(SmsManager.class);
            if (base != null && subscriptionId > 0) {
                return base.createForSubscriptionId(subscriptionId);
            }
            if (base != null) return base;
        }
        if (subscriptionId > 0) {
            return SmsManager.getSmsManagerForSubscriptionId(subscriptionId);
        }
        return SmsManager.getDefault();
    }

    public static DispatchResult sendIndividualSms(
        Context context,
        String batchId,
        String recipientId,
        String rawPhone,
        String message,
        int subscriptionId
    ) {
        if (!hasSendSmsPermission(context)) {
            return new DispatchResult(false, "PERMISSION_DENIED", "SMS permission not granted");
        }
        if (isAirplaneModeOn(context)) {
            return new DispatchResult(false, "AIRPLANE_MODE", "Airplane mode is enabled");
        }
        if (!hasActiveSim(context)) {
            return new DispatchResult(false, "NO_SIM", "No active SIM card detected");
        }

        String sanitized = sanitizePhoneNumber(rawPhone);
        if (!isValidSmsPhone(sanitized)) {
            return new DispatchResult(false, "INVALID_PHONE", "Invalid or missing phone number");
        }
        if (message == null || message.trim().isEmpty()) {
            return new DispatchResult(false, "EMPTY_MESSAGE", "Message text cannot be empty");
        }

        try {
            SmsManager smsManager = resolveSmsManager(context, subscriptionId);
            ArrayList<String> parts = smsManager.divideMessage(message);
            if (parts == null || parts.isEmpty()) {
                return new DispatchResult(false, "ENCODING_ERROR", "Could not split SMS message");
            }

            int totalParts = parts.size();
            ArrayList<PendingIntent> sentIntents = new ArrayList<>(totalParts);
            ArrayList<PendingIntent> deliveryIntents = new ArrayList<>(totalParts);

            int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
            }

            for (int i = 0; i < totalParts; i++) {
                Intent sentIntent = new Intent(context, SmsStatusReceiver.class);
                sentIntent.setAction(SmsStatusReceiver.ACTION_SMS_SENT);
                sentIntent.putExtra(SmsStatusReceiver.EXTRA_RECIPIENT_ID, recipientId);
                sentIntent.putExtra(SmsStatusReceiver.EXTRA_BATCH_ID, batchId == null ? "" : batchId);
                sentIntent.putExtra(SmsStatusReceiver.EXTRA_TOTAL_PARTS, totalParts);
                sentIntents.add(PendingIntent.getBroadcast(
                    context,
                    REQUEST_SEQ.incrementAndGet(),
                    sentIntent,
                    pendingFlags
                ));

                Intent deliveredIntent = new Intent(context, SmsStatusReceiver.class);
                deliveredIntent.setAction(SmsStatusReceiver.ACTION_SMS_DELIVERED);
                deliveredIntent.putExtra(SmsStatusReceiver.EXTRA_RECIPIENT_ID, recipientId);
                deliveredIntent.putExtra(SmsStatusReceiver.EXTRA_BATCH_ID, batchId == null ? "" : batchId);
                deliveredIntent.putExtra(SmsStatusReceiver.EXTRA_TOTAL_PARTS, totalParts);
                deliveryIntents.add(PendingIntent.getBroadcast(
                    context,
                    REQUEST_SEQ.incrementAndGet(),
                    deliveredIntent,
                    pendingFlags
                ));
            }

            smsManager.sendMultipartTextMessage(sanitized, null, parts, sentIntents, deliveryIntents);
            return new DispatchResult(true, "", "");
        } catch (SecurityException se) {
            return new DispatchResult(false, "SECURITY_EXCEPTION", "Permission denied by Android system: " + se.getMessage());
        } catch (IllegalArgumentException iae) {
            return new DispatchResult(false, "INVALID_ARGUMENT", "Invalid SMS destination or message: " + iae.getMessage());
        } catch (Exception ex) {
            return new DispatchResult(false, "DISPATCH_ERROR", ex.getMessage() != null ? ex.getMessage() : "Unexpected SMS failure");
        }
    }
}
