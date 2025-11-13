// components/AppBar.tsx
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface AppBarProps {
  title?: string;
  showBack?: boolean;
  rightComponent?: React.ReactNode;
}

export default function AppBar({ title, showBack = true, rightComponent }: AppBarProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        {showBack && (
          <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
            <Ionicons name="chevron-back" size={26} color="#fff" />
          </TouchableOpacity>
        )}
        {title ? <Text style={styles.title}>{title}</Text> : null}
      </View>

      <View style={styles.rightSection}>
        {rightComponent ? (
          rightComponent
        ) : (
          <>
            <TouchableOpacity style={styles.iconButton}>
              <Text style={styles.proText}>Get Pro</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.iconButton}>
              <Ionicons name="help-circle-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 60,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#000",
    borderBottomWidth: 1,
    borderBottomColor: "#111",
  },
  leftSection: { flexDirection: "row", alignItems: "center" },
  rightSection: { flexDirection: "row", alignItems: "center", gap: 8 },
  iconButton: { padding: 6 },
  title: { color: "#fff", fontSize: 18, fontWeight: "600" },
  proText: { color: "#00C853", fontWeight: "700", fontSize: 16 },
});
