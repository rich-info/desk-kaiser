import { useAgents } from "../hooks/use-agents.js";
import { AgentCard } from "../components/agents/agent-card.js";

export function DashboardPage() {
  const { data: agents, isLoading } = useAgents();

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Deine KI-Agenten auf einen Blick</p>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Lade Agenten...</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {agents?.map((agent) => (
            <AgentCard
              key={agent.type}
              name={agent.name}
              description={agent.description}
              type={agent.type}
              version={agent.version}
            />
          ))}
        </div>
      )}
    </div>
  );
}
