const fs = require('fs');
const path = require('path');

// يطبّق إصلاحات الأندرويد على منصة جديدة (بعد cap add):
// 1) قفل WebView لمنع التمرير المرن خارج حدود الشاشة
// 2) التأكد من عدم وجود أيقونات ديناميكية (aliases) في المانيفست

const root = path.join(__dirname, '..');

const MAIN_ACTIVITY = `package com.hissn.azkar;

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import android.window.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        removeSplashIcon();
        lockWebView();
    }

    private void removeSplashIcon() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                SplashScreen splash = getSplashScreen();
                if (splash != null) {
                    splash.setIconSplashScreenDrawable(null);
                }
            }
        } catch (Exception e) {
            // ignore
        }
    }

    private void lockWebView() {
        try {
            WebView wv = bridge != null ? bridge.getWebView() : null;
            if (wv != null) {
                wv.setOverScrollMode(View.OVER_SCROLL_NEVER);
                wv.setVerticalScrollBarEnabled(false);
                wv.setHorizontalScrollBarEnabled(false);
            }
        } catch (Exception e) {
            // ignore
        }
    }
}
`;

const mainActivityPath = path.join(root, 'android', 'app', 'src', 'main', 'java', 'com', 'hissn', 'azkar', 'MainActivity.java');
if (fs.existsSync(mainActivityPath)) {
  fs.writeFileSync(mainActivityPath, MAIN_ACTIVITY.replace(/\n/g, '\r\n'), 'utf8');
  console.log('MainActivity patched (lockWebView)');
} else {
  console.error('MainActivity.java not found — run npx cap add android first');
  process.exit(1);
}

// إزالة أي activity-alias إن وُجدت (نظام الأيقونة الموحدة)
const manifestPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (fs.existsSync(manifestPath)) {
  let m = fs.readFileSync(manifestPath, 'utf8');
  const before = m;
  m = m.replace(/<!--.*?-->/gs, '');
  m = m.replace(/<activity-alias[\s\S]*?<\/activity-alias>/g, '');
  if (m !== before) {
    fs.writeFileSync(manifestPath, m, 'utf8');
    console.log('AndroidManifest cleaned (aliases removed)');
  } else {
    console.log('AndroidManifest already clean');
  }
}

// إصلاح styles.xml — إزالة أيقونة الـ splash واستبدالها بالـ drawable
const stylesPath = path.join(root, 'android', 'app', 'src', 'main', 'res', 'values', 'styles.xml');
if (fs.existsSync(stylesPath)) {
  let s = fs.readFileSync(stylesPath, 'utf8');
  const before = s;
  // أزل أيقونة splash إن وُجدت
  s = s.replace(/<item name="windowSplashScreenAnimatedIcon">[^<]*<\/item>/g,
    '<item name="windowSplashScreenAnimatedIcon">@null</item>');
  // اجعل الخلفية تستخدم drawable/splash بدل اللون الأسود
  s = s.replace(/<item name="android:background">#[0-9a-fA-F]+<\/item>/g,
    '<item name="android:background">@drawable/splash</item>');
  if (s !== before) {
    fs.writeFileSync(stylesPath, s, 'utf8');
    console.log('styles.xml patched (splash icon removed, drawable set)');
  } else {
    console.log('styles.xml already clean');
  }
}
