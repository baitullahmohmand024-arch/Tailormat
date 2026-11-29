package com.tailormate.studio.sms;

import android.app.Activity;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.SmsManager;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Handles native Android SENT and DELIVERED PendingIntent broadcasts for single & multipart SMS.
 * Distinguishes carrier handoff ("sent_to_carrier") from true delivery reports ("delivered").
 */
public class SmsStatusReceiver extends BroadcastReceiver {
    public static final String ACTION_SMS_SENT = "com.tailormate.studio.SMS_SENT";
    public static final String ACTION_SMS_DELIVERED = "com.tailormate.studio.SMS_DELIVERED";

    public static final String EXTRA_RECIPIENT_ID = "recipient_id";
    public static final String EXTRA_BATCH_ID = "batch_id";
    public static final String EXTRA_TOTAL_PARTS = "total_parts";

    private static final Map<String, PartTracker> SENT_TRACKERS = new ConcurrentHashMap<>();
    private static final Map<String, PartTracker> DELIVERY_TRACKERS = new ConcurrentHashMap<>();

    private static final class PartTracker {
        final int totalParts;
        int completedParts = 0;
        boolean anyFailed = false;
        int firstErrorCode = 0;
        String firstErrorMessage = "";

        PartTracker(int totalParts) {
            this.totalParts = Math.max(1, totalParts);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;

        String action = intent.getAction();
        String recipientId = intent.getStringExtra(EXTRA_RECIPIENT_ID);
        String batchId = intent.getStringExtra(EXTRA_BATCH_ID);
        int totalParts = Math.max(1, intent.getIntExtra(EXTRA_TOTAL_PARTS, 1));
        if (recipientId == null || recipientId.isEmpty()) return;

        int resultCode = getResultCode();
        long now = System.currentTimeMillis();

        if (ACTION_SMS_SENT.equals(action)) {
            PartTracker tracker = SENT_TRACKERS.computeIfAbsent(recipientId, k -> new PartTracker(totalParts));
            synchronized (tracker) {
                tracker.completedParts++;
                if (resultCode != Activity.RESULT_OK) {
                    tracker.anyFailed = true;
                    if (tracker.firstErrorMessage.isEmpty()) {
                        tracker.firstErrorCode = resultCode;
                        tracker.firstErrorMessage = describeSendError(resultCode, intent);
                    }
                }
                if (tracker.completedParts >= tracker.totalParts) {
                    SENT_TRACKERS.remove(recipientId);
                    String status = tracker.anyFailed ? "failed" : "sent_to_carrier";
                    String errCode = tracker.anyFailed ? String.valueOf(tracker.firstErrorCode) : "";
                    String errMsg = tracker.anyFailed ? tracker.firstErrorMessage : "";

                    SmsScheduleStore.recordRecipientUpdate(context, batchId, recipientId, status, errCode, errMsg, now);
                    TailorSmsPlugin.emitStatusUpdateIfActive(batchId, recipientId, status, errCode, errMsg, now);
                }
            }
        } else if (ACTION_SMS_DELIVERED.equals(action)) {
            PartTracker tracker = DELIVERY_TRACKERS.computeIfAbsent(recipientId, k -> new PartTracker(totalParts));
            synchronized (tracker) {
                tracker.completedParts++;
                if (resultCode != Activity.RESULT_OK) {
                    tracker.anyFailed = true;
                }
                if (tracker.completedParts >= tracker.totalParts) {
                    DELIVERY_TRACKERS.remove(recipientId);
                    if (!tracker.anyFailed) {
                        SmsScheduleStore.recordRecipientUpdate(context, batchId, recipientId, "delivered", "", "", now);
                        TailorSmsPlugin.emitStatusUpdateIfActive(batchId, recipientId, "delivered", "", "", now);
                    }
                }
            }
        }
    }

    private static String describeSendError(int resultCode, Intent intent) {
        int errorCodeExtra = intent.getIntExtra("errorCode", -1);
        switch (resultCode) {
            case SmsManager.RESULT_ERROR_GENERIC_FAILURE:
                return errorCodeExtra >= 0
                    ? "Carrier rejected or insufficient balance (code " + errorCodeExtra + ")"
                    : "Carrier rejected SMS or insufficient balance";
            case SmsManager.RESULT_ERROR_RADIO_OFF:
                return "Mobile radio is off (Airplane mode or no cellular signal)";
            case SmsManager.RESULT_ERROR_NULL_PDU:
                return "SMS encoding error (Null PDU)";
            case SmsManager.RESULT_ERROR_NO_SERVICE:
                return "No mobile network service available";
            case SmsManager.RESULT_ERROR_LIMIT_EXCEEDED:
                return "Device SMS sending rate limit exceeded";
            case SmsManager.RESULT_ERROR_SHORT_CODE_NOT_ALLOWED:
            case SmsManager.RESULT_ERROR_SHORT_CODE_NEVER_ALLOWED:
                return "SMS blocked by carrier or device restriction";
            default:
                return "SMS send failed (code " + resultCode + ")";
        }
    }
}
