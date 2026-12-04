import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from "react-native";

import { useBiblioteca } from "../context/BibliotecaContext";
import Tarjeta from "../components/Tarjeta";

export default function Libros() {
  const { libros, setLibros, prestamos, cargado } = useBiblioteca();

  const [codigo, setCodigo] = useState("");
  const [titulo, setTitulo] = useState("");
  const [autor, setAutor] = useState("");
  const [categoria, setCategoria] = useState("");
  const [editando, setEditando] = useState(null);

  function limpiar() {
    setCodigo("");
    setTitulo("");
    setAutor("");
    setCategoria("");
    setEditando(null);
  }

  function guardar() {
    if (
      !codigo.trim() ||
      !titulo.trim() ||
      !autor.trim() ||
      !categoria.trim()
    ) {
      Alert.alert("Aviso", "Completá todos los campos");
      return;
    }

    const existe = libros.some(
      (libro) =>
        libro.codigo.toLowerCase() ===
          codigo.trim().toLowerCase() &&
        libro.id !== editando
    );

    if (existe) {
      Alert.alert("Aviso", "El código ya existe");
      return;
    }

    if (editando !== null) {
      setLibros(
        libros.map((libro) =>
          libro.id === editando
            ? {
                ...libro,
                codigo: codigo.trim(),
                titulo: titulo.trim(),
                autor: autor.trim(),
                categoria: categoria.trim(),
              }
            : libro
        )
      );

      Alert.alert("Correcto", "Libro actualizado");
    } else {
      const nuevoLibro = {
        id: Date.now().toString(),
        codigo: codigo.trim(),
        titulo: titulo.trim(),
        autor: autor.trim(),
        categoria: categoria.trim(),
        disponible: true,
      };

      setLibros([...libros, nuevoLibro]);

      Alert.alert("Correcto", "Libro registrado");
    }

    limpiar();
  }

  function editar(libro) {
    setCodigo(libro.codigo);
    setTitulo(libro.titulo);
    setAutor(libro.autor);
    setCategoria(libro.categoria);
    setEditando(libro.id);
  }

  function eliminar(id) {
    const prestado = prestamos.some(
      (prestamo) =>
        prestamo.libroId === id &&
        prestamo.estado === "Pendiente"
    );

    if (prestado) {
      Alert.alert(
        "Aviso",
        "No podés eliminar un libro prestado"
      );
      return;
    }

    Alert.alert(
      "Eliminar libro",
      "¿Deseás eliminar este libro?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          onPress: () => {
            setLibros((actuales) =>
              actuales.filter((libro) => libro.id !== id)
            );

            if (editando === id) {
              limpiar();
            }
          },
        },
      ]
    );
  }

  if (!cargado) {
    return (
      <View style={styles.container}>
        <Text>Cargando libros...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.titulo}>
        {editando !== null
          ? "Editar libro"
          : "Registrar libro"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Código del libro"
        value={codigo}
        onChangeText={setCodigo}
      />

      <TextInput
        style={styles.input}
        placeholder="Título del libro"
        value={titulo}
        onChangeText={setTitulo}
      />

      <TextInput
        style={styles.input}
        placeholder="Autor"
        value={autor}
        onChangeText={setAutor}
      />

      <TextInput
        style={styles.input}
        placeholder="Categoría"
        value={categoria}
        onChangeText={setCategoria}
      />

      <TouchableOpacity
        style={styles.boton}
        onPress={guardar}
      >
        <Text style={styles.textoBoton}>
          {editando !== null
            ? "Guardar cambios"
            : "Registrar libro"}
        </Text>
      </TouchableOpacity>

      {editando !== null && (
        <TouchableOpacity
          style={styles.cancelar}
          onPress={limpiar}
        >
          <Text style={styles.textoBoton}>
            Cancelar
          </Text>
        </TouchableOpacity>
      )}

      <Text style={styles.subtitulo}>
        Libros registrados ({libros.length})
      </Text>

      {libros.length === 0 && (
        <Text style={styles.vacio}>
          No hay libros registrados
        </Text>
      )}

      {libros.map((libro) => (
        <Tarjeta
          key={libro.id}
          titulo={libro.titulo}
          descripcion={
            `Código: ${libro.codigo}\n` +
            `Autor: ${libro.autor}\n` +
            `Categoría: ${libro.categoria}\n` +
            `Estado: ${
              libro.disponible
                ? "Disponible"
                : "Prestado"
            }`
          }
          onEditar={() => editar(libro)}
          onEliminar={() => eliminar(libro.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    padding: 20,
  },

  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#254b76",
    marginBottom: 20,
  },

  input: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },

  boton: {
    backgroundColor: "#254b76",
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },

  cancelar: {
    backgroundColor: "#64748b",
    padding: 12,
    borderRadius: 8,
  },

  textoBoton: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },

  subtitulo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#254b76",
    marginTop: 20,
    marginBottom: 15,
  },

  vacio: {
    textAlign: "center",
    color: "#64748b",
    marginTop: 10,
  },
});