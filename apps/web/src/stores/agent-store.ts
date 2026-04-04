import { create } from "zustand";

interface AgentInfo {
  type: string;
  name: string;
  description: string;
  version: string;
}

interface AgentStoreState {
  agents: AgentInfo[];
  setAgents: (agents: AgentInfo[]) => void;
  activeAgentType: string | null;
  setActiveAgent: (type: string | null) => void;
}

export const useAgentStore = create<AgentStoreState>()((set) => ({
  agents: [],
  setAgents: (agents) => set({ agents }),
  activeAgentType: null,
  setActiveAgent: (type) => set({ activeAgentType: type }),
}));
