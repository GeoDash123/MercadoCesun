
import { Stack } from "expo-router";
import { FavoritosProvider } from "../context/FavoritosContext";
import { ProductosProvider } from "../context/ProductosContext";

export default function RootLayout() {
  return (
    <ProductosProvider>
      <FavoritosProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="producto/[id]" />
        </Stack>
      </FavoritosProvider>
    </ProductosProvider>
  );
}
