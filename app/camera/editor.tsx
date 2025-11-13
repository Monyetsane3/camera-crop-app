

// app/camera/editor.tsx
import { router, Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Alert,
    Dimensions,
    Image,
    LayoutChangeEvent,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import AppBar from "../../components/AppBar";

import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HANDLE_SIZE = 22;
const HANDLE_TOUCH_SIZE = 44;
const MIN_SIZE = 80;

export default function PhotoEditorScreen() {
  const params = useLocalSearchParams();
  const imageUri = typeof params.imageUri === "string" ? params.imageUri : undefined;

  const [imgLayout, setImgLayout] = useState({ width: 0, height: 0 });
  const [autoBox, setAutoBox] = useState(true);

  const cropX = useSharedValue(40);
  const cropY = useSharedValue(80);
  const cropW = useSharedValue(SCREEN_WIDTH - 80);
  const cropH = useSharedValue(Math.round((SCREEN_WIDTH - 80) * 0.55));

  const animatedBoxStyle = useAnimatedStyle(() => ({
    left: cropX.value,
    top: cropY.value,
    width: cropW.value,
    height: cropH.value,
    borderColor: autoBox ? "#00C853" : "#fff",
  }));

  useEffect(() => {
    if (imgLayout.width > 0 && autoBox) {
      const w = Math.round(imgLayout.width * 0.8);
      const h = Math.round(w * 0.55);
      cropW.value = w;
      cropH.value = h;
      cropX.value = Math.round((imgLayout.width - w) / 2);
      cropY.value = Math.round((imgLayout.height - h) / 2);
    }
  }, [imgLayout.width, imgLayout.height, autoBox]);

  // Move whole box gesture
  const boxGesture = Gesture.Pan()
    .enabled(!autoBox)
    .onUpdate((e) => {
      const maxX = imgLayout.width - cropW.value;
      const maxY = imgLayout.height - cropH.value;
      cropX.value = Math.min(Math.max(0, cropX.value + e.translationX), maxX);
      cropY.value = Math.min(Math.max(0, cropY.value + e.translationY), maxY);
    });

  // Resize corner gesture factory
  const makeHandleGesture = (corner: "tl" | "tr" | "bl" | "br") =>
    Gesture.Pan()
      .enabled(!autoBox)
      .onUpdate((e) => {
        let nx = cropX.value;
        let ny = cropY.value;
        let nw = cropW.value;
        let nh = cropH.value;

        if (corner === "br") {
          nw = Math.max(MIN_SIZE, Math.min(nw + e.translationX, imgLayout.width - nx));
          nh = Math.max(MIN_SIZE, Math.min(nh + e.translationY, imgLayout.height - ny));
        } else if (corner === "tr") {
          nw = Math.max(MIN_SIZE, Math.min(nw + e.translationX, imgLayout.width - nx));
          nh = Math.max(MIN_SIZE, Math.min(nh - e.translationY, ny + nh));
          ny = Math.min(Math.max(0, ny + e.translationY), ny + nh - MIN_SIZE);
        } else if (corner === "bl") {
          nw = Math.max(MIN_SIZE, Math.min(nw - e.translationX, nx + nw));
          nh = Math.max(MIN_SIZE, Math.min(nh + e.translationY, imgLayout.height - ny));
          nx = Math.min(Math.max(0, nx + e.translationX), nx + nw - MIN_SIZE);
        } else if (corner === "tl") {
          nw = Math.max(MIN_SIZE, Math.min(nw - e.translationX, nx + nw));
          nh = Math.max(MIN_SIZE, Math.min(nh - e.translationY, ny + nh));
          nx = Math.min(Math.max(0, nx + e.translationX), nx + nw - MIN_SIZE);
          ny = Math.min(Math.max(0, ny + e.translationY), ny + nh - MIN_SIZE);
        }

        if (nx + nw > imgLayout.width) nw = imgLayout.width - nx;
        if (ny + nh > imgLayout.height) nh = imgLayout.height - ny;

        cropX.value = nx;
        cropY.value = ny;
        cropW.value = nw;
        cropH.value = nh;
      });

  const tlGesture = makeHandleGesture("tl");
  const trGesture = makeHandleGesture("tr");
  const blGesture = makeHandleGesture("bl");
  const brGesture = makeHandleGesture("br");

  const onImageLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setImgLayout({ width, height });
  };

  const onConfirm = () => {
    if (!imageUri) return;
    if (cropW.value < MIN_SIZE || cropH.value < MIN_SIZE) {
      Alert.alert("Crop too small", `Please select at least ${MIN_SIZE} x ${MIN_SIZE}`);
      return;
    }
    router.push({
      pathname: "/camera/preview",
      params: {
        imageUri,
        cropX: Math.round(cropX.value),
        cropY: Math.round(cropY.value),
        cropW: Math.round(cropW.value),
        cropH: Math.round(cropH.value),
        containerW: Math.round(imgLayout.width),
        containerH: Math.round(imgLayout.height),
      } as any,
    } as any);
  };

  const onRetake = () => router.back();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <AppBar />

        <View style={styles.imageArea} onLayout={onImageLayout}>
          {imageUri ? (
            <>
              <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />

              {imgLayout.width > 0 && (
                <View
                  pointerEvents="none"
                  style={[styles.overlayContainer, { width: imgLayout.width, height: imgLayout.height }]}
                >
                  <View style={[styles.overlayTop, { height: Math.max(0, cropY.value) }]} />
                  <View style={styles.overlayMiddleRow}>
                    <View style={{ width: Math.max(0, cropX.value), backgroundColor: "rgba(0,0,0,0.6)" }} />
                    <View style={{ width: cropW.value }} />
                    <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)" }} />
                  </View>
                  <View style={[styles.overlayBottom, { height: Math.max(0, imgLayout.height - (cropY.value + cropH.value)) }]} />
                </View>
              )}

              {imgLayout.width > 0 && (
                <GestureDetector gesture={boxGesture}>
                  <Animated.View style={[styles.cropBox, animatedBoxStyle]}>
                    {!autoBox && <Text style={styles.boxLabel}>Drag or resize</Text>}

                    <GestureDetector gesture={tlGesture}>
                      <Animated.View style={[styles.handleTouchArea, { left: -HANDLE_TOUCH_SIZE / 2, top: -HANDLE_TOUCH_SIZE / 2, zIndex: 30 }]}>
                        <View style={[styles.handleVisible, { left: 0, top: 0 }]} />
                      </Animated.View>
                    </GestureDetector>

                    <GestureDetector gesture={trGesture}>
                      <Animated.View style={[styles.handleTouchArea, { right: -HANDLE_TOUCH_SIZE / 2, top: -HANDLE_TOUCH_SIZE / 2, zIndex: 30 }]}>
                        <View style={[styles.handleVisible, { right: 0, top: 0 }]} />
                      </Animated.View>
                    </GestureDetector>

                    <GestureDetector gesture={blGesture}>
                      <Animated.View style={[styles.handleTouchArea, { left: -HANDLE_TOUCH_SIZE / 2, bottom: -HANDLE_TOUCH_SIZE / 2, zIndex: 30 }]}>
                        <View style={[styles.handleVisible, { left: 0, bottom: 0 }]} />
                      </Animated.View>
                    </GestureDetector>

                    <GestureDetector gesture={brGesture}>
                      <Animated.View style={[styles.handleTouchArea, { right: -HANDLE_TOUCH_SIZE / 2, bottom: -HANDLE_TOUCH_SIZE / 2, zIndex: 30 }]}>
                        <View style={[styles.handleVisible, { right: 0, bottom: 0 }]} />
                      </Animated.View>
                    </GestureDetector>
                  </Animated.View>
                </GestureDetector>
              )}
            </>
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={{ color: "#fff" }}>No image</Text>
            </View>
          )}
        </View>

        <View style={styles.toggleContainer}>
          <Text style={styles.toggleText}>Auto Box</Text>
          <Switch
            value={autoBox}
            onValueChange={setAutoBox}
            trackColor={{ true: "#00C853", false: "#777" }}
            thumbColor="#fff"
          />
        </View>

        <View style={styles.controls}>
          <TouchableOpacity style={[styles.actionBtn, styles.retake]} onPress={onRetake}>
            <Text style={styles.actionText}>Retake</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.confirm]} onPress={onConfirm}>
            <Text style={[styles.actionText, { color: "#000" }]}>Confirm</Text>
          </TouchableOpacity>
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  imageArea: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#111" },
  image: { width: "100%", height: "100%" },
  imagePlaceholder: { flex: 1, justifyContent: "center", alignItems: "center" },

  cropBox: {
    position: "absolute",
    borderWidth: 3,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  boxLabel: { color: "#fff", fontWeight: "600", fontSize: 13 },

  handleVisible: {
    position: "absolute",
    width: HANDLE_SIZE,
    height: HANDLE_SIZE,
    borderRadius: HANDLE_SIZE / 2,
    backgroundColor: "#fff",
    zIndex: 20,
  },

  handleTouchArea: {
    position: "absolute",
    width: HANDLE_TOUCH_SIZE,
    height: HANDLE_TOUCH_SIZE,
    backgroundColor: "transparent",
    zIndex: 30,
    justifyContent: "center",
    alignItems: "center",
  },

  overlayContainer: { position: "absolute", left: 0, top: 0, zIndex: 5 },
  overlayTop: { backgroundColor: "rgba(0,0,0,0.6)", width: "100%" },
  overlayMiddleRow: { flexDirection: "row" },
  overlayBottom: { backgroundColor: "rgba(0,0,0,0.6)", width: "100%" },

  toggleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 10,
    backgroundColor: "#000",
  },

  toggleText: { color: "#fff", fontSize: 15 },

  controls: {
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#000",
    borderTopWidth: 1,
    borderTopColor: "#111",
  },

  actionBtn: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    minWidth: 140,
    alignItems: "center",
  },

  retake: { backgroundColor: "#333" },
  confirm: { backgroundColor: "#fff" },

  actionText: { color: "#fff", fontWeight: "700" },
});
