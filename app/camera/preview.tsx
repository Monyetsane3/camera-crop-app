// app/camera/preview.tsx
import { router, Stack, useLocalSearchParams } from "expo-router";
import React from "react";
import { Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AppBar from "../../components/AppBar";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function CroppedPreviewScreen() {
  // don't provide a custom generic here to avoid the Route constraint error
  const params = useLocalSearchParams();
  const imageUri = typeof params.imageUri === "string" ? params.imageUri : undefined;
  const cropX = Number(params.cropX ?? 0);
  const cropY = Number(params.cropY ?? 0);
  const cropW = Number(params.cropW ?? 100);
  const cropH = Number(params.cropH ?? 100);
  const containerW = Number(params.containerW ?? SCREEN_WIDTH);
  const containerH = Number(params.containerH ?? Math.round(containerW * 1.5));

  const viewportW = SCREEN_WIDTH - 40;
  const scale = viewportW / Math.max(1, containerW);
  const translateX = -cropX * scale;
  const translateY = -cropY * scale;
  const newImageW = containerW * scale;
  const newImageH = containerH * scale;

  const onContinue = () => {
    router.push({
      pathname: "/subject-selection",
      params: {
        imageUri,
        cropX,
        cropY,
        cropW,
        cropH,
        containerW,
        containerH,
      } as any,
    } as any);
  };

  const onBack = () => router.back();

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <AppBar />
        <View style={styles.previewTop}>
          <Text style={styles.previewTitle}>Cropped Question</Text>

          <View style={[styles.cropViewport, { width: viewportW, height: Math.max(60, Math.round((viewportW * cropH) / Math.max(1, cropW))) }]}>
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={{
                  width: newImageW,
                  height: newImageH,
                  transform: [{ translateX }, { translateY }],
                }}
                resizeMode="cover"
              />
            ) : null}
          </View>
        </View>

        <View style={styles.bottomCard}>
          <Text style={styles.cardTitle}>What is the question related to?</Text>

          <TouchableOpacity style={styles.continueBtn} onPress={onContinue}>
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  previewTop: { alignItems: "center", paddingTop: 12, paddingHorizontal: 20 },
  previewTitle: { color: "#fff", fontSize: 16, fontWeight: "700", marginBottom: 12 },
  cropViewport: {
    overflow: "hidden",
    borderRadius: 12,
    borderWidth: 4,
    borderColor: "#fff",
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
  },

  bottomCard: {
    marginTop: 24,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    flex: 1,
  },
  cardTitle: { textAlign: "center", fontSize: 18, fontWeight: "700", marginBottom: 18 },
  continueBtn: { backgroundColor: "#1E90FF", paddingVertical: 14, borderRadius: 12, alignItems: "center", marginBottom: 12 },
  continueText: { color: "#fff", fontWeight: "700" },
  backBtn: { alignItems: "center", paddingVertical: 12 },
  backText: { color: "#1E90FF", fontWeight: "700" },
});
