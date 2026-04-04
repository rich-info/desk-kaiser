import { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button, Input, Card, CardContent, Badge } from "@desk-kaiser/ui";
import { Send, Bot, User, Loader2, ArrowLeft } from "lucide-react";
import { streamSSE, api } from "../lib/api-client.js";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: Date;
}

const agentLabels: Record<string, { name: string; emoji: string }> = {
  "mail-kaiser": { name: "Mail Kaiser", emoji: "📧" },
  "desk-planner": { name: "Termin Kaiser", emoji: "📅" },
  reporting: { name: "Bericht Kaiser", emoji: "📊" },
};

export function ChatPage() {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [providerWarning, setProviderWarning] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const agentInfo = agentLabels[type ?? ""] ?? { name: "Agent", emoji: "🤖" };

  useEffect(() => {
    // Check LLM provider for data warning
    const aiProvider = (typeof process !== "undefined" && process.env?.AI_PROVIDER) || null;
    if (aiProvider === "openai") {
      setProviderWarning("OpenAI (USA) — Daten verlassen deinen Rechner");
    } else if (aiProvider === "azure-openai") {
      setProviderWarning("Azure OpenAI (Cloud) — Daten werden an Microsoft gesendet");
    }
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSend() {
    if (!input.trim() || isStreaming) return;
    const userMsg: ChatMessage = { role: "user", content: input.trim(), timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsStreaming(true);

    let assistantContent = "";
    setMessages((prev) => [...prev, { role: "assistant", content: "", timestamp: new Date() }]);

    abortRef.current = streamSSE(
      `/agents/${type}/stream`,
      { message: userMsg.content },
      (event, data) => {
        if (event === "message") {
          try {
            const parsed = JSON.parse(data);
            assistantContent += parsed.content ?? "";
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "assistant",
                content: assistantContent,
                timestamp: new Date(),
              };
              return updated;
            });
          } catch {
            // ignore parse errors
          }
        }
        if (event === "error") {
          try {
            const parsed = JSON.parse(data);
            assistantContent = "Fehler: " + (parsed.error ?? "Unbekannter Fehler");
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "assistant",
                content: assistantContent,
                timestamp: new Date(),
              };
              return updated;
            });
          } catch {
            // ignore
          }
        }
      },
      () => setIsStreaming(false),
      (err) => {
        // On error, fall back to non-streaming invoke
        api
          .post<{ messages: Array<{ content: string }> }>(`/agents/${type}/invoke`, {
            message: userMsg.content,
          })
          .then((res) => {
            const content = res.messages?.map((m) => m.content).join("\n") ?? err.message;
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = { role: "assistant", content, timestamp: new Date() };
              return updated;
            });
          })
          .catch(() => {
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "assistant",
                content: "Fehler: " + err.message,
                timestamp: new Date(),
              };
              return updated;
            });
          })
          .finally(() => setIsStreaming(false));
      },
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <Button variant="ghost" size="sm" onClick={() => navigate("/agents")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <span className="text-2xl">{agentInfo.emoji}</span>
        <div>
          <h2 className="font-semibold">{agentInfo.name}</h2>
          <p className="text-xs text-muted-foreground">
            {isStreaming ? "Denkt nach..." : "Bereit"}
          </p>
        </div>
        {providerWarning && (
          <Badge className="ml-auto bg-yellow-100 text-yellow-800 text-xs">
            ⚠️ {providerWarning}
          </Badge>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
            <span className="text-6xl mb-4">{agentInfo.emoji}</span>
            <h3 className="text-lg font-medium mb-2">Hallo! Ich bin {agentInfo.name}</h3>
            <p className="max-w-md text-sm">
              {type === "mail-kaiser" && "Gib mir eine E-Mail und ich fasse sie zusammen, schlage Antworten vor oder kategorisiere sie."}
              {type === "desk-planner" && "Ich helfe dir bei der Tagesplanung, erstelle Aufgaben und optimiere deinen Kalender."}
              {type === "reporting" && "Ich erstelle Berichte, Wochenzusammenfassungen und Produktivitaetsanalysen."}
            </p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Bot className="h-4 w-4 text-primary" />
              </div>
            )}
            <Card className={`max-w-[75%] ${msg.role === "user" ? "bg-primary text-primary-foreground" : ""}`}>
              <CardContent className="p-3">
                <p className="whitespace-pre-wrap text-sm">
                  {msg.content || (isStreaming && i === messages.length - 1 ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : null)}
                </p>
              </CardContent>
            </Card>
            {msg.role === "user" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                <User className="h-4 w-4" />
              </div>
            )}
          </div>
        ))}
        <div ref={scrollRef} />
      </div>

      {/* Input */}
      <div className="border-t p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Nachricht an ${agentInfo.name}...`}
            disabled={isStreaming}
            className="flex-1"
            autoFocus
          />
          <Button type="submit" disabled={isStreaming || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
