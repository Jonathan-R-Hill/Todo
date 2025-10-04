import { KanbanData, KanbanTask, TaskStatus } from "./Types/Kanban";

class KanbanService {
	private data: KanbanData = {
		Ready: [
			{
				id: "1",
				title: "Design Widget Layout",
				status: "Ready",
				notes: "Need to research React Native Reanimated for drag-and-drop.",
				createdAt: Date.now() - 3600000,
			},
			{
				id: "2",
				title: "Setup Kanban Board Structure",
				status: "Ready",
				notes: "",
				createdAt: Date.now() - 1800000,
			},
		],
		InProgress: [
			{
				id: "3",
				title: "Implement Bottom Navigation Bar",
				status: "InProgress",
				notes: "Used React Navigation and Ionicons. Need to integrate theme.",
				createdAt: Date.now() - 600000,
			},
		],
		Complete: [
			{
				id: "4",
				title: "Project Planning & Tech Stack Selection",
				status: "Complete",
				notes: "Completed based on user requirements. Decided on RN/Expo/TS.",
				createdAt: Date.now() - 7200000,
			},
		],
		// --- NEW COLUMN ---
		Blocked: [
			{
				id: "5",
				title: "Implement User Authentication",
				status: "Blocked",
				notes: "Waiting for decision on which cloud service to use (Firebase vs AWS).",
				createdAt: Date.now() - 400000,
			},
		],
	};

	// --- Read Operations --- //

	public async getAllTasks(): Promise<KanbanData> {
		// TODO: call api
		await new Promise((resolve) => setTimeout(resolve, 300));

		return this.data;
	}

	// --- Write Operations ---

	public async addTask(title: string): Promise<KanbanTask> {
		const newTask: KanbanTask = {
			id: String(Date.now()),
			title,
			status: "Ready",
			notes: "",
			createdAt: Date.now(),
		};

		this.data.Ready.push(newTask);
		return newTask;
	}

	public async updateTask(id: string, updates: Partial<KanbanTask>): Promise<KanbanTask | undefined> {
		await new Promise((resolve) => setTimeout(resolve, 100));

		const newStatus = updates.status as TaskStatus;

		for (const status in this.data) {
			const currentStatus = status as TaskStatus;
			const tasks = this.data[currentStatus];
			const index = tasks.findIndex((t) => t.id === id);

			if (index !== -1) {
				const existingTask = tasks[index];

				// Remove the task from the current status array
				tasks.splice(index, 1);

				// Create the fully updated task object
				const updatedTask = {
					...existingTask,
					...updates,
					status: newStatus || existingTask.status, // Ensure status is set correctly
				};

				// Use the newStatus from updates, or the existing status if only notes were updated
				const targetStatus = newStatus || currentStatus;
				this.data[targetStatus].push(updatedTask);

				return updatedTask;
			}
		}

		return undefined; // Task not found
	}
}

export const kanbanService = new KanbanService();
