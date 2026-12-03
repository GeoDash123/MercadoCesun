
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";

import { useProductos } from "../../context/ProductosContext";
import { useFavoritos } from "../../context/FavoritosContext";
import type { Producto } from "../../data/productos";

export default function Perfil() {
  const {
    productos,
    publicados,
    eliminarProducto,
    cargando,
  } = useProductos();

  const {
    favoritos,
    cambiarFavorito,
    esFavorito,
    cargando: cargandoFavoritos,
  } = useFavoritos();

  const [eliminando, setEliminando] = useState<number | null>(null);

  const totalFavoritos = productos.filter((producto) =>
    favoritos.includes(producto.id)
  ).length;

  function confirmarEliminacion(producto: Producto) {
    Alert.alert(
      "Eliminar publicación",
      `¿Estás seguro de eliminar "${producto.nombre}"? Esta acción no se puede deshacer.`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            setEliminando(producto.id);

            try {
              await eliminarProducto(producto.id);

              // Quitar también de favoritos
              if (esFavorito(producto.id)) {
                cambiarFavorito(producto.id);
              }
            } catch (error) {
              console.error(error);

              Alert.alert(
                "Error",
                "No se pudo eliminar la publicación."
              );
            } finally {
              setEliminando(null);
            }
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top"]}
    >
      <ScrollView
        contentContainerStyle={styles.contenido}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.titulo}>Mi perfil</Text>

        {/* TARJETA DEL PERFIL */}
        <View style={styles.perfilCard}>
          <View style={styles.avatar}>
            <Ionicons
              name="person-outline"
              size={38}
              color="#156B5A"
            />
          </View>

          <Text style={styles.nombre}>
            Estudiante CESUN
          </Text>

          <Text style={styles.subtitulo}>
            Comunidad Mercado CESUN
          </Text>

          <View style={styles.estadisticas}>
            <View style={styles.estadistica}>
              <Text style={styles.numero}>
                {publicados.length}
              </Text>
              <Text style={styles.estadisticaTexto}>
                Publicaciones
              </Text>
            </View>

            <View style={styles.separador} />

            <Pressable
              style={styles.estadistica}
              onPress={() => router.navigate("/favoritos")}
            >
              <Text style={styles.numero}>
                {totalFavoritos}
              </Text>
              <Text style={styles.estadisticaTexto}>
                Favoritos
              </Text>
            </Pressable>
          </View>
        </View>

        {/* MIS PUBLICACIONES */}
        <View style={styles.seccionHeader}>
          <Text style={styles.seccionTitulo}>
            Mis publicaciones
          </Text>

          <Pressable
            style={styles.agregarBoton}
            onPress={() => router.navigate("/publicar")}
          >
            <Ionicons
              name="add-circle-outline"
              size={18}
              color="#156B5A"
            />
            <Text style={styles.agregarTexto}>
              Nueva
            </Text>
          </Pressable>
        </View>

        {cargando ? (
          <ActivityIndicator
            size="large"
            color="#156B5A"
            style={{ marginTop: 40 }}
          />
        ) : publicados.length === 0 ? (
          <View style={styles.vacio}>
            <Ionicons
              name="storefront-outline"
              size={60}
              color="#94A3B8"
            />

            <Text style={styles.vacioTitulo}>
              No tienes publicaciones
            </Text>

            <Text style={styles.vacioDescripcion}>
              Publica tu primer artículo y comienza a
              utilizar Mercado CESUN.
            </Text>

            <Pressable
              style={styles.publicarBoton}
              onPress={() => router.navigate("/publicar")}
            >
              <Text style={styles.publicarTexto}>
                Publicar artículo
              </Text>
            </Pressable>
          </View>
        ) : (
          publicados.map((producto) => (
            <View
              key={producto.id}
              style={styles.productoCard}
            >
              {/* INFORMACIÓN DEL PRODUCTO */}
              <Pressable
                style={styles.productoFila}
                onPress={() =>
                  router.push({
                    pathname: "/producto/[id]",
                    params: {
                      id: String(producto.id),
                    },
                  })
                }
              >
                <View style={styles.imagenContenedor}>
                  <Ionicons
                    name={producto.icono}
                    size={32}
                    color="#78A99E"
                  />

                  {!!producto.imagen && (
                    <Image
                      source={{ uri: producto.imagen }}
                      style={styles.imagen}
                      resizeMode="cover"
                    />
                  )}
                </View>

                <View style={styles.productoInfo}>
                  <Text
                    style={styles.productoNombre}
                    numberOfLines={2}
                  >
                    {producto.nombre}
                  </Text>

                  <Text style={styles.productoPrecio}>
                    {producto.precio.toLocaleString("es-MX", {
                      style: "currency",
                      currency: "MXN",
                      maximumFractionDigits: 0,
                    })}
                  </Text>

                  <Text
                    style={styles.productoEstado}
                    numberOfLines={1}
                  >
                    {producto.estado}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color="#94A3B8"
                />
              </Pressable>

              {/* EDITAR Y ELIMINAR */}
              <View style={styles.acciones}>
                <Pressable
                  style={styles.editarBoton}
                  disabled={eliminando !== null}
                  onPress={() =>
                    router.push({
                      pathname: "/editar/[id]",
                      params: {
                        id: String(producto.id),
                      },
                    })
                  }
                >
                  <Ionicons
                    name="create-outline"
                    size={18}
                    color="#156B5A"
                  />

                  <Text style={styles.editarTexto}>
                    Editar
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.eliminarBoton}
                  disabled={
                    eliminando !== null || cargandoFavoritos
                  }
                  onPress={() =>
                    confirmarEliminacion(producto)
                  }
                >
                  <Ionicons
                    name="trash-outline"
                    size={18}
                    color="#DC2626"
                  />

                  <Text style={styles.eliminarTexto}>
                    {eliminando === producto.id
                      ? "Eliminando..."
                      : "Eliminar"}
                  </Text>
                </Pressable>
              </View>
            </View>
          ))
        )}

        <Text style={styles.version}>
          Mercado CESUN · Versión 1.0 (Prototipo)
        </Text>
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
  },
  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#0F172A",
    marginBottom: 20,
  },
  perfilCard: {
    backgroundColor: "#156B5A",
    borderRadius: 20,
    padding: 25,
    alignItems: "center",
  },
  avatar: {
    width: 85,
    height: 85,
    borderRadius: 45,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },
  nombre: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  subtitulo: {
    fontSize: 13,
    color: "#D1E7E1",
    marginTop: 5,
  },
  estadisticas: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginTop: 25,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.2)",
  },
  estadistica: {
    flex: 1,
    alignItems: "center",
    gap: 5,
  },
  numero: {
    fontSize: 25,
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  estadisticaTexto: {
    fontSize: 12,
    color: "#D1E7E1",
  },
  separador: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  seccionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 17,
  },
  seccionTitulo: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#0F172A",
  },
  agregarBoton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  agregarTexto: {
    color: "#156B5A",
    fontWeight: "600",
    fontSize: 13,
  },
  productoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 13,
    marginBottom: 14,
  },
  productoFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  imagenContenedor: {
    width: 78,
    height: 78,
    borderRadius: 10,
    backgroundColor: "#E8F3F0",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  imagen: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  productoInfo: {
    flex: 1,
  },
  productoNombre: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  productoPrecio: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#156B5A",
    marginTop: 5,
  },
  productoEstado: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },
  acciones: {
    flexDirection: "row",
    gap: 10,
    marginTop: 13,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  editarBoton: {
    flex: 1,
    backgroundColor: "#E8F3F0",
    borderRadius: 9,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  editarTexto: {
    fontSize: 13,
    color: "#156B5A",
    fontWeight: "600",
  },
  eliminarBoton: {
    flex: 1,
    backgroundColor: "#FEF2F2",
    borderRadius: 9,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  eliminarTexto: {
    fontSize: 13,
    color: "#DC2626",
    fontWeight: "600",
  },
  vacio: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 28,
    gap: 12,
  },
  vacioTitulo: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#334155",
  },
  vacioDescripcion: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    lineHeight: 21,
  },
  publicarBoton: {
    backgroundColor: "#156B5A",
    borderRadius: 10,
    paddingHorizontal: 20,
    paddingVertical: 13,
    marginTop: 8,
  },
  publicarTexto: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  version: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 12,
    marginTop: 30,
  },
});
