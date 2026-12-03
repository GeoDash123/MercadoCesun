import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ProductoCard from "../../components/ProductoCard";
import { useFavoritos } from "../../context/FavoritosContext";
import { useProductos } from "../../context/ProductosContext";

export default function Favoritos() {
  const { favoritos, cambiarFavorito, cargando } = useFavoritos();

  const {
    productos,
    cargando: cargandoProductos,
  } = useProductos();

  const productosFavoritos = productos.filter((producto) =>
    favoritos.includes(producto.id)
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        {/* ENCABEZADO */}
        <View style={styles.header}>
          <Ionicons name="heart" size={30} color="#E11D48" />

          <View>
            <Text style={styles.titulo}>Mis favoritos</Text>
            <Text style={styles.subtitulo}>Tus artículos guardados</Text>
          </View>
        </View>

        {cargando || cargandoProductos ? (
          <ActivityIndicator
            size="large"
            color="#156B5A"
            style={styles.cargando}
          />
        ) : productosFavoritos.length === 0 ? (
          <View style={styles.vacio}>
            <Ionicons name="heart-outline" size={65} color="#94A3B8" />

            <Text style={styles.vacioTitulo}>Todavía no tienes favoritos</Text>

            <Text style={styles.vacioDescripcion}>
              Explora las publicaciones y toca el corazón de los artículos que
              te interesen.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.contador}>
              {productosFavoritos.length} artículos guardados
            </Text>

            <View style={styles.grid}>
              {productosFavoritos.map((producto) => (
                <ProductoCard
                  key={producto.id}
                  producto={producto}
                  esFavorito={true}
                  onPress={() =>
                    router.push({
                      pathname: "/producto/[id]",
                      params: { id: String(producto.id) },
                    })
                  }
                  onToggleFavorito={() => cambiarFavorito(producto.id)}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  contenido: {
    padding: 18,
    paddingBottom: 35,
    flexGrow: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 25,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#0F172A",
  },
  subtitulo: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },
  contador: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 17,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 13,
  },
  cargando: {
    marginTop: 70,
  },
  vacio: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    gap: 13,
  },
  vacioTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#334155",
    textAlign: "center",
  },
  vacioDescripcion: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
  },
  modalFondo: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 22,
  },
  modalContenido: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 22,
  },
  cerrar: {
    alignSelf: "flex-end",
    marginBottom: 12,
  },
  modalImagen: {
    width: "100%",
    height: 170,
    borderRadius: 12,
    backgroundColor: "#E8F3F0",
    marginBottom: 16,
  },
  modalTitulo: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#0F172A",
  },
  modalPrecio: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#156B5A",
    marginVertical: 12,
  },
  modalDato: {
    fontSize: 13,
    color: "#475569",
    marginBottom: 8,
  },
  modalDescripcion: {
    fontSize: 14,
    color: "#334155",
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 20,
  },
  quitarBoton: {
    backgroundColor: "#E11D48",
    borderRadius: 11,
    padding: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },
  quitarTexto: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
});
