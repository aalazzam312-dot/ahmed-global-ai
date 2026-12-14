import React, { useRef, useState } from "react";
import { BackHandler, Linking, Platform, SafeAreaView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { WebView } from "react-native-webview";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";

const BASE = "https://aalazzam312-dot.github.io/ahmed-global-ai/";
const CUSTOMER = BASE + "workspace.html";

export default function App() {
  const web = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  React.useEffect(() => {
    if (Platform.OS !== "android") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (web.current) { web.current.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <ExpoStatusBar style="light" backgroundColor="#0B1B3A" />
      <View style={styles.top}>
        <Text style={styles.brand}>AHMAD GLOBAL AI</Text>
        <Text style={styles.sub}>منصة الذكاء الاصطناعي للأعمال</Text>
      </View>
      {failed ? (
        <View style={styles.error}>
          <Text style={styles.errorTitle}>تعذر الاتصال بالمنصة</Text>
          <Text style={styles.errorText}>تحقق من الإنترنت ثم أعد المحاولة.</Text>
          <TouchableOpacity style={styles.button} onPress={() => { setFailed(false); web.current?.reload(); }}>
            <Text style={styles.buttonText}>إعادة المحاولة</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL(BASE)}><Text style={styles.link}>فتح الموقع في المتصفح</Text></TouchableOpacity>
        </View>
      ) : (
        <View style={styles.web}>
          {loading && <View style={styles.loading}><Text style={styles.loadingText}>جارٍ فتح مساحة العملاء…</Text></View>}
          <WebView
            ref={web}
            source={{ uri: CUSTOMER }}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            setSupportMultipleWindows={false}
            allowsBackForwardNavigationGestures
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            onError={() => { setLoading(false); setFailed(true); }}
            onHttpError={(event) => { if (event.nativeEvent.statusCode >= 500) setFailed(true); }}
            onShouldStartLoadWithRequest={(request) => {
              const url = request.url;
              if (url.startsWith(BASE) || url.startsWith("about:blank")) return true;
              if (url.startsWith("https://") || url.startsWith("http://") || url.startsWith("mailto:") || url.startsWith("tel:")) {
                Linking.openURL(url).catch(() => undefined);
                return false;
              }
              return false;
            }}
            originWhitelist={["https://*", "http://*"]}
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
  loading: { ...StyleSheet.absoluteFillObject, zIndex: 2, backgroundColor: "#F4F7FB", alignItems: "center", justifyContent: "center" },
  loadingText: { color: "#0B1B3A", fontWeight: "700" },
  error: { flex: 1, alignItems: "center", justifyContent: "center", padding: 26 },
  errorTitle: { fontSize: 20, fontWeight: "800", color: "#0B1B3A" },
  errorText: { marginTop: 10, color: "#475569", textAlign: "center" },
  button: { backgroundColor: "#1E6BFF", paddingHorizontal: 22, paddingVertical: 12, borderRadius: 10, marginTop: 18 },
  buttonText: { color: "#FFFFFF", fontWeight: "800" },
  link: { color: "#1E6BFF", marginTop: 18, fontWeight: "700" }
});
