import React, { useEffect, useState } from "react";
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
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Perfil() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    carregarPerfil();
  }, []);

  async function carregarPerfil() {
    try {
      const dados = await AsyncStorage.getItem("@irrigatech_usuario");

      if (dados) {
        const usuario = JSON.parse(dados);

        setNome(usuario.nome || "");
        setEmail(usuario.email || "");
      }
    } catch (error) {
      console.log("Erro ao carregar perfil:", error);
    }
  }

  function editarPerfil() {
    router.push("/cadastro");
  }

  async function sair() {
    Alert.alert(
      "Sair da conta",
      "Deseja realmente sair?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("@irrigatech_usuario");
            router.replace("/login");
          },
        },
      ]
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* CABEÇALHO */}

        <View style={styles.header}>
          <View style={styles.avatar}>
            <MaterialCommunityIcons
              name="account"
              size={45}
              color="#4CAF50"
            />
          </View>

          <Text style={styles.title}>Meu perfil</Text>

          <Text style={styles.subtitle}>
            Informações da sua conta
          </Text>
        </View>

        {/* DADOS */}

        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <MaterialCommunityIcons
              name="account-circle"
              size={25}
              color="#4CAF50"
            />

            <Text style={styles.cardTitle}>
              Dados pessoais
            </Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.label}>Nome</Text>
            <Text style={styles.value}>
              {nome || "Não informado"}
            </Text>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.label}>E-mail</Text>
            <Text style={styles.value}>
              {email || "Não informado"}
            </Text>
          </View>
        </View>

        {/* SENHA PROTEGIDA */}

        <View style={styles.card}>
          <View style={styles.cardTitleRow}>
            <MaterialCommunityIcons
              name="lock"
              size={25}
              color="#4CAF50"
            />

            <Text style={styles.cardTitle}>
              Senha
            </Text>
          </View>

          <View style={styles.passwordBox}>
            <View style={styles.passwordIcon}>
              <MaterialCommunityIcons
                name="lock-outline"
                size={22}
                color="#8FA99B"
              />
            </View>

            <View style={styles.passwordInfo}>
              <Text style={styles.label}>
                Senha da conta
              </Text>

              <Text style={styles.password}>
                ••••••••••
              </Text>
            </View>

            <MaterialCommunityIcons
              name="shield-check"
              size={23}
              color="#4CAF50"
            />
          </View>

          <Text style={styles.securityText}>
            🔒 Sua senha está protegida e não pode ser
            alterada por esta tela.
          </Text>
        </View>

        {/* EDITAR */}

        <TouchableOpacity
          style={styles.editButton}
          onPress={editarPerfil}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons
            name="account-edit"
            size={23}
            color="#FFFFFF"
          />

          <Text style={styles.editText}>
            Editar perfil
          </Text>
        </TouchableOpacity>

        {/* SAIR */}

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={sair}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons
            name="logout"
            size={22}
            color="#FF7676"
          />

          <Text style={styles.logoutText}>
            Sair da conta
          </Text>
        </TouchableOpacity>

        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#071C14",
  },

  container: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 160,
  },

  header: {
    alignItems: "center",
    marginBottom: 25,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 30,
    backgroundColor: "#102D21",
    borderWidth: 1,
    borderColor: "#28543A",
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 27,
    fontWeight: "bold",
    marginTop: 13,
  },

  subtitle: {
    color: "#8FA99B",
    fontSize: 13,
    marginTop: 5,
  },

  card: {
    backgroundColor: "#102D21",
    borderRadius: 20,
    padding: 18,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#173A2A",
  },

  cardTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
    marginLeft: 10,
  },

  infoBox: {
    backgroundColor: "#0B2118",
    borderRadius: 13,
    padding: 14,
    marginBottom: 9,
  },

  label: {
    color: "#718F80",
    fontSize: 12,
    marginBottom: 5,
  },

  value: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  passwordBox: {
    backgroundColor: "#0B2118",
    borderRadius: 14,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
  },

  passwordIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "#142D21",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  passwordInfo: {
    flex: 1,
  },

  password: {
    color: "#FFFFFF",
    fontSize: 16,
    letterSpacing: 3,
    fontWeight: "bold",
  },

  securityText: {
    color: "#718F80",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 12,
  },

  editButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#4CAF50",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  editText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
    marginLeft: 8,
  },

  logoutButton: {
    height: 54,
    borderRadius: 16,
    backgroundColor: "#102D21",
    borderWidth: 1,
    borderColor: "#3A2929",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  logoutText: {
    color: "#FF7676",
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 8,
  },

  bottomSpace: {
    height: 50,
  },
});