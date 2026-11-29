package com.tailormate.studio.sms;

import android.Manifest;
import android.app.AlarmManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import android.telephony.SubscriptionInfo;
import android.telephony.SubscriptionManager;
import android.telephony.TelephonyManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.lang.ref.WeakReference;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

@CapacitorPlugin(
    name = "TailorSms",
    permissions = {
        @Permission(alias = "sms", strings = { Manifest.permission.SEND_SMS }),
        @Permission(alias = "phoneState", strings = { Manifest.permission.READ_PHONE_STATE })
    }
)
public class TailorSmsPlugin extends Plugin {
    private static volatile WeakReference<TailorSmsPlugin> activeInstance = new WeakReference<>(null);

    @Override
    public void load() {
        super.load();
        activeInstance = new WeakReference<>(this);
    }

    @Override
    protected void handleOnDestroy() {
        super.handleOnDestroy();
        if (activeInstance.get() == this) {
            activeInstance = new WeakReference<>(null);
        }
    }

    public static void emitStatusUpdateIfActive(
        String batchId,
        String recipientId,
        String status,
        String errorCode,
        String errorMessage,
        long timestampMs
    ) {
        TailorSmsPlugin plugin = activeInstance.get();
        if (plugin == null) return;
        JSObject payload = new JSObject();
        payload.put("batchId", batchId == null ? "" : batchId);
        payload.put("recipientId", recipientId);
        payload.put("status", status);
        payload.put("errorCode", errorCode == null ? "" : errorCode);
        payload.put("errorMessage", errorMessage == null ? "" : errorMessage);
        payload.put("timestamp", timestampMs);
        plugin.notifyListeners("smsStatusUpdate", payload);
    }

    @PluginMethod
    public void checkPermissionsStatus(PluginCall call) {
        call.resolve(buildPermissionsSnapshot());
    }

    @PluginMethod
    public void requestSmsPermissions(PluginCall call) {
        if (
            getPermissionState("sms") == PermissionState.GRANTED &&
            getPermissionState("phoneState") == PermissionState.GRANTED
        ) {
            call.resolve(buildPermissionsSnapshot());
            return;
        }
        requestAllPermissions(call, "smsPermissionsCallback");
    }

    @PermissionCallback
    private void smsPermissionsCallback(PluginCall call) {
        call.resolve(buildPermissionsSnapshot());
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            try {
                Intent intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
                intent.setData(Uri.parse("package:" + getContext().getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(intent);
                JSObject res = new JSObject();
                res.put("opened", true);
                call.resolve(res);
                return;
            } catch (Exception ex) {
                call.reject("Unable to open exact alarm settings: " + ex.getMessage());
                return;
            }
        }
        JSObject res = new JSObject();
        res.put("opened", false);
        call.resolve(res);
    }

    @PluginMethod
    public void getSimCards(PluginCall call) {
        Context ctx = getContext();
        boolean airplaneMode = SmsDispatchHelper.isAirplaneModeOn(ctx);
        boolean phonePerm = getPermissionState("phoneState") == PermissionState.GRANTED;
        boolean hasActiveSim = SmsDispatchHelper.hasActiveSim(ctx);

        JSArray sims = new JSArray();
        if (phonePerm) {
            SubscriptionManager subMgr = ctx.getSystemService(SubscriptionManager.class);
            if (subMgr != null) {
                try {
                    List<SubscriptionInfo> list = subMgr.getActiveSubscriptionInfoList();
                    if (list != null) {
                        for (SubscriptionInfo info : list) {
                            JSObject sim = new JSObject();
                            sim.put("subscriptionId", info.getSubscriptionId());
                            sim.put("slotIndex", info.getSimSlotIndex());
                            sim.put("displayName", info.getDisplayName() != null ? info.getDisplayName().toString() : "SIM " + (info.getSimSlotIndex() + 1));
                            sim.put("carrierName", info.getCarrierName() != null ? info.getCarrierName().toString() : "");
                            String number = "";
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                                try {
                                    number = subMgr.getPhoneNumber(info.getSubscriptionId());
                                } catch (SecurityException ignored) {}
                            } else {
                                @SuppressWarnings("deprecation")
                                String legacyNum = info.getNumber();
                                number = legacyNum != null ? legacyNum : "";
                            }
                            sim.put("number", number != null ? number : "");
                            sims.put(sim);
                        }
                    }
                } catch (SecurityException ignored) {}
            }
        } else if (hasActiveSim) {
            TelephonyManager tm = (TelephonyManager) ctx.getSystemService(Context.TELEPHONY_SERVICE);
            JSObject fallbackSim = new JSObject();
            fallbackSim.put("subscriptionId", -1);
            fallbackSim.put("slotIndex", 0);
            fallbackSim.put("displayName", "Default SIM");
            fallbackSim.put("carrierName", tm != null && tm.getNetworkOperatorName() != null ? tm.getNetworkOperatorName() : "");
            fallbackSim.put("number", "");
            sims.put(fallbackSim);
        }

        JSObject out = new JSObject();
        out.put("sims", sims);
        out.put("airplaneMode", airplaneMode);
        out.put("hasActiveSim", hasActiveSim);
        out.put("permissionGranted", phonePerm);
        call.resolve(out);
    }

    @PluginMethod
    public void sendSingleSms(PluginCall call) {
        String batchId = call.getString("batchId", "");
        String recipientId = call.getString("recipientId", "");
        String phoneNumber = call.getString("phoneNumber", "");
        String message = call.getString("message", "");
        int subscriptionId = call.getInt("subscriptionId", -1);

        if (recipientId == null || recipientId.isEmpty()) {
            call.reject("Missing recipientId");
            return;
        }

        SmsDispatchHelper.DispatchResult res = SmsDispatchHelper.sendIndividualSms(
            getContext(),
            batchId,
            recipientId,
            phoneNumber,
            message,
            subscriptionId
        );

        JSObject out = new JSObject();
        out.put("accepted", res.acceptedByApi);
        out.put("errorCode", res.errorCode);
        out.put("errorMessage", res.errorMessage);
        call.resolve(out);
    }

    @PluginMethod
    public void scheduleSmsBatch(PluginCall call) {
        String batchId = call.getString("batchId", "");
        Long scheduledAtMs = call.getLong("scheduledAtEpochMs");
        String message = call.getString("message", "");
        int subscriptionId = call.getInt("subscriptionId", -1);
        String simLabel = call.getString("simLabel", "Default SIM");
        JSArray recipients = call.getArray("recipients");

        if (batchId == null || batchId.isEmpty() || scheduledAtMs == null || message == null || message.trim().isEmpty() || recipients == null || recipients.length() == 0) {
            call.reject("Invalid scheduled SMS batch parameters");
            return;
        }
        if (scheduledAtMs <= System.currentTimeMillis() + 5000L) {
            call.reject("Scheduled time must be in the future");
            return;
        }

        JSONObject existing = SmsScheduleStore.getBatch(getContext(), batchId);
        if (existing != null && !"scheduled".equals(existing.optString("status"))) {
            call.reject("Batch has already been processed and cannot be re-scheduled with the same ID");
            return;
        }

        try {
            JSONObject batchObj = new JSONObject();
            batchObj.put("batchId", batchId);
            batchObj.put("scheduledAt", scheduledAtMs);
            batchObj.put("message", message);
            batchObj.put("subscriptionId", subscriptionId);
            batchObj.put("simLabel", simLabel);
            batchObj.put("status", "scheduled");
            batchObj.put("recipients", new JSONArray(recipients.toString()));
            batchObj.put("updatedAt", System.currentTimeMillis());

            SmsScheduleStore.saveOrUpdateBatch(getContext(), batchObj);
            boolean exactUsed = SmsAlarmReceiver.scheduleAlarm(getContext(), batchId, scheduledAtMs);

            JSObject out = new JSObject();
            out.put("scheduled", true);
            out.put("exactAlarmUsed", exactUsed);
            call.resolve(out);
        } catch (JSONException e) {
            call.reject("Failed to serialize schedule payload: " + e.getMessage());
        }
    }

    @PluginMethod
    public void cancelScheduledBatch(PluginCall call) {
        String batchId = call.getString("batchId", "");
        if (batchId == null || batchId.isEmpty()) {
            call.reject("Missing batchId");
            return;
        }
        SmsAlarmReceiver.cancelAlarm(getContext(), batchId);
        SmsScheduleStore.updateBatchStatus(getContext(), batchId, "cancelled");
        JSObject out = new JSObject();
        out.put("cancelled", true);
        call.resolve(out);
    }

    @PluginMethod
    public void syncNativeUpdates(PluginCall call) {
        JSONArray updates = SmsScheduleStore.drainRecipientUpdates(getContext());
        JSONArray batches = SmsScheduleStore.getAllBatchesSnapshot(getContext());
        try {
            JSObject out = new JSObject();
            out.put("updates", JSArray.from(updates));
            out.put("batches", JSArray.from(batches));
            call.resolve(out);
        } catch (Exception e) {
            JSObject out = new JSObject();
            out.put("updates", new JSArray());
            out.put("batches", new JSArray());
            call.resolve(out);
        }
    }

    private JSObject buildPermissionsSnapshot() {
        AlarmManager am = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        boolean exactAlarm = true;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && am != null) {
            exactAlarm = am.canScheduleExactAlarms();
        }
        JSObject out = new JSObject();
        out.put("sms", permissionLabel(getPermissionState("sms")));
        out.put("phoneState", permissionLabel(getPermissionState("phoneState")));
        out.put("exactAlarm", exactAlarm);
        out.put("sdkInt", Build.VERSION.SDK_INT);
        return out;
    }

    private String permissionLabel(PermissionState state) {
        if (state == PermissionState.GRANTED) return "granted";
        if (state == PermissionState.DENIED) return "denied";
        return "prompt";
    }
}
