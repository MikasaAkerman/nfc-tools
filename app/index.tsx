import { Text, View, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useThemeColors } from "@/src/utils/theme";
import { spacing, typography, borderRadius } from "@/src/constants/theme";

export default function Index() {
  const router = useRouter();
  const colors = useThemeColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>NFC Data Marker</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          NFC 本地数据记录工具
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/write")}
          >
            <Text style={styles.buttonText}>写入 NFC 标签</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.secondary }]}
            onPress={() => router.push({ pathname: "/read", params: { autoRead: "true" } })}
          >
            <Text style={styles.buttonText}>读取 NFC 标签</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, { borderColor: colors.border }]}
            onPress={() => router.push("/templates")}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.text }]}>模板管理</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, { borderColor: colors.border }]}
            onPress={() => router.push("/notifications")}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.text }]}>通知规则</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton, { borderColor: colors.border }]}
            onPress={() => router.push("/tags")}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.text }]}>标签管理</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: spacing.xl,
  },
  content: {
    alignItems: "center",
    width: "100%",
    maxWidth: 400,
  },
  title: {
    fontSize: typography.fontSize.xxxl,
    fontWeight: typography.fontWeight.bold,
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  subtitle: {
    fontSize: typography.fontSize.md,
    marginBottom: spacing.xl,
    textAlign: "center",
  },
  buttonContainer: {
    width: "100%",
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  button: {
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
  secondaryButton: {
    borderWidth: 1,
    backgroundColor: "transparent",
  },
  secondaryButtonText: {
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.semibold,
  },
});
