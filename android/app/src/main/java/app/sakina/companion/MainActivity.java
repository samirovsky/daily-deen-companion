package app.sakina.companion;

import android.content.Intent;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        applyShortcutRoute(getIntent(), 1200);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        applyShortcutRoute(intent, 300);
    }

    // App shortcuts (long-press launcher icon) carry their target route as an
    // intent extra; load it on the webview's local origin once it exists.
    private void applyShortcutRoute(Intent intent, long delayMs) {
        if (intent == null) return;
        final String route = intent.getStringExtra("route");
        if (route == null || !route.startsWith("/")) return;
        intent.removeExtra("route"); // consume: never replay on rotation
        getBridge().getWebView().postDelayed(
            () -> getBridge().getWebView().loadUrl(bridge.getLocalUrl() + route),
            delayMs
        );
    }
}
