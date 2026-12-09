import { axiosInstance } from "@/lib/axios";

export type TodoPriority = "low" | "medium" | "high";

export interface ITodo {
  _id: string;
  title: string;
  notes: string;
  priority: TodoPriority;
  dueDate?: string; // YYYY-MM-DD or ""
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TodoInput {
  title?: string;
  notes?: string;
  priority?: TodoPriority;
  dueDate?: string;
  completed?: boolean;
}

// Fetch the logged-in user's todos
export const adminFetchTodos = async (): Promise<ITodo[]> => {
  const res = await axiosInstance.get("/admin/todos");
  return res.data?.data || [];
};

// Create a todo
export const adminCreateTodo = async (payload: TodoInput & { title: string }): Promise<ITodo> => {
  const res = await axiosInstance.post("/admin/todos", payload);
  return res.data?.data;
};

// Update a todo (fields or completion)
export const adminUpdateTodo = async (id: string, payload: TodoInput): Promise<ITodo> => {
  const res = await axiosInstance.patch(`/admin/todos/${id}`, payload);
  return res.data?.data;
};

// Delete a todo
export const adminDeleteTodo = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/admin/todos/${id}`);
};

// Delete all completed todos
export const adminClearCompletedTodos = async (): Promise<void> => {
  await axiosInstance.delete("/admin/todos/completed");
};
