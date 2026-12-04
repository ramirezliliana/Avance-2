import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from "react-native";

import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";

import { useBiblioteca } from "../context/BibliotecaContext";
import Tarjeta from "../components/Tarjeta";

export default function Prestamos() {
  const {
    libros,
    setLibros,
    usuarios,
    prestamos,
    setPrestamos,
    cargado,
  } = useBiblioteca();

  const [codigo, setCodigo] = useState("");
  const [libroId, setLibroId] = useState("");
  const [usuarioId, setUsuarioId] = useState("");

  const [fechaPrestamo, setFechaPrestamo] = useState("");
  const [fechaDevolucion, setFechaDevolucion] = useState("");

  const [mostrarPrestamo, setMostrarPrestamo] = useState(false);
  const [mostrarDevolucion, setMostrarDevolucion] = useState(false);

  const [editando, setEditando] = useState(null);

  const prestamoActual = prestamos.find(
    (p) => p.id === editando
  );

  const librosDisponibles = libros.filter(
    (libro) =>
      libro.disponible ||
      libro.id === prestamoActual?.libroId
  );

  function formatearFecha(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return `${anio}-${mes}-${dia}`;
  }

  function convertirFecha(fecha) {
    if (!fecha) {
      return new Date();
    }

    const [anio, mes, dia] = fecha.split("-").map(Number);

    return new Date(anio, mes - 1, dia);
  }

  function mostrarFecha(fecha) {
    if (!fecha) {
      return "Seleccionar fecha";
    }

    const [anio, mes, dia] = fecha.split("-");

    return `${dia}/${mes}/${anio}`;
  }

  function limpiar() {
    setCodigo("");
    setLibroId("");
    setUsuarioId("");
    setFechaPrestamo("");
    setFechaDevolucion("");
    setMostrarPrestamo(false);
    setMostrarDevolucion(false);
    setEditando(null);
  }

  function guardar() {
    if (
      !codigo.trim() ||
      !libroId ||
      !usuarioId ||
      !fechaPrestamo ||
      !fechaDevolucion
    ) {
      Alert.alert("Aviso", "Completá todos los campos");
      return;
    }

    if (fechaDevolucion < fechaPrestamo) {
      Alert.alert(
        "Aviso",
        "La devolución no puede ser anterior al préstamo"
      );
      return;
    }

    const existe = prestamos.some(
      (p) =>
        p.codigo.toLowerCase() ===
          codigo.trim().toLowerCase() &&
        p.id !== editando
    );

    if (existe) {
      Alert.alert("Aviso", "El código ya existe");
      return;
    }

    const libro = librosDisponibles.find(
      (l) => l.id === libroId
    );

    const usuario = usuarios.find(
      (u) => u.id === usuarioId
    );

    if (!libro || !usuario) {
      Alert.alert(
        "Aviso",
        "Seleccioná un libro disponible y un usuario"
      );
      return;
    }

    const nuevoPrestamo = {
      id: editando || Date.now().toString(),
      codigo: codigo.trim(),
      libroId: libro.id,
      usuarioId: usuario.id,
      nombreLibro: libro.titulo,
      nombreUsuario: usuario.nombre,
      fechaPrestamo,
      fechaDevolucion,
      estado: "Pendiente",
    };

    if (editando !== null) {
      setPrestamos(
        prestamos.map((p) =>
          p.id === editando ? nuevoPrestamo : p
        )
      );

      setLibros(
        libros.map((l) => {
          if (l.id === libroId) {
            return { ...l, disponible: false };
          }

          if (l.id === prestamoActual.libroId) {
            return { ...l, disponible: true };
          }

          return l;
        })
      );

      Alert.alert("Correcto", "Préstamo actualizado");
    } else {
      setPrestamos([...prestamos, nuevoPrestamo]);

      setLibros(
        libros.map((l) =>
          l.id === libroId
            ? { ...l, disponible: false }
            : l
        )
      );

      Alert.alert("Correcto", "Préstamo registrado");
    }

    limpiar();
  }

  function editar(prestamo) {
    setCodigo(prestamo.codigo);
    setLibroId(prestamo.libroId);
    setUsuarioId(prestamo.usuarioId);
    setFechaPrestamo(prestamo.fechaPrestamo);
    setFechaDevolucion(prestamo.fechaDevolucion);
    setEditando(prestamo.id);
  }

  function devolver(prestamo) {
    Alert.alert(
      "Devolver libro",
      "¿Confirmás la devolución del libro?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Devolver",
          onPress: () => {
            setPrestamos((actuales) =>
              actuales.map((p) =>
                p.id === prestamo.id
                  ? { ...p, estado: "Devuelto" }
                  : p
              )
            );

            setLibros((actuales) =>
              actuales.map((l) =>
                l.id === prestamo.libroId
                  ? { ...l, disponible: true }
                  : l
              )
            );

            if (editando === prestamo.id) {
              limpiar();
            }

            Alert.alert(
              "Correcto",
              "Libro devuelto correctamente"
            );
          },
        },
      ]
    );
  }

  function eliminar(prestamo) {
    if (prestamo.estado === "Pendiente") {
      Alert.alert(
        "Aviso",
        "Primero debés devolver el libro"
      );
      return;
    }

    Alert.alert(
      "Eliminar préstamo",
      "¿Deseás eliminar este registro?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          onPress: () => {
            setPrestamos((actuales) =>
              actuales.filter(
                (p) => p.id !== prestamo.id
              )
            );
          },
        },
      ]
    );
  }

  if (!cargado) {
    return (
      <View style={styles.container}>
        <Text>Cargando préstamos...</Text>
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
          ? "Editar préstamo"
          : "Registrar préstamo"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Código del préstamo"
        value={codigo}
        onChangeText={setCodigo}
      />

      <Text style={styles.etiqueta}>
        Seleccionar libro
      </Text>

      <View style={styles.selector}>
        <Picker
          selectedValue={libroId}
          onValueChange={setLibroId}
          mode="dropdown"
          style={styles.picker}
          dropdownIconColor="#254b76"
        >
          <Picker.Item
            label="Seleccione un libro"
            value=""
          />

          {librosDisponibles.map((libro) => (
            <Picker.Item
              key={libro.id}
              label={`${libro.codigo} - ${libro.titulo}`}
              value={libro.id}
            />
          ))}
        </Picker>
      </View>

      {librosDisponibles.length === 0 && (
        <Text style={styles.vacio}>
          No hay libros disponibles
        </Text>
      )}

      <Text style={styles.etiqueta}>
        Seleccionar usuario
      </Text>

      <View style={styles.selector}>
        <Picker
          selectedValue={usuarioId}
          onValueChange={setUsuarioId}
          mode="dropdown"
          style={styles.picker}
          dropdownIconColor="#254b76"
        >
          <Picker.Item
            label="Seleccione un usuario"
            value=""
          />

          {usuarios.map((usuario) => (
            <Picker.Item
              key={usuario.id}
              label={`${usuario.codigo} - ${usuario.nombre}`}
              value={usuario.id}
            />
          ))}
        </Picker>
      </View>

      {usuarios.length === 0 && (
        <Text style={styles.vacio}>
          No hay usuarios registrados
        </Text>
      )}

      <Text style={styles.etiqueta}>
        Fecha del préstamo
      </Text>

      <TouchableOpacity
        style={styles.fecha}
        onPress={() => setMostrarPrestamo(true)}
      >
        <Text style={styles.textoFecha}>
          {mostrarFecha(fechaPrestamo)}
        </Text>

        <Text style={styles.icono}>📅</Text>
      </TouchableOpacity>

      {mostrarPrestamo && (
        <View>
          <DateTimePicker
            value={convertirFecha(fechaPrestamo)}
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "calendar"}
            onChange={(event, fecha) => {
              if (Platform.OS !== "ios") {
                setMostrarPrestamo(false);
              }

              if (event.type === "set" && fecha) {
                setFechaPrestamo(formatearFecha(fecha));
              }
            }}
          />

          {Platform.OS === "ios" && (
            <TouchableOpacity
              style={styles.boton}
              onPress={() => setMostrarPrestamo(false)}
            >
              <Text style={styles.textoBoton}>
                Aceptar
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <Text style={styles.etiqueta}>
        Fecha de devolución
      </Text>

      <TouchableOpacity
        style={styles.fecha}
        onPress={() => setMostrarDevolucion(true)}
      >
        <Text style={styles.textoFecha}>
          {mostrarFecha(fechaDevolucion)}
        </Text>

        <Text style={styles.icono}>📅</Text>
      </TouchableOpacity>

      {mostrarDevolucion && (
        <View>
          <DateTimePicker
            value={convertirFecha(
              fechaDevolucion || fechaPrestamo
            )}
            mode="date"
            display={Platform.OS === "ios" ? "inline" : "calendar"}
            minimumDate={
              fechaPrestamo
                ? convertirFecha(fechaPrestamo)
                : undefined
            }
            onChange={(event, fecha) => {
              if (Platform.OS !== "ios") {
                setMostrarDevolucion(false);
              }

              if (event.type === "set" && fecha) {
                setFechaDevolucion(formatearFecha(fecha));
              }
            }}
          />

          {Platform.OS === "ios" && (
            <TouchableOpacity
              style={styles.boton}
              onPress={() => setMostrarDevolucion(false)}
            >
              <Text style={styles.textoBoton}>
                Aceptar
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <TouchableOpacity
        style={styles.boton}
        onPress={guardar}
      >
        <Text style={styles.textoBoton}>
          {editando !== null
            ? "Guardar cambios"
            : "Registrar préstamo"}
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
        Préstamos registrados ({prestamos.length})
      </Text>

      {prestamos.length === 0 && (
        <Text style={styles.vacio}>
          No hay préstamos registrados
        </Text>
      )}

      {prestamos.map((prestamo) => (
        <Tarjeta
          key={prestamo.id}
          titulo={`Préstamo ${prestamo.codigo}`}
          descripcion={
            `Libro: ${
              libros.find(
                (l) => l.id === prestamo.libroId
              )?.titulo || prestamo.nombreLibro
            }\n` +
            `Usuario: ${
              usuarios.find(
                (u) => u.id === prestamo.usuarioId
              )?.nombre || prestamo.nombreUsuario
            }\n` +
            `Fecha: ${mostrarFecha(prestamo.fechaPrestamo)}\n` +
            `Devolución: ${mostrarFecha(prestamo.fechaDevolucion)}\n` +
            `Estado: ${prestamo.estado}`
          }
          onEditar={
            prestamo.estado === "Pendiente"
              ? () => editar(prestamo)
              : undefined
          }
          onEliminar={
            prestamo.estado === "Devuelto"
              ? () => eliminar(prestamo)
              : undefined
          }
          onDevolver={
            prestamo.estado === "Pendiente"
              ? () => devolver(prestamo)
              : undefined
          }
        />
      ))}

      <View style={{ height: 30 }} />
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

  etiqueta: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#254b76",
    marginTop: 12,
    marginBottom: 10,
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

  selector: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 8,
    marginBottom: 10,
    overflow: "hidden",
  },

  picker: {
    color: "#333333",
    width: "100%",
  },

  fecha: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#cccccc",
    borderRadius: 8,
    padding: 15,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  textoFecha: {
    color: "#333333",
    fontSize: 16,
  },

  icono: {
    fontSize: 20,
  },

  boton: {
    backgroundColor: "#254b76",
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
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
    color: "#64748b",
    textAlign: "center",
    marginVertical: 10,
  },
});