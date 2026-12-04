import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

export default function Tarjeta({
  titulo,
  descripcion,
  onEditar,
  onEliminar,
  onDevolver,
}) {
  return (
    <View style={styles.tarjeta}>
      <Text style={styles.titulo}>{titulo}</Text>

      <Text style={styles.descripcion}>
        {descripcion}
      </Text>

      <View style={styles.botones}>
        {onEditar && (
          <TouchableOpacity
            style={styles.editar}
            onPress={onEditar}
          >
            <Text style={styles.texto}>Editar</Text>
          </TouchableOpacity>
        )}

        {onEliminar && (
          <TouchableOpacity
            style={styles.eliminar}
            onPress={onEliminar}
          >
            <Text style={styles.texto}>Eliminar</Text>
          </TouchableOpacity>
        )}
      </View>

      {onDevolver && (
        <TouchableOpacity
          style={styles.devolver}
          onPress={onDevolver}
        >
          <Text style={styles.texto}>
            Devolver libro
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#dddddd",
  },

  titulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#254b76",
  },

  descripcion: {
    fontSize: 14,
    color: "#555555",
    marginVertical: 8,
    lineHeight: 22,
  },

  botones: {
    flexDirection: "row",
    gap: 10,
  },

  editar: {
    backgroundColor: "#2563eb",
    padding: 10,
    borderRadius: 5,
    flex: 1,
  },

  eliminar: {
    backgroundColor: "#dc2626",
    padding: 10,
    borderRadius: 5,
    flex: 1,
  },

  devolver: {
    backgroundColor: "#16a34a",
    padding: 12,
    borderRadius: 5,
    marginTop: 10,
  },

  texto: {
    color: "white",
    textAlign: "center",
    fontWeight: "bold",
  },
});