import React, {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

const BibliotecaContext = createContext();

export function BibliotecaProvider({ children }) {
  const [libros, setLibros] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [prestamos, setPrestamos] = useState([]);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    cargarDatos();
  }, []);

  async function cargarDatos() {
    try {
      const datos = await AsyncStorage.getItem("biblioteca");

      if (datos) {
        const informacion = JSON.parse(datos);

        setLibros(informacion.libros || []);
        setUsuarios(informacion.usuarios || []);
        setPrestamos(informacion.prestamos || []);
      }

      setCargado(true);
    } catch (error) {
      console.log("Error al cargar datos", error);
    }
  }

  useEffect(() => {
    if (cargado) {
      guardarDatos();
    }
  }, [libros, usuarios, prestamos, cargado]);

  async function guardarDatos() {
    try {
      await AsyncStorage.setItem(
        "biblioteca",
        JSON.stringify({
          libros,
          usuarios,
          prestamos,
        })
      );
    } catch (error) {
      console.log("Error al guardar datos", error);
    }
  }

  return (
    <BibliotecaContext.Provider
      value={{
        libros,
        setLibros,
        usuarios,
        setUsuarios,
        prestamos,
        setPrestamos,
        cargado,
      }}
    >
      {children}
    </BibliotecaContext.Provider>
  );
}

export function useBiblioteca() {
  return useContext(BibliotecaContext);
}