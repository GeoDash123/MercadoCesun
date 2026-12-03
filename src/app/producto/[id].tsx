import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useFavoritos } from "../../context/FavoritosContext";
import { useProductos } from "../../context/ProductosContext";

export default function DetalleProducto() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { esFavorito, cambiarFavorito, cargando } = useFavoritos();

  const [errorImagen, setErrorImagen] = useState(false);

  const {
    productos,
    cargando: cargandoProductos,
  } = useProductos();

  // Buscar el artículo por su identificador
  const producto = productos.find(
    (item) => String(item.id) === id
  );

  function volver() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }

  if (cargandoProductos) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.noEncontrado}>
          <Text style={styles.titulo}>
            Cargando producto...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Comprobar que el producto exista
  if (!producto) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.noEncontrado}>
          <Ionicons name="alert-circle-outline" size={60} color="#94A3B8" />

          <Text style={styles.titulo}>Producto no encontrado</Text>

          <Pressable style={styles.botonPrincipal} onPress={volver}>
            <Text style={styles.textoBoton}>Regresar</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const favorito = esFavorito(producto.id);

  const precio = producto.precio.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  });

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* ENCABEZADO */}
      <View style={styles.header}>
        <Pressable
          onPress={volver}
          style={styles.botonVolver}
          accessibilityLabel="Volver"
        >
          <Ionicons name="arrow-back" size={25} color="#0F172A" />
        </Pressable>

        <Text style={styles.headerTitulo}>Detalles del producto</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contenido}
      >
        {/* FOTOGRAFÍA */}
        <View style={styles.imagenContenedor}>
          <Ionicons name={producto.icono} size={75} color="#78A99E" />

          {!errorImagen && (
            <Image
              source={{ uri: producto.imagen }}
              style={styles.imagen}
              resizeMode="cover"
              onError={() => setErrorImagen(true)}
            />
          )}
        </View>

        {/* NOMBRE Y FAVORITOS */}
        <View style={styles.nombreFila}>
          <View style={styles.nombreContenedor}>
            <Text style={styles.nombre}>{producto.nombre}</Text>

            <Text style={styles.precio}>{precio}</Text>
          </View>

          <Pressable
            style={styles.botonFavorito}
            onPress={() => cambiarFavorito(producto.id)}
            disabled={cargando}
            accessibilityRole="button"
            accessibilityLabel={
              favorito ? "Quitar de favoritos" : "Agregar a favoritos"
            }
          >
            <Ionicons
              name={favorito ? "heart" : "heart-outline"}
              size={27}
              color={favorito ? "#E11D48" : "#64748B"}
            />
          </Pressable>
        </View>

        {/* CATEGORÍA Y ESTADO */}
        <View style={styles.etiquetas}>
          <View style={styles.etiqueta}>
            <Ionicons name="pricetag-outline" size={14} color="#156B5A" />
            <Text style={styles.etiquetaTexto}>{producto.categoria}</Text>
          </View>

          <View style={styles.etiqueta}>
            <Ionicons
              name="checkmark-circle-outline"
              size={14}
              color="#156B5A"
            />
            <Text style={styles.etiquetaTexto}>{producto.estado}</Text>
          </View>
        </View>

        {/* DESCRIPCIÓN */}
        <View style={styles.seccion}>
          <Text style={styles.seccionTitulo}>Descripción</Text>

          <Text style={styles.descripcion}>{producto.descripcion}</Text>
        </View>

        {/* VENDEDOR */}
        <View style={styles.seccion}>
          <Text style={styles.seccionTitulo}>Información del vendedor</Text>

          <View style={styles.vendedor}>
            <View style={styles.avatar}>
              <Ionicons name="person-outline" size={24} color="#156B5A" />
            </View>

            <View style={styles.vendedorInfo}>
              <Text style={styles.vendedorNombre}>{producto.vendedor}</Text>
              <Text style={styles.vendedorSubtitulo}>
                Comunidad Mercado CESUN
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 15,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    gap: 15,
  },
  botonVolver: {
    padding: 5,
  },
  headerTitulo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#0F172A",
  },
  contenido: {
    padding: 18,
    paddingBottom: 40,
  },
  imagenContenedor: {
    width: "100%",
    height: 260,
    backgroundColor: "#E8F3F0",
    borderRadius: 16,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  imagen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },
  nombreFila: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  nombreContenedor: {
    flex: 1,
  },
  nombre: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#0F172A",
  },
  precio: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#156B5A",
    marginTop: 9,
  },
  botonFavorito: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  etiquetas: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginTop: 22,
    marginBottom: 12,
  },
  etiqueta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E0F2ED",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 9,
  },
  etiquetaTexto: {
    fontSize: 12,
    color: "#156B5A",
    fontWeight: "500",
  },
  seccion: {
    marginTop: 25,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  seccionTitulo: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#0F172A",
    marginBottom: 13,
  },
  descripcion: {
    fontSize: 15,
    lineHeight: 24,
    color: "#475569",
  },
  vendedor: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 13,
    gap: 13,
  },
  avatar: {
    width: 48,
    height: 48,
    backgroundColor: "#E0F2ED",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  vendedorInfo: {
    flex: 1,
  },
  vendedorNombre: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0F172A",
  },
  vendedorSubtitulo: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 4,
  },
  botonPrincipal: {
    backgroundColor: "#156B5A",
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 20,
  },
  textoBoton: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  noEncontrado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  titulo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#0F172A",
    marginTop: 15,
  },
});
