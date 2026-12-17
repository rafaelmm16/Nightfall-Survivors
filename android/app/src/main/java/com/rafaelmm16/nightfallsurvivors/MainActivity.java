package com.rafaelmm16.nightfallsurvivors;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import java.util.Locale;

public class MainActivity extends BridgeActivity {

    private int insetTopDp = 0;
    private int insetBottomDp = 0;
    private int insetLeftDp = 0;
    private int insetRightDp = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_NEVER;
            getWindow().setAttributes(lp);
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        View content = findViewById(android.R.id.content);
        if (content != null) {
            content.setBackgroundColor(Color.parseColor("#0a0909"));
        }
        enableImmersiveMode();
        observeSystemInsets();
    }

    @Override
    public void onResume() {
        super.onResume();
        enableImmersiveMode();
        scheduleInsetSync();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            enableImmersiveMode();
            scheduleInsetSync();
        }
    }

    private void enableImmersiveMode() {
        WindowInsetsControllerCompat controller =
                WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        controller.setSystemBarsBehavior(
                WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        );
        controller.hide(WindowInsetsCompat.Type.systemBars());
    }

    private void observeSystemInsets() {
        View decor = getWindow().getDecorView();
        View content = findViewById(android.R.id.content);
        ViewCompat.setOnApplyWindowInsetsListener(decor, (v, insets) -> {
            Insets cutout = insets.getInsetsIgnoringVisibility(
                    WindowInsetsCompat.Type.displayCutout()
            );
            Insets systemBars = insets.getInsetsIgnoringVisibility(
                    WindowInsetsCompat.Type.statusBars()
                            | WindowInsetsCompat.Type.navigationBars()
            );
            // Physically pad the root container past the camera cutout (works on Android 15+/targetSdk 37 edge-to-edge)
            if (content != null) {
                content.setPadding(cutout.left, cutout.top, cutout.right, cutout.bottom);
            }
            float density = getResources().getDisplayMetrics().density;
            if (density <= 0f) density = 1f;
            // Expose remaining non-cutout system bar insets to CSS so we don't double-pad
            insetTopDp = Math.round(Math.max(0, systemBars.top - cutout.top) / density);
            insetBottomDp = Math.round(Math.max(0, systemBars.bottom - cutout.bottom) / density);
            insetLeftDp = Math.round(Math.max(0, systemBars.left - cutout.left) / density);
            insetRightDp = Math.round(Math.max(0, systemBars.right - cutout.right) / density);
            pushInsetsToWebView();
            return insets;
        });
        ViewCompat.requestApplyInsets(decor);
    }

    private void scheduleInsetSync() {
        View decor = getWindow().getDecorView();
        decor.post(this::pushInsetsToWebView);
        decor.postDelayed(this::pushInsetsToWebView, 450);
    }

    private void pushInsetsToWebView() {
        if (getBridge() == null) return;
        WebView webView = getBridge().getWebView();
        if (webView == null) return;
        String js = String.format(
                Locale.US,
                "(function(){var s=document.documentElement.style;"
                        + "s.setProperty('--native-inset-top','%dpx');"
                        + "s.setProperty('--native-inset-bottom','%dpx');"
                        + "s.setProperty('--native-inset-left','%dpx');"
                        + "s.setProperty('--native-inset-right','%dpx');})();",
                insetTopDp,
                insetBottomDp,
                insetLeftDp,
                insetRightDp
        );
        webView.post(() -> webView.evaluateJavascript(js, null));
    }
}
