package com.tailormate.studio;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.tailormate.studio.print.TailorPrintPlugin;
import com.tailormate.studio.sms.TailorSmsPlugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        if (FirebaseApp.getApps(this).isEmpty()) {
            FirebaseOptions options = new FirebaseOptions.Builder()
                .setProjectId("tailormat-247fc")
                .setApplicationId("1:248148447282:android:9a92471f94441d7c85ec2b")
                .setApiKey("AIzaSyCdIoAwOSSs7Uek46X_-sB-WFklFjka59w")
                .setGcmSenderId("248148447282")
                .setStorageBucket("tailormat-247fc.firebasestorage.app")
                .build();
            FirebaseApp.initializeApp(this, options);
        }
        registerPlugin(TailorSmsPlugin.class);
        registerPlugin(TailorPrintPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
