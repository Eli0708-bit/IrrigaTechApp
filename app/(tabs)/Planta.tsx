import React, { useCallback, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useFocusEffect } from "expo-router";

export default function Planta() {
  const [planta, setPlanta] = useState("");
  const [tipoLocal, setTipoLocal] = useState("");
  const [frequencia, setFrequencia] = useState("");
  const [carregando, setCarregando] = useState(true);

  async function carregarPlanta() {
    try {
      setCarregando(true);

      const dados = await AsyncStorage.getItem(
        "@irrigatech_usuario"
      );

      if (!dados) {
        setPlanta("");
        setTipoLocal("");
        setFrequencia("");
        return;
      }

      const usuario = JSON.parse(dados);

      setPlanta(usuario.planta || "");
      setTipoLocal(usuario.tipoLocal || "");
      setFrequencia(usuario.frequencia || "");
    } catch (error) {
      console.log("ERRO AO CARREGAR PLANTA:", error);
    } finally {
      setCarregando(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      carregarPlanta();
    }, [])
  );

  function removerPlanta() {
    if (!planta) return;

    Alert.alert(
      "🗑️ Remover planta",
      `Tem certeza que deseja remover ${planta}?`,
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Remover",
          style: "destructive",
          onPress: confirmarRemocao,
        },
      ]
    );
  }

  async function confirmarRemocao() {
    try {
      const dados = await AsyncStorage.getItem(
        "@irrigatech_usuario"
      );

      if (!dados) return;

      const usuario = JSON.parse(dados);

      usuario.planta = "";
      usuario.tipoLocal = "";
      usuario.frequencia = "";

      await AsyncStorage.setItem(
        "@irrigatech_usuario",
        JSON.stringify(usuario)
      );

      setPlanta("");
      setTipoLocal("");
      setFrequencia("");

      Alert.alert(
        "✅ Planta removida",
        "A planta foi removida do seu cultivo."
      );
    } catch (error) {
      console.log("ERRO AO REMOVER:", error);

      Alert.alert(
        "❌ Erro",
        "Não foi possível remover a planta."
      );
    }
  }

  if (carregando) {
    return (
      <View style={styles.loading}>
        <MaterialCommunityIcons
          name="sprout"
          size={55}
          color="#4CAF50"
        />

        <Text style={styles.loadingText}>
          Carregando planta...
        </Text>
      </View>
    );
  }

  if (!planta) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <MaterialCommunityIcons
            name="sprout-outline"
            size={65}
            color="#4CAF50"
          />
        </View>

        <Text style={styles.emptyTitle}>
          Nenhuma planta cadastrada
        </Text>

        <Text style={styles.emptyText}>
          Cadastre uma planta para acompanhar sua
          irrigação e umidade do solo.
        </Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() =>
            router.push("/cadastro-planta")
          }
        >
          <MaterialCommunityIcons
            name="plus"
            size={23}
            color="#FFFFFF"
          />

          <Text style={styles.addButtonText}>
            Cadastrar planta
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* CABEÇALHO */}

      <View style={styles.header}>
        <View>
          <Text style={styles.smallTitle}>
            MEU CULTIVO
          </Text>

          <Text style={styles.title}>
            Minha planta 🌱
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <MaterialCommunityIcons
            name="sprout"
            size={30}
            color="#4CAF50"
          />
        </View>
      </View>

      {/* PLANTA */}

      <View style={styles.plantCard}>
        <View style={styles.plantTop}>
          <View style={styles.plantIcon}>
            <MaterialCommunityIcons
              name="leaf"
              size={42}
              color="#4CAF50"
            />
          </View>

          <View style={styles.plantInfo}>
            <Text style={styles.plantLabel}>
              PLANTA CADASTRADA
            </Text>

            <Text style={styles.plantName}>
              {planta}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* TIPO */}

        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <MaterialCommunityIcons
              name="home-group"
              size={21}
              color="#4CAF50"
            />
          </View>

          <View>
            <Text style={styles.detailLabel}>
              Local do cultivo
            </Text>

            <Text style={styles.detailValue}>
              {tipoLocal === "horta"
                ? "Horta"
                : tipoLocal === "individual"
                ? "Planta individual"
                : "Não informado"}
            </Text>
          </View>
        </View>

        {/* FREQUÊNCIA */}

        <View style={styles.detailRow}>
          <View style={styles.detailIcon}>
            <MaterialCommunityIcons
              name="water"
              size={21}
              color="#4CAF50"
            />
          </View>

          <View>
            <Text style={styles.detailLabel}>
              Frequência de irrigação
            </Text>

            <Text style={styles.detailValue}>
              {frequencia || "Não informada"}
            </Text>
          </View>
        </View>
      </View>

      {/* UMIDADE */}

      <Text style={styles.sectionTitle}>
        Monitoramento
      </Text>

      <View style={styles.humidityCard}>
        <View style={styles.humidityIcon}>
          <MaterialCommunityIcons
            name="water-percent"
            size={30}
            color="#4CAF50"
          />
        </View>

        <View style={styles.humidityInfo}>
          <Text style={styles.detailLabel}>
            Umidade ideal
          </Text>

          <Text style={styles.humidityValue}>
            30% - 70%
          </Text>
        </View>

        <View style={styles.goodBadge}>
          <Text style={styles.goodText}>
            Ideal
          </Text>
        </View>
      </View>

      {/* BOTÕES */}

      <TouchableOpacity
        style={styles.editButton}
        onPress={() =>
          router.push("/cadastro-planta")
        }
      >
        <MaterialCommunityIcons
          name="pencil"
          size={21}
          color="#FFFFFF"
        />

        <Text style={styles.editText}>
          Editar planta
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.removeButton}
        onPress={removerPlanta}
      >
        <MaterialCommunityIcons
          name="trash-can-outline"
          size={21}
          color="#FF7043"
        />

        <Text style={styles.removeText}>
          Remover planta
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071C14",
  },

  content: {
    padding: 20,
    paddingTop: 55,
    paddingBottom: 150,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },

  smallTitle: {
    color: "#8FA99B",
    fontSize: 11,
    fontWeight: "600",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 3,
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: "#102D21",
    alignItems: "center",
    justifyContent: "center",
  },

  plantCard: {
    backgroundColor: "#102D21",
    borderRadius: 22,
    padding: 20,
  },

  plantTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  plantIcon: {
    width: 72,
    height: 72,
    borderRadius: 22,
    backgroundColor: "#173A2A",
    alignItems: "center",
    justifyContent: "center",
  },

  plantInfo: {
    flex: 1,
    marginLeft: 15,
  },

  plantLabel: {
    color: "#8FA99B",
    fontSize: 10,
    fontWeight: "bold",
  },

  plantName: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 5,
  },

  divider: {
    height: 1,
    backgroundColor: "#234334",
    marginVertical: 20,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },

  detailIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#173A2A",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  detailLabel: {
    color: "#8FA99B",
    fontSize: 11,
  },

  detailValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
    marginTop: 3,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "bold",
    marginTop: 25,
    marginBottom: 12,
  },

  humidityCard: {
    backgroundColor: "#102D21",
    borderRadius: 18,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
  },

  humidityIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: "#173A2A",
    alignItems: "center",
    justifyContent: "center",
  },

  humidityInfo: {
    flex: 1,
    marginLeft: 13,
  },

  humidityValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 3,
  },

  goodBadge: {
    backgroundColor: "#1B4528",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },

  goodText: {
    color: "#4CAF50",
    fontSize: 11,
    fontWeight: "bold",
  },

  editButton: {
    height: 55,
    backgroundColor: "#4CAF50",
    borderRadius: 16,
    marginTop: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  editText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
    marginLeft: 8,
  },

  removeButton: {
    height: 53,
    backgroundColor: "#241914",
    borderRadius: 16,
    marginTop: 10,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#4A2920",
  },

  removeText: {
    color: "#FF7043",
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 8,
  },

  loading: {
    flex: 1,
    backgroundColor: "#071C14",
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: "#8FA99B",
    marginTop: 12,
  },

  emptyContainer: {
    flex: 1,
    backgroundColor: "#071C14",
    alignItems: "center",
    justifyContent: "center",
    padding: 30,
  },

  emptyIcon: {
    width: 110,
    height: 110,
    borderRadius: 35,
    backgroundColor: "#102D21",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  emptyTitle: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
  },

  emptyText: {
    color: "#8FA99B",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
    marginBottom: 25,
  },

  addButton: {
    backgroundColor: "#4CAF50",
    borderRadius: 16,
    height: 55,
    paddingHorizontal: 25,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  addButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
    marginLeft: 8,
  },
});
