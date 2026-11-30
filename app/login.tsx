import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function entrar() {
    const emailDigitado = email.trim().toLowerCase();

    if (!emailDigitado || !senha) {
      Alert.alert(
        "⚠️ Atenção",
        "Digite seu e-mail e sua senha."
      );
      return;
    }

    try {
      const dados = await AsyncStorage.getItem(
        "@irrigatech_usuario"
      );

      if (!dados) {
        Alert.alert(
          "❌ Conta não encontrada",
          "Faça seu cadastro antes de entrar."
        );
        return;
      }

      const usuario = JSON.parse(dados);

      if (
        usuario.email !== emailDigitado ||
        usuario.senha !== senha
      ) {
        Alert.alert(
          "🔒 Dados incorretos",
          "E-mail ou senha incorretos."
        );
        return;
      }

      // Marca que o usuário está logado
      await AsyncStorage.setItem(
        "@irrigatech_logado",
        "true"
      );

      router.replace("/(tabs)");
    } catch (error) {
      console.log("ERRO NO LOGIN:", error);

      Alert.alert(
        "❌ Erro",
        "Não foi possível realizar o login."
      );
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={
          Platform.OS === "ios"
            ? "padding"
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* LOGO */}

          <View style={styles.header}>
            <View style={styles.logo}>
              <MaterialCommunityIcons
                name="water"
                size={45}
                color="#4CAF50"
              />
            </View>

            <Text style={styles.title}>
              IrrigaTech
            </Text>

            <Text style={styles.subtitle}>
              Irrigação inteligente para suas plantas 🌱
            </Text>
          </View>

          {/* CARD */}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Bem-vindo de volta!
            </Text>

            <Text style={styles.cardSubtitle}>
              Entre na sua conta para continuar.
            </Text>

            {/* EMAIL */}

            <Text style={styles.label}>
              E-mail
            </Text>

            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="email-outline"
                size={21}
                color="#4CAF50"
              />

              <TextInput
                style={styles.input}
                placeholder="Digite seu e-mail"
                placeholderTextColor="#687468"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* SENHA */}

            <Text style={styles.label}>
              Senha
            </Text>

            <View style={styles.inputContainer}>
              <MaterialCommunityIcons
                name="lock-outline"
                size={21}
                color="#4CAF50"
              />

              <TextInput
                style={styles.input}
                placeholder="Digite sua senha"
                placeholderTextColor="#687468"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TouchableOpacity
                onPress={() =>
                  setMostrarSenha(!mostrarSenha)
                }
              >
                <MaterialCommunityIcons
                  name={
                    mostrarSenha
                      ? "eye-off-outline"
                      : "eye-outline"
                  }
                  size={22}
                  color="#8FA99B"
                />
              </TouchableOpacity>
            </View>

            {/* ENTRAR */}

            <TouchableOpacity
              style={styles.loginButton}
              onPress={entrar}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons
                name="login"
                size={22}
                color="#FFFFFF"
              />

              <Text style={styles.loginButtonText}>
                Entrar
              </Text>
            </TouchableOpacity>

            {/* CADASTRO */}

            <View style={styles.registerArea}>
              <Text style={styles.registerText}>
                Ainda não tem uma conta?
              </Text>

              <TouchableOpacity
                onPress={() =>
                  router.push("/cadastro")
                }
              >
                <Text style={styles.registerLink}>
                  Criar cadastro
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* SEGURANÇA */}

          <View style={styles.security}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={21}
              color="#4CAF50"
            />

            <Text style={styles.securityText}>
              Sua senha permanece oculta durante o login.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#071C14",
  },

  keyboard: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 40,
    justifyContent: "center",
  },

  header: {
    alignItems: "center",
    marginBottom: 28,
  },

  logo: {
    width: 88,
    height: 88,
    borderRadius: 28,
    backgroundColor: "#102D21",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#234334",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 31,
    fontWeight: "bold",
    marginTop: 14,
  },

  subtitle: {
    color: "#8FA99B",
    fontSize: 12,
    textAlign: "center",
    marginTop: 5,
  },

  card: {
    backgroundColor: "#102D21",
    borderRadius: 22,
    padding: 21,
    borderWidth: 1,
    borderColor: "#173A2A",
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "bold",
  },

  cardSubtitle: {
    color: "#8FA99B",
    fontSize: 12,
    marginTop: 5,
    marginBottom: 12,
  },

  label: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
    marginTop: 14,
    marginBottom: 8,
  },

  inputContainer: {
    height: 55,
    borderRadius: 15,
    backgroundColor: "#071C14",
    borderWidth: 1,
    borderColor: "#234334",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    marginLeft: 10,
  },

  loginButton: {
    height: 57,
    backgroundColor: "#4CAF50",
    borderRadius: 16,
    marginTop: 24,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },

  registerArea: {
    alignItems: "center",
    marginTop: 22,
  },

  registerText: {
    color: "#8FA99B",
    fontSize: 12,
  },

  registerLink: {
    color: "#4CAF50",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 6,
  },

  security: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    paddingHorizontal: 20,
  },

  securityText: {
    color: "#687468",
    fontSize: 11,
    marginLeft: 7,
    textAlign: "center",
  },
});
