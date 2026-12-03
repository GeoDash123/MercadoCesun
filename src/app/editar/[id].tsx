
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  router,
  useLocalSearchParams,
} from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import FormularioProducto from "../../components/FormularioProducto";
import { useProductos } from "../../context/ProductosContext";

export default function EditarProducto() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { publicados, cargando } = useProductos();

  const producto = publicados.find(
    (item) => String(item.id) === id
  );

  if (cargando) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator
          size="large"
          color="#156B5A"
        />
      </SafeAreaView>
    );
  }

  if (!producto) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.contenido}>
          <Text style={styles.titulo}>
            Publicación no encontrada
          </Text>

          <Text style={styles.descripcion}>
            Este artículo no existe o no pertenece
            a tus publicaciones.
          </Text>

          <Pressable
            style={styles.boton}
            onPress={() => router.replace("/perfil")}
          >
            <Text style={styles.botonTexto}>
              Regresar al perfil
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <FormularioProducto
      key={producto.id}
      producto={producto}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },
  contenido: {
    padding: 25,
    alignItems: "center",
    gap: 15,
  },
  titulo: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#0F172A",
    textAlign: "center",
  },
  descripcion: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },
  boton: {
    backgroundColor: "#156B5A",
    padding: 15,
    borderRadius: 10,
  },
  botonTexto: {
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
