import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  BackHandler,
  Linking,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { WebView, WebViewNavigation } from "react-native-webview";
import { StatusBar } from "expo-status-bar";

const BASE = "https://aalazzam312-dot.github.io/ahmed-global-ai/";
const CUSTOMER = BASE + "workspace.html";

export default function App() {
  const web = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);

  const handleBack = useCallback(() => {
    if (canGoBack && web.current) {
      web.current.goBack();
      return true;
    }
    return false;
  }, [canGoBack]);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", handleBack);
    return () => sub.remove();
  }, [handleBack]);

  const handleNavigation = useCallback((state: WebViewNavigation) => {
    setCanGoBack(state.canGoBack);
    setFailed(false);
  }, []);

  const openExternal = useCallback((url: string) => {
    Linking.openURL(url).catch(() => undefined);
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" backgroundColor="#0B1B3A" />
      <View style={styles.top}>
        <Text style={styles.brand}>AHMAD GLOBAL AI</Text>
        <Text style={styles.sub}>منصة الذكاء الاصطناعي للأعمال</Text>
      </View>
      {failed ? (
        <View style={styles.error}>
          <Text style={styles.errorTitle}>تعذر الاتصال بالمنصة</Text>
          <Text style={styles.errorText}>تحقق من الإنترنت ثم أعد المحاولة.</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              setFailed(false);
              setLoading(true);
              web.current?.reload();
            }}
            accessibilityRole="button"
            accessibilityLabel="إعادة المحاولة"
          >
            <Text style={styles.buttonText}>إعادة المحاولة</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openExternal(BASE)} accessibilityRole="link">
            <Text style={styles.link}>فتح الموقع في المتصفح</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.web}>
          {loading && (
            <View style={styles.loading} pointerEvents="none">
              <Text style={styles.loadingText}>جارٍ فتح مساحة العملاء…</Text>
            </View>
          )}
          <WebView
            ref={web}
            source={{ uri: CUSTOMER }}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            cacheEnabled
            pullToRefreshEnabled
            allowsBackForwardNavigationGestures
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction
            setSupportMultipleWindows={false}
            javaScriptCanOpenWindowsAutomatically={false}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onNavigationStateChange={handleNavigation}
            onError={() => {
              setLoading(false);
              setFailed(true);
            }}
            onHttpError={(event) => {
              if (event.nativeEvent.statusCode >= 500) {
                setLoading(false);
                setFailed(true);
              }
            }}
            onRenderProcessGone={() => {
              setLoading(false);
              setFailed(true);
            }}
            onContentProcessDidTerminate={() => {
              setLoading(false);
              setFailed(true);
            }}
            onShouldStartLoadWithRequest={(request) => {
              const url = request.url;
              if (url.startsWith(BASE) || url.startsWith("about:blank")) return true;
              if (
                url.startsWith("https://") ||
                url.startsWith("http://") ||
                url.startsWith("mailto:") ||
                url.startsWith("tel:")
              ) {
                openExternal(url);
                return false;
              }
              return false;
            }}
            originWhitelist={["https://*", "http://*", "about:blank"]}
            style={styles.webview}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F4F7FB" },
  top: { backgroundColor: "#0B1B3A", paddingHorizontal: 18, paddingVertical: 12 },
  brand: { color: "#FFFFFF", fontSize: 17, fontWeight: "800", textAlign: "center" },
  sub: { color: "#D7E3F8", fontSize: 11, textAlign: "center", marginTop: 2 },
  web: { flex: 1 },
  webview: { flex: 1, backgroundColor: "#F4F7FB" },
  loading: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
    backgroundColor: "#F4F7FB",
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: { color: "#0B1B3A", fontWeight: "700" },
  error: { flex: 1, alignItems: "center", justifyContent: "center", padding: 26 },
  errorTitle: { fontSize: 20, fontWeight: "800", color: "#0B1B3A" },
  errorText: { marginTop: 10, color: "#475569", textAlign: "center" },
  button: {
    backgroundColor: "#1E6BFF",
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 18,
  },
  buttonText: { color: "#FFFFFF", fontWeight: "800" },
  link: { color: "#1E6BFF", marginTop: 18, fontWeight: "700" },
});
