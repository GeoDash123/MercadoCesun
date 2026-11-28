import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

const STORAGE_KEY = "@MercadoCesun:favoritos";

type FavoritosContextType = {
  favoritos: number[];
  cambiarFavorito: (id: number) => void;
  esFavorito: (id: number) => boolean;
  cargando: boolean;
};

const FavoritosContext = createContext<FavoritosContextType | undefined>(
  undefined,
);

export function FavoritosProvider({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = useState<number[]>([]);
  const [cargando, setCargando] = useState(true);

  // Recuperar favoritos al abrir la aplicación
  useEffect(() => {
    let activo = true;

    async function cargarFavoritos() {
      try {
        const guardados = await AsyncStorage.getItem(STORAGE_KEY);

        if (guardados && activo) {
          const datos = JSON.parse(guardados);

          if (Array.isArray(datos)) {
            setFavoritos(
              datos.filter(
                (id): id is number =>
                  typeof id === "number" && Number.isInteger(id),
              ),
            );
          }
        }
      } catch (error) {
        console.error("Error al cargar favoritos:", error);
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarFavoritos();

    return () => {
      activo = false;
    };
  }, []);

  // Guardar cada modificación
  useEffect(() => {
    if (cargando) return;

    async function guardarFavoritos() {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(favoritos));
      } catch (error) {
        console.error("Error al guardar favoritos:", error);
      }
    }

    guardarFavoritos();
  }, [favoritos, cargando]);

  // Agregar o quitar un favorito
  function cambiarFavorito(id: number) {
    if (cargando) return;

    setFavoritos((actuales) =>
      actuales.includes(id)
        ? actuales.filter((item) => item !== id)
        : [...actuales, id],
    );
  }

  function esFavorito(id: number) {
    return favoritos.includes(id);
  }

  return (
    <FavoritosContext.Provider
      value={{
        favoritos,
        cambiarFavorito,
        esFavorito,
        cargando,
      }}
    >
      {children}
    </FavoritosContext.Provider>
  );
}

// Hook para utilizar favoritos en cualquier pantalla
export function useFavoritos() {
  const context = useContext(FavoritosContext);

  if (!context) {
    throw new Error("useFavoritos debe utilizarse dentro de FavoritosProvider");
  }

  return context;
}
