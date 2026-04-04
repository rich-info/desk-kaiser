import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api-client.js";

interface AgentInfo {
  type: string;
  name: string;
  description: string;
  version: string;
}

export function useAgents() {
  return useQuery({
    queryKey: ["agents"],
    queryFn: () => api.get<AgentInfo[]>("/agents"),
  });
}
