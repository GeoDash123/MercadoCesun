
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { PRODUCTOS, type Producto } from "../data/productos";

const STORAGE_KEY = "@MercadoCesun:productos";

type NuevoProducto = Omit<Producto, "id">;

type ProductosContextType = {
  productos: Producto[];
  publicados: Producto[];
  agregarProducto: (producto: NuevoProducto) => Promise<void>;
  editarProducto: (
    id: number,
    datos: NuevoProducto
  ) => Promise<void>;
  eliminarProducto: (id: number) => Promise<void>;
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

  const publicadosRef = useRef<Producto[]>([]);
  const guardando = useRef(false);

  // Recuperar publicaciones guardadas
  useEffect(() => {
    async function cargarProductos() {
      try {
        const guardados = await AsyncStorage.getItem(STORAGE_KEY);

        if (guardados) {
          const datos = JSON.parse(guardados);

          if (!Array.isArray(datos)) {
            throw new Error("Formato de productos incorrecto");
          }

          publicadosRef.current = datos;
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

  // Guardar cualquier modificación del catálogo local
  async function actualizarPublicados(
    transformar: (actuales: Producto[]) => Producto[]
  ) {
    if (cargando || errorCarga) {
      throw new Error("El catálogo local no está disponible");
    }

    if (guardando.current) {
      throw new Error("Existe una operación en proceso");
    }

    guardando.current = true;

    try {
      const actualizados = transformar(publicadosRef.current);

      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(actualizados)
      );

      publicadosRef.current = actualizados;
      setPublicados(actualizados);
    } finally {
      guardando.current = false;
    }
  }

  // Agregar producto
  async function agregarProducto(datos: NuevoProducto) {
    await actualizarPublicados((actuales) => {
      const id = Math.max(
        Date.now(),
        ...[...actuales, ...PRODUCTOS].map(
          (producto) => producto.id + 1
        )
      );

      const nuevo: Producto = {
        ...datos,
        id,
      };

      return [nuevo, ...actuales];
    });
  }

  // Editar producto
  async function editarProducto(
    id: number,
    datos: NuevoProducto
  ) {
    await actualizarPublicados((actuales) => {
      if (!actuales.some((producto) => producto.id === id)) {
        throw new Error("La publicación no existe");
      }

      return actuales.map((producto) =>
        producto.id === id
          ? {
              ...producto,
              ...datos,
              id,
              vendedor: producto.vendedor,
            }
          : producto
      );
    });
  }

  // Eliminar producto
  async function eliminarProducto(id: number) {
    await actualizarPublicados((actuales) => {
      if (!actuales.some((producto) => producto.id === id)) {
        throw new Error("La publicación no existe");
      }

      return actuales.filter(
        (producto) => producto.id !== id
      );
    });
  }

  const productos = [...publicados, ...PRODUCTOS];

  return (
    <ProductosContext.Provider
      value={{
        productos,
        publicados,
        agregarProducto,
        editarProducto,
        eliminarProducto,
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
