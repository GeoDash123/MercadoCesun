
import { useState, useRef } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { File, Paths } from "expo-file-system";

import { useProductos } from "../context/ProductosContext";

import {
  CATEGORIAS,
  ICONOS_CATEGORIAS,
  type Producto,
} from "../data/productos";

const ESTADOS = [
  "Nuevo",
  "Usado - Excelente estado",
  "Usado - Buen estado",
  "Usado - Estado regular",
];

  type Props = {
  producto?: Producto;
};

export default function FormularioProducto({
  producto,
}: Props) {
  const {
    agregarProducto,
    editarProducto,
    cargando,
  } = useProductos();

  const modoEdicion = producto !== undefined;

  const [nombre, setNombre] = useState(
    producto?.nombre ?? ""
  );

  const [precio, setPrecio] = useState(
    producto ? String(producto.precio) : ""
  );

  const [descripcion, setDescripcion] = useState(
    producto?.descripcion ?? ""
  );

  const [categoria, setCategoria] =
    useState<Producto["categoria"] | null>(
      producto?.categoria ?? null
    );

  const [estado, setEstado] = useState(
    producto?.estado ?? ""
  );

  const [imagen, setImagen] = useState<string | null>(
    producto?.imagen ?? null
  );

  const [guardando, setGuardando] = useState(false);

  const bloqueo = useRef(false);

  // Seleccionar fotografía desde la galería
  async function seleccionarImagen() {
    try {
      const resultado =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });

      if (!resultado.canceled) {
        setImagen(resultado.assets[0].uri);
      }
    } catch {
      Alert.alert(
        "Error",
        "No fue posible abrir la galería."
      );
    }
  }

  // Restablecer el formulario
  function limpiarFormulario() {
    setNombre("");
    setPrecio("");
    setDescripcion("");
    setCategoria(null);
    setEstado("");
    setImagen(null);
  }

  // Validar y publicar el producto

async function publicarProducto() {
  if (bloqueo.current || cargando) return;

  if (!nombre.trim()) {
    Alert.alert(
      "Campo obligatorio",
      "Ingresa el nombre del producto."
    );
    return;
  }

  const precioNumerico = Number(precio);

  if (
    !/^\d+$/.test(precio.trim()) ||
    !Number.isSafeInteger(precioNumerico) ||
    precioNumerico <= 0
  ) {
    Alert.alert(
      "Precio incorrecto",
      "Ingresa un precio válido en pesos, sin decimales."
    );
    return;
  }

  if (!categoria) {
    Alert.alert(
      "Campo obligatorio",
      "Selecciona una categoría."
    );
    return;
  }

  if (!estado) {
    Alert.alert(
      "Campo obligatorio",
      "Selecciona la condición del producto."
    );
    return;
  }

  if (!descripcion.trim()) {
    Alert.alert(
      "Campo obligatorio",
      "Escribe una descripción del producto."
    );
    return;
  }

  if (!imagen) {
    Alert.alert(
      "Fotografía requerida",
      "Selecciona una fotografía del producto."
    );
    return;
  }

  bloqueo.current = true;
  setGuardando(true);

  let destino: File | null = null;

  try {
    let imagenFinal = imagen;

    // Copiar únicamente si es una fotografía nueva
    if (!producto || imagen !== producto.imagen) {
      const archivoOriginal = new File(imagen);

      const extension = archivoOriginal.extension || ".jpg";

      const nombreArchivo =
        `producto_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 9)}${extension}`;

      destino = new File(
        Paths.document,
        nombreArchivo
      );

      await archivoOriginal.copy(destino);

      imagenFinal = destino.uri;
    }

    const datos: Omit<Producto, "id"> = {
      nombre: nombre.trim(),
      precio: precioNumerico,
      categoria,
      estado,
      descripcion: descripcion.trim(),
      vendedor: producto?.vendedor ?? "Estudiante CESUN",
      imagen: imagenFinal,
      icono: ICONOS_CATEGORIAS[categoria],
    };

    if (producto) {
      // Actualizar publicación existente
      await editarProducto(producto.id, datos);

      Alert.alert(
        "Producto actualizado",
        "Los cambios se guardaron correctamente.",
        [
          {
            text: "Aceptar",
            onPress: () => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/perfil");
              }
            },
          },
        ]
      );
    } else {
      // Crear publicación nueva
      await agregarProducto(datos);

      limpiarFormulario();

      Alert.alert(
        "Publicación exitosa",
        "Tu producto se ha agregado correctamente.",
        [
          {
            text: "Ver catálogo",
            onPress: () => router.navigate("/"),
          },
        ]
      );
    }
  } catch (error) {
    console.error("Error al guardar:", error);

    try {
      if (destino?.exists) {
        destino.delete();
      }
    } catch (errorArchivo) {
      console.error(errorArchivo);
    }

    Alert.alert(
      "Error",
      "No se pudo guardar la publicación."
    );
  } finally {
    bloqueo.current = false;
    setGuardando(false);
  }
}


  return (
    <SafeAreaView
      style={styles.container}
      edges={["top"]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={
          Platform.OS === "ios" ? "padding" : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.contenido}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ENCABEZADO */}
          <View
  style={{
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  }}
>
  {modoEdicion && (
    <Pressable
      disabled={guardando}
      onPress={() => {
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace("/perfil");
        }
      }}
    >
      <Ionicons
        name="arrow-back"
        size={25}
        color="#0F172A"
      />
    </Pressable>
  )}

  <Text style={styles.titulo}>
    {modoEdicion
      ? "Editar publicación"
      : "Publicar artículo"}
  </Text>
</View>

<Text style={styles.subtitulo}>
  {modoEdicion
    ? "Modifica la información de tu producto."
    : "Completa la información de tu producto."}
</Text>

          {/* FOTOGRAFÍA */}
          <Text style={styles.label}>
            Fotografía del producto
          </Text>

          <Pressable
            style={styles.imagenContenedor}
            onPress={seleccionarImagen}
            disabled={guardando}
          >
            {imagen ? (
              <>
                <Image
                  source={{ uri: imagen }}
                  style={styles.imagen}
                  resizeMode="cover"
                />

                <View style={styles.cambiarImagen}>
                  <Ionicons
                    name="camera-outline"
                    size={18}
                    color="#FFFFFF"
                  />
                  <Text style={styles.cambiarImagenTexto}>
                    Cambiar fotografía
                  </Text>
                </View>
              </>
            ) : (
              <>
                <Ionicons
                  name="camera-outline"
                  size={45}
                  color="#156B5A"
                />

                <Text style={styles.imagenTitulo}>
                  Agregar fotografía
                </Text>

                <Text style={styles.imagenDescripcion}>
                  Selecciona una imagen de tu galería
                </Text>
              </>
            )}
          </Pressable>

          {/* NOMBRE */}
          <Text style={styles.label}>
            Nombre del producto
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Ej. Calculadora científica"
            placeholderTextColor="#94A3B8"
            value={nombre}
            onChangeText={setNombre}
            maxLength={80}
            editable={!guardando}
          />

          {/* PRECIO */}
          <Text style={styles.label}>
            Precio (MXN)
          </Text>

          <View style={styles.precioContenedor}>
            <Text style={styles.simboloPrecio}>$</Text>

            <TextInput
              style={styles.precioInput}
              placeholder="0"
              placeholderTextColor="#94A3B8"
              keyboardType="number-pad"
              value={precio}
              maxLength={9}
              editable={!guardando}
              onChangeText={(texto) =>
                setPrecio(texto.replace(/[^0-9]/g, ""))
              }
            />

            <Text style={styles.moneda}>MXN</Text>
          </View>

          {/* CATEGORÍAS */}
          <Text style={styles.label}>Categoría</Text>

          <View style={styles.opciones}>
            {CATEGORIAS.map((item) => {
              if (item === "Todos") return null;

              const activo = categoria === item;

              return (
                <Pressable
                  key={item}
                  disabled={guardando}
                  onPress={() => setCategoria(item)}
                  style={[
                    styles.opcion,
                    activo && styles.opcionActiva,
                  ]}
                >
                  <Ionicons
                    name={ICONOS_CATEGORIAS[item]}
                    size={17}
                    color={activo ? "#FFFFFF" : "#475569"}
                  />

                  <Text
                    style={[
                      styles.opcionTexto,
                      activo && styles.opcionTextoActivo,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* CONDICIÓN */}
          <Text style={styles.label}>
            Condición del producto
          </Text>

          <View style={styles.opciones}>
            {ESTADOS.map((item) => {
              const activo = estado === item;

              return (
                <Pressable
                  key={item}
                  disabled={guardando}
                  onPress={() => setEstado(item)}
                  style={[
                    styles.opcion,
                    activo && styles.opcionActiva,
                  ]}
                >
                  <Text
                    style={[
                      styles.opcionTexto,
                      activo && styles.opcionTextoActivo,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* DESCRIPCIÓN */}
          <Text style={styles.label}>
            Descripción
          </Text>

          <TextInput
            style={[styles.input, styles.descripcion]}
            placeholder="Describe las características y condiciones del artículo..."
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
            maxLength={500}
            editable={!guardando}
            value={descripcion}
            onChangeText={setDescripcion}
          />

          <Text style={styles.contador}>
            {descripcion.length}/500
          </Text>

          {/* PUBLICAR */}
          
<Pressable
  style={[
    styles.botonPublicar,
    (guardando || cargando) &&
      styles.botonDeshabilitado,
  ]}
  onPress={publicarProducto}
  disabled={guardando || cargando}
>
  <Ionicons
    name={
      modoEdicion
        ? "save-outline"
        : "cloud-upload-outline"
    }
    size={22}
    color="#FFFFFF"
  />

  <Text style={styles.botonTexto}>
    {guardando
      ? "Guardando..."
      : cargando
        ? "Cargando..."
        : modoEdicion
          ? "Guardar cambios"
          : "Publicar producto"}
  </Text>
</Pressable>


          {/* LIMPIAR FORMULARIO */}   
{!modoEdicion && (
  <Pressable
    style={styles.botonLimpiar}
    onPress={limpiarFormulario}
    disabled={guardando}
  >
    <Text style={styles.botonLimpiarTexto}>
      Limpiar formulario
    </Text>
  </Pressable>
)}

        </ScrollView>
      </KeyboardAvoidingView>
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
  },
  subtitulo: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 6,
    marginBottom: 10,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#334155",
    marginTop: 22,
    marginBottom: 10,
  },
  imagenContenedor: {
    height: 210,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "#94A3B8",
    borderStyle: "dashed",
    backgroundColor: "#E8F3F0",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
    gap: 8,
  },
  imagen: {
    width: "100%",
    height: "100%",
  },
  imagenTitulo: {
    color: "#156B5A",
    fontSize: 16,
    fontWeight: "600",
  },
  imagenDescripcion: {
    fontSize: 12,
    color: "#64748B",
  },
  cambiarImagen: {
    position: "absolute",
    bottom: 12,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  cambiarImagenTexto: {
    color: "#FFFFFF",
    fontSize: 12,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 15,
    fontSize: 14,
    color: "#0F172A",
  },
  precioContenedor: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 15,
  },
  simboloPrecio: {
    fontSize: 20,
    color: "#156B5A",
    fontWeight: "bold",
  },
  precioInput: {
    flex: 1,
    height: 52,
    fontSize: 18,
    color: "#0F172A",
    marginHorizontal: 10,
  },
  moneda: {
    fontSize: 12,
    color: "#64748B",
  },
  opciones: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
  },
  opcion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  opcionActiva: {
    backgroundColor: "#156B5A",
    borderColor: "#156B5A",
  },
  opcionTexto: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "500",
  },
  opcionTextoActivo: {
    color: "#FFFFFF",
  },
  descripcion: {
    minHeight: 130,
  },
  contador: {
    textAlign: "right",
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 6,
  },
  botonPublicar: {
    backgroundColor: "#156B5A",
    borderRadius: 12,
    paddingVertical: 17,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 25,
  },
  botonTexto: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  botonDeshabilitado: {
    opacity: 0.5,
  },
  botonLimpiar: {
    alignItems: "center",
    padding: 17,
  },
  botonLimpiarTexto: {
    color: "#64748B",
    fontSize: 14,
  },
});
