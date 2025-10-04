import React, { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from "react-native";
import { kanbanService } from "../../Services/KanbanService"; // Adjust import path as needed
import { KanbanData, KanbanTask, TaskStatus } from "../../Services/Types/Kanban";

const TASK_STATUSES: TaskStatus[] = ["Blocked", "Ready", "InProgress", "Complete"];

export default function KanbanBoardScreen() {
	const [kanbanData, setKanbanData] = useState<KanbanData | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [selectedTask, setSelectedTask] = useState<KanbanTask | null>(null);

	// --- Data Fetching --- //
	const fetchTasks = useCallback(async () => {
		setIsLoading(true);
		try {
			const data = await kanbanService.getAllTasks();
			setKanbanData(data);
		} catch (error) {
			console.error("Failed to fetch tasks:", error);
		} finally {
			setIsLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchTasks();
	}, [fetchTasks]);

	// --- Helpers --- //
	const getNextStatus = (current: TaskStatus): TaskStatus => {
		if (current === "Ready") return "InProgress";
		if (current === "InProgress") return "Complete";
		return current; // Blocked and Complete don't automatically move forward
	};

	const getPrevStatus = (current: TaskStatus): TaskStatus => {
		if (current === "Complete") return "InProgress";
		if (current === "InProgress") return "Ready";
		return current; // Ready and Blocked don't move backward
	};

	// --- UI Handlers --- //
	const handleTaskPress = (task: KanbanTask) => {
		// This is where we show the side-panel notepad
		setSelectedTask(task);
	};

	const handleStatusChange = async (task: KanbanTask, newStatus: TaskStatus) => {
		if (task.status === newStatus) return;

		await kanbanService.updateTask(task.id, { status: newStatus });

		fetchTasks();
	};

	// --- Render Components ---

	const renderTask = ({ item }: { item: KanbanTask }) => (
		<TouchableOpacity style={styles.taskCard} onPress={() => handleTaskPress(item)}>
			<View style={{ flex: 1 }}>
				<Text style={styles.taskTitle}>{item.title}</Text>
			</View>

			{/* Action Buttons Container */}
			<View style={styles.buttonContainer}>
				{/* Move BACKWARD button */}
				{(item.status === "InProgress" || item.status === "Complete") && (
					<TouchableOpacity
						onPress={() => handleStatusChange(item, getPrevStatus(item.status))}
						style={[styles.actionButton, styles.backButton]}
					>
						<Text style={styles.buttonText}>{"<"}</Text>
					</TouchableOpacity>
				)}

				{/* Block/Unblock Button */}
				<TouchableOpacity
					onPress={() => handleStatusChange(item, item.status !== "Blocked" ? "Blocked" : "Ready")}
					style={[styles.actionButton, item.status === "Blocked" ? styles.unblockButton : styles.blockButton]}
				>
					<Text style={styles.buttonText}>{item.status === "Blocked" ? "Unblock" : "Block"}</Text>
				</TouchableOpacity>

				{/* Move FORWARD button */}
				{item.status !== "Complete" && item.status !== "Blocked" && (
					<TouchableOpacity
						onPress={() => handleStatusChange(item, getNextStatus(item.status))}
						style={[styles.actionButton, styles.forwardButton]}
					>
						<Text style={styles.buttonText}>{item.status === "InProgress" ? "✓" : ">"}</Text>
					</TouchableOpacity>
				)}
			</View>
		</TouchableOpacity>
	);

	const renderColumn = (status: TaskStatus) => (
		<View key={status} style={styles.column}>
			<Text style={styles.columnTitle}>{status}</Text>
			<FlatList
				data={kanbanData?.[status] || []}
				renderItem={renderTask}
				keyExtractor={(item) => item.id}
				contentContainerStyle={styles.taskList}
			/>
		</View>
	);

	if (isLoading) {
		return (
			<View style={styles.loadingContainer}>
				<Text>Loading Tasks...</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<ScrollView horizontal contentContainerStyle={styles.boardContainer}>
				{TASK_STATUSES.map(renderColumn)}
			</ScrollView>

			{/* TODO: Task Details / Notepad Side Panel */}
			{selectedTask && (
				<View style={styles.sidePanel}>
					<Text style={styles.panelTitle}>Notes for: {selectedTask.title}</Text>
					<Text style={styles.panelNotes}>{selectedTask.notes || "No notes yet."}</Text>
					<TouchableOpacity onPress={() => setSelectedTask(null)} style={styles.closeButton}>
						<Text style={styles.closeButtonText}>Close</Text>
					</TouchableOpacity>
				</View>
			)}
		</View>
	);
}

// --- Styles --- //

const styles = StyleSheet.create({
	container: {
		flex: 1,
		paddingTop: 50, // To account for the status bar
	},
	loadingContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},
	boardContainer: {
		flexDirection: "row",
		padding: 10,
	},
	column: {
		width: 350,
		marginHorizontal: 10,
		backgroundColor: "#f0f0f0",
		borderRadius: 8,
		padding: 10,
		minHeight: "100%",
	},
	columnTitle: {
		fontSize: 22,
		fontWeight: "bold",
		marginBottom: 10,
		textAlign: "center",
		color: "#333",
	},
	taskList: {},
	taskCard: {
		backgroundColor: "white",
		padding: 15,
		borderRadius: 6,
		marginBottom: 10,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		elevation: 2, // Android shadow
		shadowColor: "#000", // iOS shadow
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.1,
		shadowRadius: 1.5,
	},
	taskTitle: {
		fontSize: 16,
		marginRight: 10,
	},
	buttonContainer: {
		flexDirection: "row",
		alignItems: "center",
	},
	actionButton: {
		padding: 6,
		borderRadius: 4,
		marginLeft: 5,
		minWidth: 28,
		alignItems: "center",
		justifyContent: "center",
	},
	buttonText: {
		color: "white",
		fontSize: 12,
		fontWeight: "bold",
	},
	forwardButton: {
		backgroundColor: "#007AFF",
	},
	backButton: {
		backgroundColor: "#FF9500",
	},
	blockButton: {
		backgroundColor: "#FF3B30",
	},
	unblockButton: {
		backgroundColor: "#34C759",
	},
	moveButton: {
		backgroundColor: "#007AFF",
		paddingVertical: 5,
		paddingHorizontal: 10,
		borderRadius: 4,
	},
	moveButtonText: {
		color: "white",
		fontSize: 12,
	},

	// --- Side Panel (Notepad) Styles --- //
	sidePanel: {
		position: "absolute",
		right: 0,
		top: 0,
		bottom: 0,
		width: 500,
		backgroundColor: "white",
		padding: 20,
		borderLeftWidth: 1,
		borderLeftColor: "#ccc",
		zIndex: 10,
		elevation: 10,
	},
	panelTitle: {
		fontSize: 18,
		fontWeight: "bold",
		marginBottom: 15,
	},
	panelNotes: {
		fontSize: 16,
		flex: 1,
	},
	closeButton: {
		marginTop: 20,
		padding: 10,
		backgroundColor: "#ccc",
		borderRadius: 5,
		alignItems: "center",
	},
	closeButtonText: {
		fontWeight: "bold",
	},
});
