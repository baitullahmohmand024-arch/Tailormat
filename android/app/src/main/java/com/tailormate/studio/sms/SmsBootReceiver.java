package com.tailormate.studio.sms;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import java.util.List;
import org.json.JSONObject;

/**
 * Restores pending scheduled SMS alarms automatically after a device reboot or app update.
 */
public class SmsBootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || intent.getAction() == null) return;
        String action = intent.getAction();
        if (
            Intent.ACTION_BOOT_COMPLETED.equals(action) ||
            Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)
        ) {
            List<JSONObject> pending = SmsScheduleStore.getPendingScheduledBatches(context);
            long now = System.currentTimeMillis();
            for (JSONObject batch : pending) {
                String batchId = batch.optString("batchId", "");
                long scheduledAt = batch.optLong("scheduledAt", 0L);
                if (batchId.isEmpty() || scheduledAt <= 0L) continue;
                // Re-arm alarm (if just recently passed within 10s, trigger immediately for grace evaluation)
                long triggerAt = Math.max(scheduledAt, now + 5000L);
                SmsAlarmReceiver.scheduleAlarm(context, batchId, triggerAt);
            }
        }
    }
}
