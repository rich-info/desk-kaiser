import { useTasks } from "../hooks/use-tasks.js";
import { Card, CardHeader, CardTitle, CardContent, Badge } from "@desk-kaiser/ui";

export function TasksPage() {
  const { data: tasks, isLoading } = useTasks();

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold tracking-tight">Aufgaben</h2>
        <p className="text-muted-foreground">Alle Aufgaben deiner Agenten</p>
      </div>

      {isLoading ? (
        <p>Lade...</p>
      ) : tasks?.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Keine Aufgaben vorhanden. Starte einen Agenten um Aufgaben zu erstellen.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {tasks?.map((task) => (
            <Card key={task.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{task.title}</CardTitle>
                  <Badge variant={task.status === "completed" ? "default" : "secondary"}>
                    {task.status}
                  </Badge>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
