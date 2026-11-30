import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function Alerta() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Alertas ⚠️</Text>

      <View style={styles.alertCard}>
        <View style={styles.icon}>
          <MaterialCommunityIcons
            name="water-alert"
            size={30}
            color="#FFB74D"
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.alertTitle}>
            Monitoramento ativo
          </Text>

          <Text style={styles.alertText}>
            O sistema está acompanhando a umidade do solo.
          </Text>
        </View>
      </View>

      <View style={styles.alertCard}>
        <View style={styles.icon}>
          <MaterialCommunityIcons
            name="check-circle"
            size={30}
            color="#4CAF50"
          />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.alertTitle}>
            Sistema funcionando
          </Text>

          <Text style={styles.alertText}>
            Nenhum problema encontrado no momento.
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071C14",
    padding: 20,
    paddingTop: 60,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 25,
  },

  alertCard: {
    backgroundColor: "#102D21",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#1C3D2D",
  },

  icon: {
    width: 50,
    height: 50,
    backgroundColor: "#173A2A",
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  textContainer: {
    flex: 1,
  },

  alertTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },

  alertText: {
    color: "#8FA99B",
    fontSize: 13,
    marginTop: 5,
    lineHeight: 19,
  },
});