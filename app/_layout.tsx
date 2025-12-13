import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "react-native";
import { useEffect } from "react";
import { AppState } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { initNotificationService } from "@/src/services/notificationService";
import { checkAndTriggerReminders } from "@/src/services/reminderCheckService";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    // 初始化通知服务
    initNotificationService().catch((error) => {
      console.error('初始化通知服务失败:', error);
    });

    // 应用启动时检查提醒任务
    checkAndTriggerReminders().catch((error) => {
      console.error('检查提醒任务失败:', error);
    });

    // 监听应用状态变化，当应用进入前台时检查提醒任务
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        checkAndTriggerReminders().catch((error) => {
          console.error('检查提醒任务失败:', error);
        });
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </SafeAreaProvider>
  );
}
