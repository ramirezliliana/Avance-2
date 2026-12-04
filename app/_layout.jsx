import { Stack } from "expo-router";
import { BibliotecaProvider } from "../context/BibliotecaContext";

export default function Layout() {
  return (
    <BibliotecaProvider>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#254b76",
          },
          headerTintColor: "white",
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: "Mi Biblioteca" }}
        />

        <Stack.Screen
          name="libros"
          options={{ title: "Catálogo de libros" }}
        />

        <Stack.Screen
          name="usuarios"
          options={{ title: "Registro de usuarios" }}
        />

        <Stack.Screen
          name="prestamos"
          options={{ title: "Préstamos y devoluciones" }}
        />
      </Stack>
    </BibliotecaProvider>
  );
}