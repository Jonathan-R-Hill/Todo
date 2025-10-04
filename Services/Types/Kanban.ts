export type TaskStatus = "Ready" | "InProgress" | "Complete" | "Blocked";

export interface KanbanTask {
	id: string;
	title: string;
	status: TaskStatus;
	notes: string;
	createdAt: number;
}

export interface KanbanData {
	Ready: KanbanTask[];
	InProgress: KanbanTask[];
	Complete: KanbanTask[];
	Blocked: KanbanTask[];
}
