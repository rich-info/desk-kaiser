import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api-client.js";
import type { Task } from "@desk-kaiser/shared";

export function useTasks() {
  return useQuery({
    queryKey: ["tasks"],
    queryFn: () => api.get<Task[]>("/tasks"),
  });
}
