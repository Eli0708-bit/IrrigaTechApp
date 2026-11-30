import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: "#4CAF50",
        tabBarInactiveTintColor: "#8FA99B",

        tabBarStyle: {
          position: "absolute",
          left: 12,
          right: 12,
          bottom: 20,
          height: 72,

          backgroundColor: "#102D21",
          borderTopWidth: 0,
          borderRadius: 22,

          paddingTop: 8,
          paddingBottom: 8,

          elevation: 8,
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.25,
          shadowRadius: 8,
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginBottom: 2,
        },
      }}
    >
      {/* HOME */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="home"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* PLANTAS */}
      <Tabs.Screen
        name="Planta"
        options={{
          title: "Plantas",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="sprout"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* PERFIL */}
      <Tabs.Screen
        name="perfil"
        options={{
          title: "Perfil",
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons
              name="account-circle-outline"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* ALERTA: OCULTA DO RODAPÉ */}
      <Tabs.Screen
        name="Alerta"
        options={{
          href: null,
        }}
      />

      {/* EXPLORE: OCULTA DO RODAPÉ */}
      <Tabs.Screen
        name="explore"
        options={{
          href: null,
        }}
      />

      {/* THEME: OCULTA DO RODAPÉ */}
      <Tabs.Screen
        name="theme"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
