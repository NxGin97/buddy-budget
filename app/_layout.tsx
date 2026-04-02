import { AuthProvider, useAuth } from "@/src/context/AuthContext";
import { BudgetProvider } from "@/src/context/BudgetContext";
import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";

function RootNavigator() {
  const { currentUser, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!currentUser}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>


      <Stack.Protected guard={!!currentUser}>
        <BudgetProvider>
          <Stack.Screen name="(app)" />
        </BudgetProvider>
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
        <RootNavigator />
    </AuthProvider>
  );
}
