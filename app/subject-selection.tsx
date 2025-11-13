// app/subject-selection.tsx
import { router, Stack, useLocalSearchParams } from "expo-router";
import React from "react";
import { Dimensions, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import AppBar from "../components/AppBar";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const subjects = ["Mathematics", "Biology", "Physics", "Chemistry", "History", "Geography"];

export default function SubjectSelectionScreen() {
  // don't use a custom generic here
  const params = useLocalSearchParams();
  const imageUri = typeof params.imageUri === "string" ? params.imageUri : undefined;
  const cropX = Number(params.cropX ?? 0);
  const cropY = Number(params.cropY ?? 0);
  const cropW = Number(params.cropW ?? 100);
  const cropH = Number(params.cropH ?? 100);
  const containerW = Number(params.containerW ?? SCREEN_WIDTH);
  const containerH = Number(params.containerH ?? Math.round(containerW * 1.5));

  const previewWidth = SCREEN_WIDTH - 40;
  const scale = previewWidth / Math.max(1, containerW);
  const translateX = -cropX * scale;
  const translateY = -cropY * scale;
  const newImageW = containerW * scale;
  const newImageH = containerH * scale;

  const handleSubjectPress = (subject: string) => {
    router.push({
      pathname: "/(tabs)/explore",
      params: { subject, imageUri: imageUri ?? "" } as any,
    } as any);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe}>
        <AppBar />
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.previewWrap}>
            <View style={styles.cropPreview}>
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={{ width: newImageW, height: newImageH, transform: [{ translateX }, { translateY }] }}
                  resizeMode="cover"
                />
              ) : null}
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>What is the question related to?</Text>

            {subjects.map((s) => (
              <TouchableOpacity key={s} style={styles.subjectBtn} onPress={() => handleSubjectPress(s)}>
                <Text style={styles.subjectText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  content: { paddingBottom: 40, alignItems: "center" },
  previewWrap: { width: "100%", alignItems: "center", paddingTop: 12, paddingBottom: 12, backgroundColor: "#000" },
  cropPreview: {
    width: SCREEN_WIDTH - 40,
    height: 120,
    overflow: "hidden",
    borderRadius: 12,
    borderWidth: 4,
    borderColor: "#fff",
    backgroundColor: "#111",
  },
  card: {
    width: "100%",
    marginTop: 20,
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    alignItems: "center",
  },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 18, textAlign: "center" },
  subjectBtn: {
    width: "100%",
    backgroundColor: "#f3f4f6",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  subjectText: { fontWeight: "600", color: "#111" },
});
