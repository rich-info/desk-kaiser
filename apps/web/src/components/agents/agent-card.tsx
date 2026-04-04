import { Card, CardHeader, CardTitle, CardDescription, CardContent, Badge, Button } from "@desk-kaiser/ui";
import { Bot, Play } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface AgentCardProps {
  name: string;
  description: string;
  type: string;
  version: string;
  status?: string;
  onRun?: () => void;
}

export function AgentCard({ name, description, type, version, status = "idle", onRun }: AgentCardProps) {
  const navigate = useNavigate();
  const statusColors: Record<string, string> = {
    idle: "bg-gray-100 text-gray-800",
    running: "bg-green-100 text-green-800",
    error: "bg-red-100 text-red-800",
    completed: "bg-blue-100 text-blue-800",
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{name}</CardTitle>
              <CardDescription>{type} v{version}</CardDescription>
            </div>
          </div>
          <Badge className={statusColors[status] ?? statusColors.idle}>{status}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="mb-4 text-sm text-muted-foreground">{description}</p>
        <Button size="sm" onClick={onRun ?? (() => navigate(`/chat/${type}`))}>
          <Play className="mr-2 h-4 w-4" />
          Ausfuehren
        </Button>
      </CardContent>
    </Card>
  );
}
