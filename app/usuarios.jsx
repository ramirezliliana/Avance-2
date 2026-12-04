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

export default function Usuarios() {
  const { usuarios, setUsuarios, prestamos, cargado } =
    useBiblioteca();

  const [codigo, setCodigo] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [editando, setEditando] = useState(null);

  function limpiar() {
    setCodigo("");
    setNombre("");
    setTelefono("");
    setCorreo("");
    setEditando(null);
  }

  function guardar() {
    if (
      !codigo.trim() ||
      !nombre.trim() ||
      !telefono.trim() ||
      !correo.trim()
    ) {
      Alert.alert("Aviso", "Completá todos los campos");
      return;
    }

    if (!/^\d{8}$/.test(telefono.trim())) {
      Alert.alert(
        "Aviso",
        "El teléfono debe tener 8 dígitos"
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      Alert.alert("Aviso", "Ingresá un correo válido");
      return;
    }

    const existe = usuarios.some(
      (usuario) =>
        usuario.codigo.toLowerCase() ===
          codigo.trim().toLowerCase() &&
        usuario.id !== editando
    );

    if (existe) {
      Alert.alert("Aviso", "El código ya existe");
      return;
    }

    if (editando !== null) {
      setUsuarios(
        usuarios.map((usuario) =>
          usuario.id === editando
            ? {
                ...usuario,
                codigo: codigo.trim(),
                nombre: nombre.trim(),
                telefono: telefono.trim(),
                correo: correo.trim(),
              }
            : usuario
        )
      );

      Alert.alert("Correcto", "Usuario actualizado");
    } else {
      const nuevoUsuario = {
        id: Date.now().toString(),
        codigo: codigo.trim(),
        nombre: nombre.trim(),
        telefono: telefono.trim(),
        correo: correo.trim(),
      };

      setUsuarios([...usuarios, nuevoUsuario]);

      Alert.alert("Correcto", "Usuario registrado");
    }

    limpiar();
  }

  function editar(usuario) {
    setCodigo(usuario.codigo);
    setNombre(usuario.nombre);
    setTelefono(usuario.telefono);
    setCorreo(usuario.correo);
    setEditando(usuario.id);
  }

  function eliminar(id) {
    const tienePrestamo = prestamos.some(
      (prestamo) =>
        prestamo.usuarioId === id &&
        prestamo.estado === "Pendiente"
    );

    if (tienePrestamo) {
      Alert.alert(
        "Aviso",
        "El usuario tiene préstamos pendientes"
      );
      return;
    }

    Alert.alert(
      "Eliminar usuario",
      "¿Deseás eliminar este usuario?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          onPress: () => {
            setUsuarios((actuales) =>
              actuales.filter(
                (usuario) => usuario.id !== id
              )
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
        <Text>Cargando usuarios...</Text>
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
          ? "Editar usuario"
          : "Registrar usuario"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Código del usuario"
        value={codigo}
        onChangeText={setCodigo}
      />

      <TextInput
        style={styles.input}
        placeholder="Nombre completo"
        value={nombre}
        onChangeText={setNombre}
      />

      <TextInput
        style={styles.input}
        placeholder="Número de teléfono"
        value={telefono}
        onChangeText={setTelefono}
        keyboardType="phone-pad"
        maxLength={8}
      />

      <TextInput
        style={styles.input}
        placeholder="Correo electrónico"
        value={correo}
        onChangeText={setCorreo}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TouchableOpacity
        style={styles.boton}
        onPress={guardar}
      >
        <Text style={styles.textoBoton}>
          {editando !== null
            ? "Guardar cambios"
            : "Registrar usuario"}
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
        Usuarios registrados ({usuarios.length})
      </Text>

      {usuarios.length === 0 && (
        <Text style={styles.vacio}>
          No hay usuarios registrados
        </Text>
      )}

      {usuarios.map((usuario) => (
        <Tarjeta
          key={usuario.id}
          titulo={usuario.nombre}
          descripcion={
            `Código: ${usuario.codigo}\n` +
            `Teléfono: ${usuario.telefono}\n` +
            `Correo: ${usuario.correo}`
          }
          onEditar={() => editar(usuario)}
          onEliminar={() => eliminar(usuario.id)}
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