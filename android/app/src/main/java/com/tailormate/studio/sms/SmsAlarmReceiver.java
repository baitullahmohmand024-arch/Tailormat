package com.tailormate.studio.sms;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.PowerManager;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Triggered by AlarmManager at scheduled date/time, even if TailorMate UI is closed.
 * Uses atomic batch claiming to prevent duplicate sends and supports exact/inexact alarms.
 */
public class SmsAlarmReceiver extends BroadcastReceiver {
    public static final String ACTION_RUN_SCHEDULED_SMS = "com.tailormate.studio.RUN_SCHEDULED_SMS";
    public static final String EXTRA_BATCH_ID = "batch_id";
    private static final long MAX_MISSED_GRACE_MS = 30L * 60L * 1000L;
    private static final ExecutorService EXECUTOR = Executors.newSingleThreadExecutor();

    public static PendingIntent buildAlarmPendingIntent(Context context, String batchId) {
        Intent intent = new Intent(context, SmsAlarmReceiver.class);
        intent.setAction(ACTION_RUN_SCHEDULED_SMS);
        intent.putExtra(EXTRA_BATCH_ID, batchId);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }
        return PendingIntent.getBroadcast(context, batchId.hashCode(), intent, flags);
    }

    public static boolean scheduleAlarm(Context context, String batchId, long triggerAtEpochMs) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return false;
        PendingIntent pi = buildAlarmPendingIntent(context, batchId);

        boolean exactGranted = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            exactGranted = am.canScheduleExactAlarms();
        }

        if (exactGranted) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtEpochMs, pi);
            } else {
                am.setExact(AlarmManager.RTC_WAKEUP, triggerAtEpochMs, pi);
            }
            return true;
        } else {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtEpochMs, pi);
            } else {
                am.set(AlarmManager.RTC_WAKEUP, triggerAtEpochMs, pi);
            }
            return false;
        }
    }

    public static void cancelAlarm(Context context, String batchId) {
        AlarmManager am = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        PendingIntent pi = buildAlarmPendingIntent(context, batchId);
        am.cancel(pi);
        pi.cancel();
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !ACTION_RUN_SCHEDULED_SMS.equals(intent.getAction())) return;
        final String batchId = intent.getStringExtra(EXTRA_BATCH_ID);
        if (batchId == null || batchId.isEmpty()) return;

        // Atomic claim prevents duplicate execution if alarm fires twice
        if (!SmsScheduleStore.claimBatchForDispatch(context, batchId)) {
            return;
        }

        final PendingResult pendingResult = goAsync();
        final Context appCtx = context.getApplicationContext();
        PowerManager pm = (PowerManager) appCtx.getSystemService(Context.POWER_SERVICE);
        final PowerManager.WakeLock wakeLock = pm != null
            ? pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "TailorMate:SmsDispatch")
            : null;
        if (wakeLock != null) {
            wakeLock.acquire(60_000L);
        }

        EXECUTOR.execute(() -> {
            try {
                JSONObject batch = SmsScheduleStore.getBatch(appCtx, batchId);
                if (batch == null) return;

                long scheduledAt = batch.optLong("scheduledAt", 0L);
                long now = System.currentTimeMillis();
                String message = batch.optString("message", "");
                int subscriptionId = batch.optInt("subscriptionId", -1);
                JSONArray recipients = batch.optJSONArray("recipients");
                if (recipients == null) return;

                // If phone was powered off past the grace window, fail safely instead of sending days late
                if (scheduledAt > 0 && (now - scheduledAt) > MAX_MISSED_GRACE_MS) {
                    for (int i = 0; i < recipients.length(); i++) {
                        JSONObject r = recipients.optJSONObject(i);
                        if (r == null) continue;
                        String recId = r.optString("recipientId");
                        SmsScheduleStore.recordRecipientUpdate(
                            appCtx,
                            batchId,
                            recId,
                            "failed",
                            "MISSED_SCHEDULE",
                            "Scheduled time passed while device was off or restricted",
                            now
                        );
                        TailorSmsPlugin.emitStatusUpdateIfActive(
                            batchId,
                            recId,
                            "failed",
                            "MISSED_SCHEDULE",
                            "Scheduled time passed while device was off or restricted",
                            now
                        );
                    }
                    SmsScheduleStore.updateBatchStatus(appCtx, batchId, "missed");
                    return;
                }

                for (int i = 0; i < recipients.length(); i++) {
                    JSONObject r = recipients.optJSONObject(i);
                    if (r == null) continue;
                    String recId = r.optString("recipientId");
                    String phone = r.optString("phoneNumber");

                    SmsDispatchHelper.DispatchResult res = SmsDispatchHelper.sendIndividualSms(
                        appCtx,
                        batchId,
                        recId,
                        phone,
                        message,
                        subscriptionId
                    );

                    if (!res.acceptedByApi) {
                        long ts = System.currentTimeMillis();
                        SmsScheduleStore.recordRecipientUpdate(appCtx, batchId, recId, "failed", res.errorCode, res.errorMessage, ts);
                        TailorSmsPlugin.emitStatusUpdateIfActive(batchId, recId, "failed", res.errorCode, res.errorMessage, ts);
                    }

                    // Brief spacing between carrier submissions to stay well within Android SMS limits
                    try {
                        Thread.sleep(350);
                    } catch (InterruptedException ignored) {}
                }

                SmsScheduleStore.updateBatchStatus(appCtx, batchId, "completed");
            } finally {
                if (wakeLock != null && wakeLock.isHeld()) {
                    wakeLock.release();
                }
                pendingResult.finish();
            }
        });
    }
}
