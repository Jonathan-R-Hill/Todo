// Pages/index.ts
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";

// --- UPDATED IMPORTS based on the new structure ---
import KanbanBoardScreen from "./KanbanBoard/main";
import GeneralNotepadScreen from "./NotePad/main";

const Tab = createBottomTabNavigator();

export default function App() {
	return (
		<NavigationContainer>
			<Tab.Navigator
				initialRouteName="Kanban"
				screenOptions={({ route }) => ({
					tabBarIcon: ({ focused, color, size }) => {
						let iconName: keyof typeof Ionicons.glyphMap = "help"; // Default icon

						if (route.name === "Kanban") {
							iconName = focused ? "checkbox-sharp" : "checkbox-outline";
						} else if (route.name === "Notepad") {
							iconName = focused ? "document-text" : "document-text-outline";
						}

						return <Ionicons name={iconName} size={size} color={color} />;
					},
					tabBarActiveTintColor: "#007AFF",
					tabBarInactiveTintColor: "gray",
					headerShown: false,
				})}
			>
				<Tab.Screen name="Kanban" component={KanbanBoardScreen} options={{ title: "Tasks" }} />
				<Tab.Screen name="Notepad" component={GeneralNotepadScreen} options={{ title: "Notes" }} />
			</Tab.Navigator>
		</NavigationContainer>
	);
}
