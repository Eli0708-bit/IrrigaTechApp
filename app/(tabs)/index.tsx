import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react";

import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { supabase } from "./../src/services/supabase";

type IconName = ComponentProps<
  typeof MaterialCommunityIcons
>["name"];

type LeituraIrrigacao = {
  id: number;
  created_at: string;
  sensor1: number | null;
  sensor2: number | null;
  sensor3: number | null;
  luminosidade: number | null;
};

export default function HomeScreen() {
  const [sensor1, setSensor1] =
    useState<number | null>(null);

  const [sensor2, setSensor2] =
    useState<number | null>(null);

  const [sensor3, setSensor3] =
    useState<number | null>(null);

  const [luminosidade, setLuminosidade] =
    useState<number | null>(null);

  const [irrigacaoAutomatica, setIrrigacaoAutomatica] =
    useState(true);

  const [irrigando, setIrrigando] =
    useState(false);

  const [supabaseConectado, setSupabaseConectado] =
    useState(false);

  const ultimaLeituraRef = useRef<{
    id: number;
    created_at: string;
  } | null>(null);

  // ==========================================
  // APLICAR LEITURA
  // ==========================================

  const aplicarLeitura = (
    leitura: LeituraIrrigacao | null
  ) => {
    if (!leitura) return;

    const dataNova = new Date(
      leitura.created_at
    ).getTime();

    if (Number.isNaN(dataNova)) {
      console.log(
        "Leitura ignorada: data inválida",
        leitura.created_at
      );
      return;
    }

    if (ultimaLeituraRef.current) {
      const dataAtual = new Date(
        ultimaLeituraRef.current.created_at
      ).getTime();

      if (!Number.isNaN(dataAtual)) {
        if (dataNova < dataAtual) {
          return;
        }

        if (
          dataNova === dataAtual &&
          leitura.id <=
            ultimaLeituraRef.current.id
        ) {
          return;
        }
      }
    }

    const valorSensor1 =
      leitura.sensor1 !== null
        ? Number(leitura.sensor1)
        : null;

    const valorSensor2 =
      leitura.sensor2 !== null
        ? Number(leitura.sensor2)
        : null;

    const valorSensor3 =
      leitura.sensor3 !== null
        ? Number(leitura.sensor3)
        : null;

    const valorLuminosidade =
      leitura.luminosidade !== null
        ? Number(leitura.luminosidade)
        : null;

    const sensor1Seguro =
      valorSensor1 !== null &&
      Number.isFinite(valorSensor1)
        ? Math.max(
            0,
            Math.min(100, valorSensor1)
          )
        : null;

    const sensor2Seguro =
      valorSensor2 !== null &&
      Number.isFinite(valorSensor2)
        ? Math.max(
            0,
            Math.min(100, valorSensor2)
          )
        : null;

    const sensor3Seguro =
      valorSensor3 !== null &&
      Number.isFinite(valorSensor3)
        ? Math.max(
            0,
            Math.min(100, valorSensor3)
          )
        : null;

    const luminosidadeSegura =
      valorLuminosidade !== null &&
      Number.isFinite(valorLuminosidade)
        ? valorLuminosidade
        : null;

    setSensor1(sensor1Seguro);
    setSensor2(sensor2Seguro);
    setSensor3(sensor3Seguro);
    setLuminosidade(luminosidadeSegura);

    ultimaLeituraRef.current = {
      id: leitura.id,
      created_at: leitura.created_at,
    };
  };

  // ==========================================
  // BUSCAR ÚLTIMA LEITURA
  // ==========================================

  const buscarUltimaLeitura = async () => {
    try {
      const { data, error } = await supabase
        .from("irrigacao")
        .select(
          "id, created_at, sensor1, sensor2, sensor3, luminosidade"
        )
        .order("created_at", {
          ascending: false,
        })
        .order("id", {
          ascending: false,
        })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.log(
          "Erro ao buscar leitura:",
          error.message
        );
        return;
      }

      if (!data) {
        setSensor1(null);
        setSensor2(null);
        setSensor3(null);
        setLuminosidade(null);

        ultimaLeituraRef.current = null;

        return;
      }

      aplicarLeitura(
        data as LeituraIrrigacao
      );
    } catch (error) {
      console.log(
        "Erro inesperado:",
        error
      );
    }
  };

  // ==========================================
  // SUPABASE
  // ==========================================

  const iniciarSupabase = async () => {
    try {
      const { error } = await supabase
        .from("irrigacao")
        .select("id")
        .limit(1);

      if (error) {
        setSupabaseConectado(false);
        return;
      }

      setSupabaseConectado(true);

      await buscarUltimaLeitura();
    } catch (error) {
      console.log(
        "Erro ao conectar ao Supabase:",
        error
      );

      setSupabaseConectado(false);
    }
  };

  useEffect(() => {
    iniciarSupabase();
  }, []);

  // ==========================================
  // REALTIME
  // ==========================================

  useEffect(() => {
    const canal = supabase
      .channel("irrigacao-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "irrigacao",
        },
        async () => {
          await buscarUltimaLeitura();
        }
      )
      .subscribe((status) => {
        console.log(
          "Status Realtime:",
          status
        );
      });

    return () => {
      supabase.removeChannel(canal);
    };
  }, []);

  // ==========================================
  // IRRIGAÇÃO AUTOMÁTICA
  // ==========================================

  useEffect(() => {
    const algumaUmidadeBaixa =
      (sensor1 !== null &&
        sensor1 <= 25) ||
      (sensor2 !== null &&
        sensor2 <= 25) ||
      (sensor3 !== null &&
        sensor3 <= 25);

    if (
      irrigacaoAutomatica &&
      algumaUmidadeBaixa &&
      !irrigando
    ) {
      setIrrigando(true);

      const timer = setTimeout(() => {
        setIrrigando(false);
      }, 2000);

      return () =>
        clearTimeout(timer);
    }
  }, [
    sensor1,
    sensor2,
    sensor3,
    irrigacaoAutomatica,
    irrigando,
  ]);

  // ==========================================
  // IRRIGAR AGORA
  // ==========================================

  const irrigarAgora = () => {
    if (irrigando) return;

    setIrrigando(true);

    setTimeout(() => {
      setIrrigando(false);
    }, 2000);
  };

  // ==========================================
  // ATUALIZAR
  // ==========================================

  const atualizarSensor = async () => {
    await buscarUltimaLeitura();
  };

  // ==========================================
  // ÍCONES
  // ==========================================

  const getHumidityIcon = (
    valor: number | null
  ): IconName => {
    if (valor === null) {
      return "water-outline";
    }

    if (valor <= 25) {
      return "water-alert";
    }

    return "water";
  };

  const getSensorColor = (
    valor: number | null
  ) => {
    if (valor === null) {
      return "#7E948A";
    }

    if (valor <= 25) {
      return "#FFB74D";
    }

    return "#63D47A";
  };

  const getLightIcon = (): IconName => {
    if (luminosidade === null) {
      return "white-balance-sunny";
    }

    if (luminosidade <= 25) {
      return "weather-night";
    }

    return "white-balance-sunny";
  };

  // ==========================================
  // STATUS DA PLANTA
  // ==========================================

  const getPlantStatus = () => {
    const algumSensorBaixo =
      (sensor1 !== null &&
        sensor1 <= 25) ||
      (sensor2 !== null &&
        sensor2 <= 25) ||
      (sensor3 !== null &&
        sensor3 <= 25);

    if (algumSensorBaixo) {
      return {
        titulo:
          "Sua planta precisa de água",

        descricao:
          "Um dos sensores identificou umidade baixa.",

        icon: "water-alert" as IconName,

        color: "#FFB74D",
      };
    }

    if (
      sensor1 === null &&
      sensor2 === null &&
      sensor3 === null
    ) {
      return {
        titulo:
          "Aguardando sensores",

        descricao:
          "As leituras aparecerão aqui automaticamente.",

        icon: "sprout-outline" as IconName,

        color: "#7E948A",
      };
    }

    return {
      titulo:
        "Sua planta está bem",

      descricao:
        "As condições atuais estão dentro do esperado.",

      icon: "sprout" as IconName,

      color: "#63D47A",
    };
  };

  const planta = getPlantStatus();

  // ==========================================
  // CLICAR NO SENSOR
  // ==========================================

  const abrirSensor = (
    nome: string,
    valor: number | null
  ) => {
    if (valor === null) {
      Alert.alert(
        nome,
        "Ainda não existe uma leitura disponível para este sensor."
      );

      return;
    }

    const status =
      valor <= 25
        ? "Umidade baixa. A planta pode precisar de irrigação."
        : "Umidade dentro da faixa monitorada.";

    Alert.alert(
      nome,
      `Leitura atual: ${valor}%\n\n${status}`
    );
  };

  // ==========================================
  // CLICAR NA LUMINOSIDADE
  // ==========================================

  const abrirLuminosidade = () => {
    if (luminosidade === null) {
      Alert.alert(
        "Luminosidade",
        "Ainda não existe uma leitura disponível."
      );

      return;
    }

    const status =
      luminosidade <= 25
        ? "Pouca luminosidade detectada."
        : "Boa luminosidade detectada.";

    Alert.alert(
      "Luminosidade",
      `Leitura atual: ${luminosidade}%\n\n${status}`
    );
  };

  // ==========================================
  // CLICAR NA PLANTA
  // ==========================================

  const abrirPlanta = () => {
    Alert.alert(
      "Status da planta",
      `${planta.titulo}\n\n${planta.descricao}`
    );
  };

  // ==========================================
  // COMPONENTE DO SENSOR
  // ==========================================

  const SensorMini = ({
    nome,
    valor,
  }: {
    nome: string;
    valor: number | null;
  }) => {
    const color =
      getSensorColor(valor);

    return (
      <TouchableOpacity
        style={styles.miniSensor}
        activeOpacity={0.7}
        onPress={() =>
          abrirSensor(nome, valor)
        }
      >
        <View
          style={[
            styles.miniSensorIcon,
            {
              backgroundColor:
                valor === null
                  ? "#18382A"
                  : `${color}18`,
            },
          ]}
        >
          <MaterialCommunityIcons
            name={getHumidityIcon(valor)}
            size={18}
            color={color}
          />
        </View>

        <View
          style={styles.miniSensorInfo}
        >
          <Text
            style={styles.miniSensorName}
          >
            {nome}
          </Text>

          <Text
            style={[
              styles.miniSensorStatus,
              {
                color,
              },
            ]}
          >
            {valor === null
              ? "Aguardando"
              : valor <= 25
              ? "Baixa"
              : "Ideal"}
          </Text>
        </View>

        <Text
          style={styles.miniSensorValue}
        >
          {valor !== null
            ? `${valor}%`
            : "--"}
        </Text>

        <MaterialCommunityIcons
          name="chevron-right"
          size={17}
          color="#587568"
          style={styles.sensorArrow}
        />
      </TouchableOpacity>
    );
  };

  // ==========================================
  // TELA
  // ==========================================

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* HEADER */}

      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.brand}>
            IRRIGATECH
          </Text>

          <Text style={styles.title}>
            Olá! 🌱
          </Text>

          <Text style={styles.subtitle}>
            Monitoramento inteligente da sua planta
          </Text>
        </View>

        <View
          style={[
            styles.connection,
            {
              backgroundColor:
                supabaseConectado
                  ? "#123D28"
                  : "#3D1717",
            },
          ]}
        >
          <View
            style={[
              styles.connectionDot,
              {
                backgroundColor:
                  supabaseConectado
                    ? "#63D47A"
                    : "#F44336",
              },
            ]}
          />

          <Text
            style={styles.connectionText}
          >
            {supabaseConectado
              ? "ONLINE"
              : "OFFLINE"}
          </Text>
        </View>
      </View>

      {/* ======================================
          CARD PRINCIPAL
          ====================================== */}

      <View style={styles.mainCard}>
        {/* PLANTA */}

        <TouchableOpacity
          style={styles.plantArea}
          activeOpacity={0.8}
          onPress={abrirPlanta}
        >
          <View
            style={[
              styles.plantCircle,
              {
                borderColor:
                  planta.color,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={planta.icon}
              size={65}
              color={planta.color}
            />
          </View>

          <Text
            style={styles.plantSmallTitle}
          >
            STATUS DA PLANTA
          </Text>

          <Text
            style={styles.plantMainTitle}
          >
            {planta.titulo}
          </Text>

          <Text
            style={styles.plantDescription}
          >
            {planta.descricao}
          </Text>

          <View
            style={styles.activeStatus}
          >
            <View
              style={[
                styles.activeDot,
                {
                  backgroundColor:
                    planta.color,
                },
              ]}
            />

            <Text
              style={styles.activeStatusText}
            >
              Monitoramento ativo
            </Text>
          </View>
        </TouchableOpacity>

        {/* SENSORES */}

        <View style={styles.sensorArea}>
          <View
            style={styles.sensorHeader}
          >
            <Text
              style={
                styles.sensorHeaderTitle
              }
            >
              Sensores
            </Text>
          </View>

          <SensorMini
            nome="Sensor 1"
            valor={sensor1}
          />

          <SensorMini
            nome="Sensor 2"
            valor={sensor2}
          />

          <SensorMini
            nome="Sensor 3"
            valor={sensor3}
          />

          {/* LUMINOSIDADE - APENAS AQUI */}

          <TouchableOpacity
            style={styles.lightMini}
            activeOpacity={0.7}
            onPress={
              abrirLuminosidade
            }
          >
            <View
              style={styles.lightMiniIcon}
            >
              <MaterialCommunityIcons
                name={getLightIcon()}
                size={18}
                color="#F5C75A"
              />
            </View>

            <View
              style={styles.miniSensorInfo}
            >
              <Text
                style={
                  styles.miniSensorName
                }
              >
                Luminosidade
              </Text>

              <Text
                style={
                  styles.lightMiniStatus
                }
              >
                {luminosidade === null
                  ? "Aguardando"
                  : luminosidade <= 25
                  ? "Pouca luz"
                  : "Boa luz"}
              </Text>
            </View>

            <Text
              style={
                styles.miniSensorValue
              }
            >
              {luminosidade !== null
                ? `${luminosidade}%`
                : "--"}
            </Text>

            <MaterialCommunityIcons
              name="chevron-right"
              size={17}
              color="#587568"
              style={styles.sensorArrow}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* ======================================
          IRRIGAR AGORA
          ====================================== */}

      <TouchableOpacity
        style={[
          styles.irrigationButton,
          irrigando &&
            styles.irrigationButtonActive,
        ]}
        onPress={irrigarAgora}
        disabled={irrigando}
        activeOpacity={0.8}
      >
        <View
          style={styles.irrigationIcon}
        >
          <MaterialCommunityIcons
            name="watering-can"
            size={24}
            color="#071C14"
          />
        </View>

        <View
          style={styles.irrigationTextArea}
        >
          <Text
            style={styles.irrigationTitle}
          >
            {irrigando
              ? "Irrigando agora"
              : "Irrigar agora"}
          </Text>

          <Text
            style={
              styles.irrigationSubtitle
            }
          >
            {irrigando
              ? "Sistema em funcionamento"
              : "Acionar irrigação manualmente"}
          </Text>
        </View>

        <MaterialCommunityIcons
          name="arrow-right"
          size={22}
          color="#071C14"
        />
      </TouchableOpacity>

      {/* ======================================
          VISÃO GERAL
          ====================================== */}

      <View
        style={styles.sectionHeader}
      >
        <View>
          <Text
            style={styles.sectionTitle}
          >
            Visão geral
          </Text>

          <Text
            style={styles.sectionSubtitle}
          >
            Controle do sistema
          </Text>
        </View>

        <View
          style={styles.liveBadge}
        >
          <View
            style={styles.liveDot}
          />

          <Text
            style={styles.liveText}
          >
            AO VIVO
          </Text>
        </View>
      </View>

      {/* IRRIGAÇÃO AUTOMÁTICA */}

      <View
        style={styles.automaticCard}
      >
        <View
          style={styles.automaticLeft}
        >
          <View
            style={styles.automaticIcon}
          >
            <MaterialCommunityIcons
              name="water-sync"
              size={23}
              color="#63D47A"
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text
              style={
                styles.automaticTitle
              }
            >
              Irrigação automática
            </Text>

            <Text
              style={
                styles.automaticSubtitle
              }
            >
              {irrigacaoAutomatica
                ? "Ativada · monitora a umidade"
                : "Desativada"}
            </Text>
          </View>
        </View>

        <Switch
          value={
            irrigacaoAutomatica
          }
          onValueChange={
            setIrrigacaoAutomatica
          }
          trackColor={{
            false: "#385248",
            true: "#2E7D4F",
          }}
          thumbColor={
            irrigacaoAutomatica
              ? "#63D47A"
              : "#A5B5AE"
          }
        />
      </View>

      {/* ATUALIZAR */}

      <TouchableOpacity
        style={styles.refreshButton}
        onPress={atualizarSensor}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons
          name="refresh"
          size={19}
          color="#FFFFFF"
        />

        <Text
          style={styles.refreshText}
        >
          Atualizar leituras
        </Text>
      </TouchableOpacity>

      {/* INFORMAÇÃO */}

      <View style={styles.infoCard}>
        <MaterialCommunityIcons
          name="information-outline"
          size={21}
          color="#63D47A"
        />

        <Text style={styles.infoText}>
          Toque nos sensores para
          visualizar a leitura atual.
          Os valores vêm diretamente do
          Supabase.
        </Text>
      </View>

      {/* ÚLTIMA LEITURA */}

      {ultimaLeituraRef.current !==
        null && (
        <Text
          style={styles.lastReading}
        >
          Última leitura #
          {ultimaLeituraRef.current.id}
        </Text>
      )}
    </ScrollView>
  );
}

// ==========================================
// ESTILOS
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071C14",
  },

  content: {
    padding: 18,
    paddingBottom: 45,
  },

  // HEADER

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },

  headerText: {
    flex: 1,
    paddingRight: 10,
  },

  brand: {
    color: "#63D47A",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 2,
    marginBottom: 6,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
  },

  subtitle: {
    color: "#8FA99B",
    fontSize: 12,
    marginTop: 5,
    lineHeight: 17,
  },

  connection: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 2,
  },

  connectionDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },

  connectionText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "800",
  },

  // CARD PRINCIPAL

  mainCard: {
    backgroundColor: "#102B20",
    borderRadius: 28,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#1C4935",
    flexDirection: "row",
    minHeight: 285,
    overflow: "hidden",
  },

  // PLANTA

  plantArea: {
    flex: 0.95,
    paddingRight: 12,
    justifyContent: "center",
  },

  plantCircle: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: "#173A2A",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    marginBottom: 15,
  },

  plantSmallTitle: {
    color: "#6F8C7D",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.1,
  },

  plantMainTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    marginTop: 5,
    lineHeight: 20,
  },

  plantDescription: {
    color: "#8FA99B",
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
  },

  activeStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 13,
  },

  activeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },

  activeStatusText: {
    color: "#B9CFC2",
    fontSize: 9,
    fontWeight: "600",
  },

  // SENSORES

  sensorArea: {
    flex: 1.05,
    paddingLeft: 9,
    justifyContent: "center",
  },

  sensorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },

  sensorHeaderTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  miniSensor: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#1A3B2C",
  },

  miniSensorIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#173A2A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  miniSensorInfo: {
    flex: 1,
    minWidth: 0,
  },

  miniSensorName: {
    color: "#FFFFFF",
    fontSize: 10.5,
    fontWeight: "700",
  },

  miniSensorStatus: {
    fontSize: 8.5,
    marginTop: 2,
  },

  miniSensorValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    marginLeft: 4,
  },

  sensorArrow: {
    marginLeft: 4,
  },

  // LUMINOSIDADE

  lightMini: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 8,
  },

  lightMiniIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#2E2C1B",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  lightMiniStatus: {
    color: "#8FA99B",
    fontSize: 8.5,
    marginTop: 2,
  },

  // IRRIGAÇÃO

  irrigationButton: {
    backgroundColor: "#63D47A",
    borderRadius: 20,
    padding: 14,
    marginBottom: 25,
    flexDirection: "row",
    alignItems: "center",
  },

  irrigationButtonActive: {
    backgroundColor: "#4CAF50",
  },

  irrigationIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#B8E8C0",
    justifyContent: "center",
    alignItems: "center",
  },

  irrigationTextArea: {
    flex: 1,
    marginLeft: 12,
  },

  irrigationTitle: {
    color: "#071C14",
    fontSize: 16,
    fontWeight: "800",
  },

  irrigationSubtitle: {
    color: "#1C4C2C",
    fontSize: 10.5,
    marginTop: 3,
  },

  // VISÃO GERAL

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 11,
  },

  sectionTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
  },

  sectionSubtitle: {
    color: "#6F8C7D",
    fontSize: 10.5,
    marginTop: 3,
  },

  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#102B20",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 12,
  },

  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#63D47A",
    marginRight: 5,
  },

  liveText: {
    color: "#63D47A",
    fontSize: 8,
    fontWeight: "800",
  },

  // AUTOMÁTICO

  automaticCard: {
    backgroundColor: "#102B20",
    borderRadius: 20,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#173A2A",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  automaticLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  automaticIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#173A2A",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  automaticTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  automaticSubtitle: {
    color: "#8FA99B",
    fontSize: 10.5,
    marginTop: 3,
  },

  // ATUALIZAR

  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#173A2A",
    paddingVertical: 12,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#24553D",
  },

  refreshText: {
    color: "#FFFFFF",
    marginLeft: 7,
    fontSize: 12,
    fontWeight: "700",
  },

  // INFORMAÇÃO

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0C241A",
    borderRadius: 15,
    padding: 13,
    borderWidth: 1,
    borderColor: "#173A2A",
  },

  infoText: {
    color: "#8FA99B",
    fontSize: 10.5,
    lineHeight: 16,
    flex: 1,
    marginLeft: 9,
  },

  lastReading: {
    color: "#506C5E",
    textAlign: "center",
    fontSize: 9,
    marginTop: 10,
  },
});