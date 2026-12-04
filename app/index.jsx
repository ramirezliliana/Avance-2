import { Link } from "expo-router";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from "react-native";

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>
        Mi Biblioteca
      </Text>

      <Text style={styles.subtitulo}>
        Sistema de gestión de una biblioteca
      </Text>

      <Link href="/libros" asChild>
        <Pressable style={styles.boton}>
          <Text style={styles.texto}>
            Catálogo de libros
          </Text>
        </Pressable>
      </Link>

      <Link href="/usuarios" asChild>
        <Pressable style={styles.boton}>
          <Text style={styles.texto}>
            Registro de usuarios
          </Text>
        </Pressable>
      </Link>

      <Link href="/prestamos" asChild>
        <Pressable style={styles.boton}>
          <Text style={styles.texto}>
            Préstamos y devoluciones
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    padding: 25,
  },

  titulo: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "center",
    color: "#254b76",
  },

  subtitulo: {
    fontSize: 16,
    textAlign: "center",
    color: "#64748b",
    marginTop: 10,
    marginBottom: 35,
  },

  boton: {
    backgroundColor: "#254b76",
    padding: 18,
    borderRadius: 8,
    marginBottom: 15,
  },

  texto: {
    color: "white",
    fontSize: 17,
    textAlign: "center",
    fontWeight: "bold",
  },

  pie: {
    color: "#64748b",
    fontSize: 12,
    textAlign: "center",
    marginTop: 30,
  },
});