package com.tailormate.studio.sms;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.List;

/**
 * Thread-safe local native store for scheduled SMS batches and background dispatch updates.
 * Uses private app SharedPreferences so background receivers can operate without WebView running.
 */
public final class SmsScheduleStore {
    private static final String PREFS_NAME = "tailormate_sms_native_store";
    private static final String KEY_BATCHES = "scheduled_batches";
    private static final String KEY_UPDATES = "pending_recipient_updates";
    private static final Object LOCK = new Object();

    private SmsScheduleStore() {}

    private static SharedPreferences getPrefs(Context context) {
        return context.getApplicationContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    public static void saveOrUpdateBatch(Context context, JSONObject batch) {
        synchronized (LOCK) {
            try {
                String batchId = batch.getString("batchId");
                JSONArray list = getAllBatchesInternal(context);
                JSONArray next = new JSONArray();
                boolean replaced = false;
                for (int i = 0; i < list.length(); i++) {
                    JSONObject item = list.getJSONObject(i);
                    if (batchId.equals(item.optString("batchId"))) {
                        next.put(batch);
                        replaced = true;
                    } else {
                        next.put(item);
                    }
                }
                if (!replaced) {
                    next.put(batch);
                }
                getPrefs(context).edit().putString(KEY_BATCHES, next.toString()).apply();
            } catch (JSONException ignored) {}
        }
    }

    public static JSONObject getBatch(Context context, String batchId) {
        synchronized (LOCK) {
            JSONArray list = getAllBatchesInternal(context);
            for (int i = 0; i < list.length(); i++) {
                JSONObject obj = list.optJSONObject(i);
                if (obj != null && batchId.equals(obj.optString("batchId"))) {
                    return obj;
                }
            }
            return null;
        }
    }

    /**
     * Atomically transitions a batch from "scheduled" to "dispatching" to prevent duplicate execution.
     */
    public static boolean claimBatchForDispatch(Context context, String batchId) {
        synchronized (LOCK) {
            JSONArray list = getAllBatchesInternal(context);
            boolean claimed = false;
            for (int i = 0; i < list.length(); i++) {
                JSONObject obj = list.optJSONObject(i);
                if (obj != null && batchId.equals(obj.optString("batchId"))) {
                    String status = obj.optString("status", "");
                    if ("scheduled".equals(status)) {
                        try {
                            obj.put("status", "dispatching");
                            obj.put("dispatchedAt", System.currentTimeMillis());
                            claimed = true;
                        } catch (JSONException ignored) {}
                    }
                    break;
                }
            }
            if (claimed) {
                getPrefs(context).edit().putString(KEY_BATCHES, list.toString()).apply();
            }
            return claimed;
        }
    }

    public static void updateBatchStatus(Context context, String batchId, String status) {
        synchronized (LOCK) {
            JSONArray list = getAllBatchesInternal(context);
            for (int i = 0; i < list.length(); i++) {
                JSONObject obj = list.optJSONObject(i);
                if (obj != null && batchId.equals(obj.optString("batchId"))) {
                    try {
                        obj.put("status", status);
                        obj.put("updatedAt", System.currentTimeMillis());
                    } catch (JSONException ignored) {}
                    break;
                }
            }
            getPrefs(context).edit().putString(KEY_BATCHES, list.toString()).apply();
        }
    }

    public static List<JSONObject> getPendingScheduledBatches(Context context) {
        synchronized (LOCK) {
            List<JSONObject> pending = new ArrayList<>();
            JSONArray list = getAllBatchesInternal(context);
            for (int i = 0; i < list.length(); i++) {
                JSONObject obj = list.optJSONObject(i);
                if (obj != null && "scheduled".equals(obj.optString("status"))) {
                    pending.add(obj);
                }
            }
            return pending;
        }
    }

    public static JSONArray getAllBatchesSnapshot(Context context) {
        synchronized (LOCK) {
            return getAllBatchesInternal(context);
        }
    }

    private static JSONArray getAllBatchesInternal(Context context) {
        String raw = getPrefs(context).getString(KEY_BATCHES, "[]");
        try {
            return new JSONArray(raw);
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    public static void recordRecipientUpdate(
        Context context,
        String batchId,
        String recipientId,
        String status,
        String errorCode,
        String errorMessage,
        long timestampMs
    ) {
        synchronized (LOCK) {
            JSONArray updates = getPendingUpdatesInternal(context);
            JSONObject entry = new JSONObject();
            try {
                entry.put("batchId", batchId == null ? "" : batchId);
                entry.put("recipientId", recipientId);
                entry.put("status", status);
                entry.put("errorCode", errorCode == null ? "" : errorCode);
                entry.put("errorMessage", errorMessage == null ? "" : errorMessage);
                entry.put("timestamp", timestampMs);
                updates.put(entry);
                getPrefs(context).edit().putString(KEY_UPDATES, updates.toString()).apply();
            } catch (JSONException ignored) {}
        }
    }

    public static JSONArray drainRecipientUpdates(Context context) {
        synchronized (LOCK) {
            JSONArray updates = getPendingUpdatesInternal(context);
            getPrefs(context).edit().putString(KEY_UPDATES, "[]").apply();
            return updates;
        }
    }

    private static JSONArray getPendingUpdatesInternal(Context context) {
        String raw = getPrefs(context).getString(KEY_UPDATES, "[]");
        try {
            return new JSONArray(raw);
        } catch (JSONException e) {
            return new JSONArray();
        }
    }
}
