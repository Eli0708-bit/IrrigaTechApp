
import React, { useState } from "react";
import {
  Alert,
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

export default function Cadastro() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");

  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function cadastrar() {
    if (!nome.trim()) {
      Alert.alert("⚠️ Atenção", "Digite seu nome.");
      return;
    }

    if (!email.trim()) {
      Alert.alert("⚠️ Atenção", "Digite seu e-mail.");
      return;
    }

    if (!senha.trim()) {
      Alert.alert("⚠️ Atenção", "Digite uma senha.");
      return;
    }

    if (senha.length < 6) {
      Alert.alert(
        "🔒 Senha inválida",
        "A senha precisa ter pelo menos 6 caracteres."
      );
      return;
    }

    try {
      const usuario = {
        nome: nome.trim(),
        email: email.trim(),
        senha: senha,
      };

      await AsyncStorage.setItem(
        "@irrigatech_usuario",
        JSON.stringify(usuario)
      );

      Alert.alert(
        "🌱 Cadastro realizado!",
        "Sua conta foi criada com sucesso.",
        [
          {
            text: "Continuar",
            onPress: () => router.replace("/login"),
          },
        ]
      );
    } catch (error) {
      console.log("ERRO AO CADASTRAR:", error);

      Alert.alert(
        "❌ Erro",
        "Não foi possível realizar o cadastro."
      );
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* VOLTAR */}

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <MaterialCommunityIcons
            name="arrow-left"
            size={25}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        {/* CABEÇALHO */}

        <View style={styles.header}>
          <View style={styles.logo}>
            <MaterialCommunityIcons
              name="sprout"
              size={42}
              color="#4CAF50"
            />
          </View>

          <Text style={styles.title}>
            Criar conta
          </Text>

          <Text style={styles.subtitle}>
            Cadastre-se no IrrigaTech 🌱
          </Text>
        </View>

        {/* NOME */}

        <Text style={styles.label}>
          Nome
        </Text>

        <View style={styles.inputContainer}>
          <MaterialCommunityIcons
            name="account-outline"
            size={22}
            color="#8FA99B"
          />

          <TextInput
            style={styles.input}
            placeholder="Digite seu nome"
            placeholderTextColor="#687468"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
          />
        </View>

        {/* EMAIL */}

        <Text style={styles.label}>
          E-mail
        </Text>

        <View style={styles.inputContainer}>
          <MaterialCommunityIcons
            name="email-outline"
            size={22}
            color="#8FA99B"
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
            size={22}
            color="#8FA99B"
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
            style={styles.eyeButton}
          >
            <MaterialCommunityIcons
              name={
                mostrarSenha
                  ? "eye-off-outline"
                  : "eye-outline"
              }
              size={23}
              color="#8FA99B"
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.passwordHint}>
          🔒 A senha ficará protegida.
        </Text>

        {/* CADASTRAR */}

        <TouchableOpacity
          style={styles.button}
          onPress={cadastrar}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons
            name="account-plus"
            size={23}
            color="#FFFFFF"
          />

          <Text style={styles.buttonText}>
            Criar minha conta
          </Text>
        </TouchableOpacity>

        {/* LOGIN */}

        <View style={styles.loginArea}>
          <Text style={styles.loginText}>
            Já possui uma conta?
          </Text>

          <TouchableOpacity
            onPress={() => router.replace("/login")}
          >
            <Text style={styles.loginLink}>
              Entrar
            </Text>
          </TouchableOpacity>
        </View>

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
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 150,
  },

  backButton: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#102D21",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#173A2A",
  },

  header: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 30,
  },

  logo: {
    width: 82,
    height: 82,
    borderRadius: 27,
    backgroundColor: "#102D21",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#28543A",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    marginTop: 15,
  },

  subtitle: {
    color: "#8FA99B",
    fontSize: 13,
    marginTop: 5,
  },

  label: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
    marginTop: 15,
  },

  inputContainer: {
    minHeight: 55,
    backgroundColor: "#102D21",
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#173A2A",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },

  input: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 14,
    marginLeft: 10,
    paddingVertical: 12,
  },

  eyeButton: {
    padding: 5,
    marginLeft: 5,
  },

  passwordHint: {
    color: "#718F80",
    fontSize: 11,
    marginTop: 8,
    marginLeft: 3,
  },

  button: {
    height: 58,
    backgroundColor: "#4CAF50",
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginTop: 28,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
    marginLeft: 8,
  },

  loginArea: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 22,
    gap: 5,
  },

  loginText: {
    color: "#8FA99B",
    fontSize: 13,
  },

  loginLink: {
    color: "#4CAF50",
    fontSize: 13,
    fontWeight: "bold",
  },

  bottomSpace: {
    height: 50,
  },
});