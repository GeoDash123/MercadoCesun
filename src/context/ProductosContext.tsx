
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { PRODUCTOS, type Producto } from "../data/productos";

const STORAGE_KEY = "@MercadoCesun:productos";

type NuevoProducto = Omit<Producto, "id">;

type ProductosContextType = {
  productos: Producto[];
  agregarProducto: (producto: NuevoProducto) => Promise<void>;
  cargando: boolean;
};

const ProductosContext = createContext<
  ProductosContextType | undefined
>(undefined);

export function ProductosProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [publicados, setPublicados] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(false);

  // Recuperar las publicaciones guardadas
  useEffect(() => {
    async function cargarProductos() {
      try {
        const guardados = await AsyncStorage.getItem(STORAGE_KEY);

        if (guardados) {
          const datos = JSON.parse(guardados);

          if (!Array.isArray(datos)) {
            throw new Error("Formato de productos incorrecto");
          }

          setPublicados(datos);
        }
      } catch (error) {
        setErrorCarga(true);
        console.error("Error al cargar productos:", error);
      } finally {
        setCargando(false);
      }
    }

    cargarProductos();
  }, []);

  // Agregar y guardar un producto
  async function agregarProducto(datos: NuevoProducto) {
    if (cargando || errorCarga) {
      throw new Error("El catálogo local no está disponible");
    }

    const id = Math.max(
      Date.now(),
      ...[...publicados, ...PRODUCTOS].map(
        (producto) => producto.id + 1
      )
    );

    const nuevoProducto: Producto = {
      ...datos,
      id,
    };

    const actualizados = [
      nuevoProducto,
      ...publicados,
    ];

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(actualizados)
    );

    setPublicados(actualizados);
  }

  // Combinar publicaciones nuevas con productos de prueba
  const productos = [...publicados, ...PRODUCTOS];

  return (
    <ProductosContext.Provider
      value={{
        productos,
        agregarProducto,
        cargando,
      }}
    >
      {children}
    </ProductosContext.Provider>
  );
}

export function useProductos() {
  const context = useContext(ProductosContext);

  if (!context) {
    throw new Error(
      "useProductos debe utilizarse dentro de ProductosProvider"
    );
  }

  return context;
}
