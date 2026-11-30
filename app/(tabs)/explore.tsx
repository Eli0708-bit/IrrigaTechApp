import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from "react-native";

import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function ExploreScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Monitoramento 🌱</Text>

        <Text style={styles.subtitle}>
          Acompanhe as informações do seu sistema.
        </Text>

        <View style={styles.card}>
          <MaterialCommunityIcons
            name="water-percent"
            size={35}
            color="#4CAF50"
          />

          <Text style={styles.cardTitle}>
            Umidade do solo
          </Text>

          <Text style={styles.value}>42%</Text>

          <Text style={styles.description}>
            A umidade está dentro da faixa ideal.
          </Text>
        </View>

        <View style={styles.card}>
          <MaterialCommunityIcons
            name="thermometer"
            size={35}
            color="#4CAF50"
          />

          <Text style={styles.cardTitle}>
            Temperatura
          </Text>

          <Text style={styles.value}>25°C</Text>

          <Text style={styles.description}>
            Temperatura registrada pelo sensor.
          </Text>
        </View>

        <View style={styles.card}>
          <MaterialCommunityIcons
            name="access-point"
            size={35}
            color="#4CAF50"
          />

          <Text style={styles.cardTitle}>
            Sensor
          </Text>

          <Text style={styles.connected}>
            ● Conectado
          </Text>

          <Text style={styles.description}>
            Sensor pronto para enviar informações.
          </Text>
        </View>
      </View>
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
    paddingTop: 60,
    paddingBottom: 100,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
  },

  subtitle: {
    color: "#8FA99B",
    fontSize: 14,
    marginTop: 5,
    marginBottom: 25,
  },

  card: {
    backgroundColor: "#102D21",
    borderRadius: 20,
    padding: 22,
    marginBottom: 15,
  },

  cardTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 12,
  },

  value: {
    color: "#4CAF50",
    fontSize: 35,
    fontWeight: "bold",
    marginTop: 8,
  },

  connected: {
    color: "#4CAF50",
    fontSize: 17,
    fontWeight: "bold",
    marginTop: 10,
  },

  description: {
    color: "#8FA99B",
    fontSize: 13,
    marginTop: 5,
  },
});