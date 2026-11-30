import React, { useEffect, useState } from "react";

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
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { supabase } from "./src/services/supabase";
type PlantaSalva = {
  id: string;
  nome: string;
  tipoLocal: string;
  frequencia: string;
  umidade: number;
  principal: boolean;
};

export default function CadastroPlanta() {
  const params = useLocalSearchParams();

  const idEditar =
    typeof params.id === "string" ? params.id : undefined;

  const [planta, setPlanta] = useState("");
  const [tipoLocal, setTipoLocal] = useState("");
  const [frequencia, setFrequencia] = useState("");
  const [salvando, setSalvando] = useState(false);

  const plantas = [
    "Tomate",
    "Alface",
    "Cenoura",
    "Cebolinha",
    "Manjericão",
    "Morango",
  ];

  // =====================================================
  // CARREGAR PLANTA PARA EDIÇÃO
  // =====================================================

  useEffect(() => {
    carregarPlantaParaEditar();
  }, [idEditar]);

  async function carregarPlantaParaEditar() {
    if (!idEditar) return;

    try {
      console.log("CARREGANDO PLANTA:", idEditar);

      const { data, error } = await supabase
        .from("zonas")
        .select("id, nome, descricao")
        .eq("id", idEditar)
        .single();

      if (error) {
        console.log("ERRO AO CARREGAR PLANTA:");
        console.log(error);

        Alert.alert(
          "Erro",
          "Não foi possível carregar os dados da planta."
        );

        return;
      }

      if (!data) return;

      setPlanta(data.nome || "");

      // A descrição será salva assim:
      // Tipo: horta | Frequência: 1 vez ao dia

      const descricao = data.descricao || "";

      if (descricao.includes("Tipo: horta")) {
        setTipoLocal("horta");
      } else if (descricao.includes("Tipo: individual")) {
        setTipoLocal("individual");
      }

      if (descricao.includes("Frequência:")) {
        const partes = descricao.split("Frequência:");

        if (partes[1]) {
          setFrequencia(partes[1].trim());
        }
      }
    } catch (error) {
      console.log("ERRO AO CARREGAR PLANTA:");
      console.log(error);
    }
  }

  // =====================================================
  // SALVAR PLANTA NO SUPABASE
  // =====================================================

  async function salvarPlanta() {
    if (!planta.trim()) {
      Alert.alert(
        "🌱 Atenção",
        "Escolha uma planta ou escreva o nome dela."
      );
      return;
    }

    if (!tipoLocal) {
      Alert.alert(
        "🏡 Atenção",
        "Escolha se é uma horta ou uma planta individual."
      );
      return;
    }

    if (!frequencia) {
      Alert.alert(
        "💧 Atenção",
        "Escolha a frequência de irrigação."
      );
      return;
    }

    try {
      setSalvando(true);

      if (!supabase) {
        Alert.alert(
          "Erro",
          "Supabase não está conectado."
        );

        return;
      }

      // =================================================
      // DESCRIÇÃO DA ZONA
      // =================================================

      const descricao =
        `Tipo: ${tipoLocal} | Frequência: ${frequencia}`;

      // =================================================
      // EDITAR PLANTA
      // =================================================

      if (idEditar) {
        console.log("EDITANDO ZONA:", idEditar);

        const { error } = await supabase
          .from("zonas")
          .update({
            nome: planta.trim(),
            descricao,
          })
          .eq("id", idEditar);

        if (error) {
          console.log("ERRO AO ATUALIZAR ZONA:");
          console.log(error);

          Alert.alert(
            "❌ Erro",
            error.message
          );

          return;
        }

        console.log("PLANTA ATUALIZADA NO SUPABASE ✅");

        Alert.alert(
          "✅ Planta atualizada!",
          `${planta} foi atualizada com sucesso.`,
          [
            {
              text: "OK",
              onPress: () => router.back(),
            },
          ]
        );

        return;
      }

      // =================================================
      // VERIFICAR SE JÁ EXISTE UMA ZONA COM ESSE NOME
      // =================================================

      const { data: zonaExistente, error: erroBusca } =
        await supabase
          .from("zonas")
          .select("id, nome")
          .eq("nome", planta.trim())
          .maybeSingle();

      if (erroBusca) {
        console.log("ERRO AO VERIFICAR ZONA:");
        console.log(erroBusca);

        Alert.alert(
          "❌ Erro",
          erroBusca.message
        );

        return;
      }

      if (zonaExistente) {
        Alert.alert(
          "🌱 Planta já cadastrada",
          "Já existe uma planta com esse nome no banco de dados."
        );

        return;
      }

      // =================================================
      // CRIAR ZONA
      // =================================================

      console.log("CRIANDO ZONA...");

      const { data: novaZona, error: erroZona } =
        await supabase
          .from("zonas")
          .insert([
            {
              nome: planta.trim(),
              descricao,
            },
          ])
          .select("id, nome, descricao")
          .single();

      if (erroZona) {
        console.log("ERRO AO CRIAR ZONA:");
        console.log(erroZona);

        Alert.alert(
          "❌ Erro ao salvar planta",
          erroZona.message
        );

        return;
      }

      console.log("ZONA CRIADA ✅");
      console.log(novaZona);

      // =================================================
      // CRIAR SENSOR VINCULADO À ZONA
      // =================================================

      console.log("CRIANDO SENSOR...");

      const { data: novoSensor, error: erroSensor } =
        await supabase
          .from("sensores")
          .insert([
            {
              nome: `Sensor de Umidade - ${planta.trim()}`,
              tipo: "%",
              zona_id: novaZona.id,
            },
          ])
          .select("id, nome, tipo, zona_id")
          .single();

      if (erroSensor) {
        console.log("ERRO AO CRIAR SENSOR:");
        console.log(erroSensor);

        // Se o sensor falhar, remove a zona criada
        await supabase
          .from("zonas")
          .delete()
          .eq("id", novaZona.id);

        Alert.alert(
          "❌ Erro ao criar sensor",
          erroSensor.message
        );

        return;
      }

      console.log("SENSOR CRIADO ✅");
      console.log(novoSensor);

      // =================================================
      // CRIAR PRIMEIRA LEITURA
      // =================================================

      console.log("CRIANDO LEITURA INICIAL...");

      const { error: erroLeitura } =
        await supabase
          .from("leituras_iot")
          .insert([
            {
              sensor_id: novoSensor.id,
              valor: 42,
              categoria: "umidade",
            },
          ]);

      if (erroLeitura) {
        console.log(
          "AVISO: NÃO FOI POSSÍVEL CRIAR LEITURA INICIAL"
        );

        console.log(erroLeitura);
      } else {
        console.log("LEITURA INICIAL CRIADA ✅");
      }

      // =================================================
      // SUCESSO
      // =================================================

      Alert.alert(
        "🌱 Planta cadastrada!",
        `${planta} foi adicionada ao IrrigaTech e salva no Supabase.`,
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );

    } catch (error: any) {
      console.log("ERRO AO SALVAR PLANTA:");
      console.log(error);

      Alert.alert(
        "❌ Erro",
        error?.message ||
          "Não foi possível salvar a planta."
      );
    } finally {
      setSalvando(false);
    }
  }

  // =====================================================
  // TELA
  // =====================================================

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

          <View style={styles.iconBox}>
            <MaterialCommunityIcons
              name="sprout"
              size={38}
              color="#4CAF50"
            />
          </View>

          <Text style={styles.title}>
            {idEditar
              ? "Editar planta"
              : "Cadastrar planta"}
          </Text>

          <Text style={styles.subtitle}>
            {idEditar
              ? "Atualize as informações do seu cultivo"
              : "Adicione sua planta ao IrrigaTech"}
          </Text>

        </View>

        {/* ESCOLHA */}

        <Text style={styles.label}>
          🌱 Escolha sua planta
        </Text>

        <View style={styles.plantasGrid}>
          {plantas.map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.plantaButton,
                planta === item &&
                  styles.plantaButtonSelected,
              ]}
              onPress={() => setPlanta(item)}
            >

              <MaterialCommunityIcons
                name="leaf"
                size={19}
                color={
                  planta === item
                    ? "#FFFFFF"
                    : "#4CAF50"
                }
              />

              <Text
                style={[
                  styles.plantaText,
                  planta === item &&
                    styles.plantaTextSelected,
                ]}
              >
                {item}
              </Text>

            </TouchableOpacity>
          ))}
        </View>

        {/* OUTRA */}

        <Text style={styles.label}>
          ✏️ Ou escreva o nome
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Ex.: Roseira"
          placeholderTextColor="#687468"
          value={planta}
          onChangeText={setPlanta}
        />

        {/* LOCAL */}

        <Text style={styles.label}>
          🏡 Onde está sua planta?
        </Text>

        <View style={styles.optionRow}>

          <TouchableOpacity
            style={[
              styles.option,
              tipoLocal === "horta" &&
                styles.optionSelected,
            ]}
            onPress={() => setTipoLocal("horta")}
          >

            <MaterialCommunityIcons
              name="home-group"
              size={28}
              color="#4CAF50"
            />

            <Text style={styles.optionTitle}>
              Horta
            </Text>

            <Text style={styles.optionDescription}>
              Várias plantas
            </Text>

          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.option,
              tipoLocal === "individual" &&
                styles.optionSelected,
            ]}
            onPress={() =>
              setTipoLocal("individual")
            }
          >

            <MaterialCommunityIcons
              name="flower"
              size={28}
              color="#4CAF50"
            />

            <Text style={styles.optionTitle}>
              Individual
            </Text>

            <Text style={styles.optionDescription}>
              Uma planta
            </Text>

          </TouchableOpacity>

        </View>

        {/* FREQUÊNCIA */}

        <Text style={styles.label}>
          💧 Frequência de irrigação
        </Text>

        <View style={styles.frequencyContainer}>

          {[
            "1 vez ao dia",
            "2 vezes ao dia",
            "3 vezes por semana",
            "1 vez por semana",
          ].map((item) => (

            <TouchableOpacity
              key={item}
              style={[
                styles.frequencyButton,
                frequencia === item &&
                  styles.frequencySelected,
              ]}
              onPress={() => setFrequencia(item)}
            >

              <MaterialCommunityIcons
                name="water"
                size={18}
                color="#4CAF50"
              />

              <Text style={styles.frequencyText}>
                {item}
              </Text>

              {frequencia === item && (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={20}
                  color="#4CAF50"
                />
              )}

            </TouchableOpacity>

          ))}

        </View>

        {/* RESUMO */}

        {planta.trim() && (
          <View style={styles.previewCard}>

            <View style={styles.previewIcon}>
              <MaterialCommunityIcons
                name="sprout"
                size={28}
                color="#4CAF50"
              />
            </View>

            <View style={styles.previewInfo}>

              <Text style={styles.previewLabel}>
                PRÉVIA DO CULTIVO
              </Text>

              <Text style={styles.previewName}>
                {planta.trim()}
              </Text>

              <Text style={styles.previewDetails}>
                {tipoLocal
                  ? tipoLocal === "horta"
                    ? "🌿 Horta"
                    : "🌱 Individual"
                  : "🏡 Tipo não selecionado"}

                {"  •  "}

                {frequencia ||
                  "💧 Frequência não selecionada"}
              </Text>

            </View>

          </View>
        )}

        {/* SALVAR */}

        <TouchableOpacity
          style={[
            styles.saveButton,
            salvando &&
              styles.saveButtonDisabled,
          ]}
          onPress={salvarPlanta}
          disabled={salvando}
          activeOpacity={0.8}
        >

          <MaterialCommunityIcons
            name={
              salvando
                ? "loading"
                : idEditar
                ? "content-save-edit"
                : "content-save"
            }
            size={23}
            color="#FFFFFF"
          />

          <Text style={styles.saveText}>
            {salvando
              ? "Salvando..."
              : idEditar
              ? "Salvar alterações"
              : "Salvar planta"}
          </Text>

        </TouchableOpacity>

        <View style={styles.bottomSpace} />

      </ScrollView>
    </SafeAreaView>
  );
}

// =====================================================
// ESTILOS
// =====================================================

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: "#071C14",
  },

  container: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 120,
  },

  backButton: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: "#102D21",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#173A2A",
  },

  header: {
    alignItems: "center",
    marginTop: 15,
    marginBottom: 25,
  },

  iconBox: {
    width: 75,
    height: 75,
    borderRadius: 24,
    backgroundColor: "#102D21",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#173A2A",
  },

  title: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "bold",
    marginTop: 12,
  },

  subtitle: {
    color: "#8FA99B",
    fontSize: 12,
    marginTop: 5,
    textAlign: "center",
  },

  label: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },

  plantasGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  plantaButton: {
    width: "48%",
    minHeight: 48,
    borderRadius: 13,
    backgroundColor: "#102D21",
    borderWidth: 1,
    borderColor: "#173A2A",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 7,
  },

  plantaButtonSelected: {
    backgroundColor: "#315F35",
    borderColor: "#4CAF50",
  },

  plantaText: {
    color: "#B5C0B5",
    fontSize: 12,
    fontWeight: "600",
  },

  plantaTextSelected: {
    color: "#FFFFFF",
  },

  input: {
    height: 52,
    backgroundColor: "#102D21",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#173A2A",
    paddingHorizontal: 15,
    color: "#FFFFFF",
    fontSize: 13,
  },

  optionRow: {
    flexDirection: "row",
    gap: 10,
  },

  option: {
    flex: 1,
    minHeight: 120,
    backgroundColor: "#102D21",
    borderRadius: 17,
    borderWidth: 1,
    borderColor: "#173A2A",
    padding: 15,
    justifyContent: "center",
    alignItems: "center",
  },

  optionSelected: {
    borderColor: "#4CAF50",
    backgroundColor: "#1B2B1B",
  },

  optionTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 8,
  },

  optionDescription: {
    color: "#718071",
    fontSize: 10,
    marginTop: 3,
  },

  frequencyContainer: {
    gap: 8,
  },

  frequencyButton: {
    minHeight: 50,
    backgroundColor: "#102D21",
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#173A2A",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  frequencySelected: {
    borderColor: "#4CAF50",
    backgroundColor: "#1B2B1B",
  },

  frequencyText: {
    flex: 1,
    color: "#DDE5DD",
    fontSize: 12,
  },

  previewCard: {
    marginTop: 22,
    backgroundColor: "#102D21",
    borderRadius: 18,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#173A2A",
  },

  previewIcon: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: "#173A2A",
    alignItems: "center",
    justifyContent: "center",
  },

  previewInfo: {
    flex: 1,
    marginLeft: 12,
  },

  previewLabel: {
    color: "#4CAF50",
    fontSize: 9,
    fontWeight: "bold",
  },

  previewName: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 3,
  },

  previewDetails: {
    color: "#8FA99B",
    fontSize: 10,
    marginTop: 4,
  },

  saveButton: {
    height: 58,
    marginTop: 25,
    borderRadius: 17,
    backgroundColor: "#4CAF50",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 9,
  },

  saveButtonDisabled: {
    opacity: 0.6,
  },

  saveText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },

  bottomSpace: {
    height: 50,
  },

});