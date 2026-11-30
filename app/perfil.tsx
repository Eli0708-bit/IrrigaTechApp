import React, { useCallback, useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect } from 'expo-router';

type Usuario = {
  nome: string;
  email: string;
  senha: string;
  tipoLocal: 'horta' | 'individual';
  planta: string;
  frequencia: string;
};

export default function PerfilScreen() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);

  const carregarDados = async () => {
    try {
      const dados = await AsyncStorage.getItem(
        '@irrigatech_usuario'
      );

      if (dados) {
        setUsuario(JSON.parse(dados));
      }
    } catch (error) {
      console.log('Erro ao carregar perfil:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      carregarDados();
    }, [])
  );

  async function apagarDados() {
    Alert.alert(
      'Apagar dados',
      'Tem certeza que deseja apagar os dados do perfil?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Apagar',
          style: 'destructive',
          onPress: async () => {
            await AsyncStorage.removeItem(
              '@irrigatech_usuario'
            );

            setUsuario(null);

            router.replace('/login');
          },
        },
      ]
    );
  }

  if (!usuario) {
    return (
      <View style={styles.empty}>
        <MaterialCommunityIcons
          name="account-alert-outline"
          size={70}
          color="#4CAF50"
        />

        <Text style={styles.emptyTitle}>
          Nenhum perfil encontrado
        </Text>

        <Text style={styles.emptyText}>
          Faça seu cadastro para começar a usar o
          IrrigaTech.
        </Text>

        <TouchableOpacity
          style={styles.mainButton}
          onPress={() => router.push('/cadastro')}
        >
          <Text style={styles.mainButtonText}>
            Criar conta
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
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

          <Text style={styles.headerTitle}>
            Meu Perfil
          </Text>

          <View style={{ width: 42 }} />
        </View>

        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {usuario.nome.charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text style={styles.name}>
            {usuario.nome}
          </Text>

          <Text style={styles.email}>
            {usuario.email}
          </Text>
        </View>

        <Text style={styles.sectionTitle}>
          👤 Dados pessoais
        </Text>

        <View style={styles.card}>
          <InfoRow
            icon="account-outline"
            title="Nome"
            value={usuario.nome}
          />

          <InfoRow
            icon="email-outline"
            title="E-mail"
            value={usuario.email}
          />
        </View>

        <Text style={styles.sectionTitle}>
          🌱 Meu cultivo
        </Text>

        <View style={styles.card}>
          <InfoRow
            icon={
              usuario.tipoLocal === 'horta'
                ? 'flower'
                : 'sprout'
            }
            title="Tipo de cultivo"
            value={
              usuario.tipoLocal === 'horta'
                ? 'Horta'
                : 'Planta individual'
            }
          />

          <InfoRow
            icon="leaf"
            title="Planta escolhida"
            value={usuario.planta}
          />

          <InfoRow
            icon="water"
            title="Frequência"
            value={usuario.frequencia}
          />
        </View>

        <Text style={styles.sectionTitle}>
          📊 Resumo
        </Text>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <MaterialCommunityIcons
              name="sprout"
              size={30}
              color="#4CAF50"
            />

            <Text style={styles.summaryNumber}>
              1
            </Text>

            <Text style={styles.summaryText}>
              Planta
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <MaterialCommunityIcons
              name="access-point"
              size={30}
              color="#2196F3"
            />

            <Text style={styles.summaryNumber}>
              1
            </Text>

            <Text style={styles.summaryText}>
              Sensor
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.editButton}
          onPress={() =>
            Alert.alert(
              'Em breve',
              'A edição do perfil será adicionada na próxima etapa.'
            )
          }
        >
          <MaterialCommunityIcons
            name="pencil"
            size={21}
            color="#FFFFFF"
          />

          <Text style={styles.buttonText}>
            Editar perfil
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={apagarDados}
        >
          <MaterialCommunityIcons
            name="logout"
            size={21}
            color="#FF6666"
          />

          <Text style={styles.logoutText}>
            Apagar dados e sair
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

function InfoRow({
  icon,
  title,
  value,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <MaterialCommunityIcons
          name={icon}
          size={23}
          color="#4CAF50"
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.infoTitle}>
          {title}
        </Text>

        <Text style={styles.infoValue}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B120B',
  },

  scroll: {
    padding: 20,
    paddingBottom: 50,
  },

  empty: {
    flex: 1,
    backgroundColor: '#0B120B',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },

  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: 'bold',
    marginTop: 20,
  },

  emptyText: {
    color: '#829082',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 21,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 25,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: '#142014',
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },

  profileHeader: {
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 20,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1C321C',
    borderWidth: 2,
    borderColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: {
    color: '#4CAF50',
    fontSize: 42,
    fontWeight: 'bold',
  },

  name: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 12,
  },

  email: {
    color: '#7F8C7F',
    fontSize: 14,
    marginTop: 4,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 12,
  },

  card: {
    backgroundColor: '#142014',
    borderRadius: 20,
    padding: 17,
    borderWidth: 1,
    borderColor: '#263826',
  },

  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    gap: 13,
  },

  infoIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: '#1B2B1B',
    justifyContent: 'center',
    alignItems: 'center',
  },

  infoTitle: {
    color: '#788578',
    fontSize: 12,
  },

  infoValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 3,
  },

  summaryRow: {
    flexDirection: 'row',
    gap: 12,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: '#142014',
    borderRadius: 18,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#263826',
  },

  summaryNumber: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 7,
  },

  summaryText: {
    color: '#788578',
    fontSize: 12,
    marginTop: 2,
  },

  mainButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 14,
    marginTop: 25,
  },

  mainButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },

  editButton: {
    height: 55,
    backgroundColor: '#4CAF50',
    borderRadius: 15,
    marginTop: 25,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  logoutButton: {
    height: 55,
    borderRadius: 15,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#542727',
    backgroundColor: '#1B1111',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  logoutText: {
    color: '#FF6666',
    fontSize: 15,
    fontWeight: 'bold',
  },
});