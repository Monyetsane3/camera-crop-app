


// app/camera/index.tsx
import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import React, { useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AppBar from "../../components/AppBar";

export default function CameraScreen() {
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [isReady, setIsReady] = useState(false);
  const [isTaking, setIsTaking] = useState(false);

  React.useEffect(() => {
    // if permission is available but not granted we can ask
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const takePicture = async () => {
    if (!cameraRef.current || isTaking) return;
    try {
      setIsTaking(true);
      // CameraView provides takePictureAsync on web/native depending on expo version.
      const photo = await (cameraRef.current as any).takePictureAsync?.({ quality: 0.8 });
      if (photo?.uri) {
        // push to editor with imageUri param
        router.push({ pathname: "/camera/editor", params: { imageUri: photo.uri } } as any);
      } else {
        console.warn("No photo returned");
      }
    } catch (err) {
      console.error("takePicture error", err);
    } finally {
      setIsTaking(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.container}>
        <AppBar />
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#fff" />
        </View>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <AppBar />
        <View style={styles.center}>
          <Text style={styles.text}>No camera access. Please allow camera permissions.</Text>
          <TouchableOpacity onPress={requestPermission} style={styles.permissionBtn}>
            <Text style={{ color: "#fff" }}>Request Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppBar />
      <View style={styles.cameraArea}>
        {/* CameraView placed below AppBar */}
        <CameraView
          ref={(r) => {
            // @ts-ignore - CameraView typing may vary; keep as any for runtime usage
            cameraRef.current = r;
          }}
          style={StyleSheet.absoluteFill}
          onCameraReady={() => setIsReady(true)}
          facing="back"
        />

        {/* when camera not ready show prompt centered */}
        {!isReady && (
          <View style={styles.center}>
            <Text style={styles.title}>Take a pic and get an answer</Text>
            <Text style={styles.hint}>Center the question and press the shutter</Text>
          </View>
        )}
      </View>

      {/* bottom controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.push("/gallery" as any)}>
          <Text style={styles.icon}>🖼️</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.captureBtn} onPress={takePicture} disabled={!isReady || isTaking}>
          {isTaking ? <ActivityIndicator color="#000" /> : <View style={styles.innerCircle} />}
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconBtn} onPress={() => { /* voice placeholder */ }}>
          <Text style={styles.icon}>🎙️</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabs}>
        <Text style={styles.tabText}>Search</Text>
        <Text style={[styles.tabText, styles.tabActive]}>Camera</Text>
        <Text style={styles.tabText}>Profile</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  cameraArea: { flex: 1, backgroundColor: "#000" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { color: "#fff", fontSize: 20, fontWeight: "700" },
  hint: { color: "#aaa", marginTop: 8 },
  controls: {
    height: 120,
    paddingHorizontal: 28,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#000",
  },
  iconBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
  },
  icon: { color: "#fff", fontSize: 22 },
  captureBtn: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 5,
    borderColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  innerCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: "#7fb4be",
  },
  tabs: {
    height: 56,
    backgroundColor: "#000",
    borderTopWidth: 0.5,
    borderTopColor: "#111",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  tabText: { color: "#aaa" },
  tabActive: { color: "#fff", fontWeight: "700" },
  text: { color: "#fff" },
  permissionBtn: { marginTop: 12, backgroundColor: "#333", padding: 10, borderRadius: 8 },
});
