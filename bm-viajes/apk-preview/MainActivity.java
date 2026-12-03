package com.bmapps.viajes.preview;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowInsets;
import android.webkit.GeolocationPermissions;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceError;
import android.webkit.WebView;
import android.webkit.ValueCallback;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

public final class MainActivity extends Activity {
    private static final String HOST = "fernandomembrilla53-dot.github.io";
    private static final String PATH = "/Ver-en-mi-/bm-viajes/";
    private static final String HOME = "https://" + HOST + PATH;
    private static final int GPS_REQUEST = 41;
    private static final int FILE_REQUEST = 42;
    private ValueCallback<Uri[]> pendingFiles;
    private WebView web;
    private GeolocationPermissions.Callback pendingLocation;
    private String pendingOrigin;

    private boolean allowed(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equalsIgnoreCase(uri.getHost())
            && (uri.getPort() == -1 || uri.getPort() == 443)
            && uri.getUserInfo() == null && uri.getPath() != null
            && uri.getPath().startsWith(PATH);
    }

    private boolean locationOriginAllowed(String origin) {
        Uri uri = Uri.parse(origin);
        return "https".equals(uri.getScheme()) && HOST.equalsIgnoreCase(uri.getHost())
            && (uri.getPort() == -1 || uri.getPort() == 443) && uri.getUserInfo() == null;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xfff3f5f8);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            } else {
                v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            }
            return insets;
        });
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        root.requestApplyInsets();
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setGeolocationEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        web.getSettings().setJavaScriptCanOpenWindowsAutomatically(false);
        web.getSettings().setSupportMultipleWindows(false);
        WebView.setWebContentsDebuggingEnabled(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return false;
                Uri uri = request.getUrl();
                if (allowed(uri)) return false;
                String scheme = uri.getScheme();
                try {
                    if ("https".equals(scheme))
                        startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    else if ("tel".equals(scheme))
                        startActivity(new Intent(Intent.ACTION_DIAL, uri));
                    else if ("mailto".equals(scheme))
                        startActivity(new Intent(Intent.ACTION_SENDTO, uri));
                } catch (android.content.ActivityNotFoundException ignored) {}
                return true;
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame() && !isFinishing()) {
                    new AlertDialog.Builder(MainActivity.this).setTitle("Sin conexión")
                        .setMessage("No pudimos abrir BM Viajes. Revisá tu conexión a Internet.")
                        .setPositiveButton("Reintentar", (d, w) -> web.loadUrl(HOME))
                        .setNegativeButton("Cerrar", (d,w) -> finish()).show();
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingFiles != null) pendingFiles.onReceiveValue(null);
                pendingFiles = callback;
                if (view.getUrl() == null || !allowed(Uri.parse(view.getUrl()))) {
                    pendingFiles.onReceiveValue(null); pendingFiles = null; return true;
                }
                Intent choose = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                choose.addCategory(Intent.CATEGORY_OPENABLE);
                choose.setType("image/*");
                choose.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/jpeg", "image/png"});
                choose.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try { startActivityForResult(choose, FILE_REQUEST); }
                catch (android.content.ActivityNotFoundException e) { pendingFiles.onReceiveValue(null); pendingFiles = null; }
                return true;
            }
            @Override public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                if (!locationOriginAllowed(origin) || web.getUrl() == null || !allowed(Uri.parse(web.getUrl()))) {
                    callback.invoke(origin, false, false);
                    return;
                }
                if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                    || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                    callback.invoke(origin, true, false);
                    return;
                }
                if (pendingLocation != null) pendingLocation.invoke(pendingOrigin, false, false);
                pendingLocation = callback;
                pendingOrigin = origin;
                requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION}, GPS_REQUEST);
            }
        });
        web.loadUrl(HOME);
    }

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grants) {
        super.onRequestPermissionsResult(requestCode, permissions, grants);
        if (requestCode == GPS_REQUEST && pendingLocation != null) {
            boolean granted = checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
            pendingLocation.invoke(pendingOrigin, granted, false);
            pendingLocation = null;
            pendingOrigin = null;
        }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_REQUEST && pendingFiles != null) {
            Uri uri = resultCode == RESULT_OK && data != null ? data.getData() : null;
            Uri[] files = null;
            if (uri != null && "content".equals(uri.getScheme())) {
                try {
                    String type = getContentResolver().getType(uri);
                    if ("image/jpeg".equals(type) || "image/png".equals(type)) files = new Uri[]{uri};
                } catch (SecurityException ignored) {}
            }
            pendingFiles.onReceiveValue(files);
            pendingFiles = null;
        }
    }

    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (pendingFiles != null) pendingFiles.onReceiveValue(null);
        pendingFiles = null;
        if (pendingLocation != null) pendingLocation.invoke(pendingOrigin, false, false);
        pendingLocation = null;
        if (web != null) {
            web.stopLoading();
            web.destroy();
        }
        super.onDestroy();
    }
}
