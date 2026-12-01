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
                .setProjectId("zesty-handler-15fd2")
                .setApplicationId("1:70172718184:web:dcf093a958c322baf037dd")
                .setApiKey("AIzaSyB57EtUcNMW2ZLr2PdC9cM75TiWJY0_zPY")
                .setStorageBucket("zesty-handler-15fd2.firebasestorage.app")
                .build();
            FirebaseApp.initializeApp(this, options);
        }
        registerPlugin(TailorSmsPlugin.class);
        registerPlugin(TailorPrintPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
