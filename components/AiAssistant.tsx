"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Bot, Loader2, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "../context/AuthContext";
import { authFetch } from "../lib/api";

type ChatProduct = {
  _id: string;
  name: string;
  price: number;
  discountPrice: number | null;
};

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  products?: ChatProduct[];
};

type ChatResponse = {
  success?: boolean;
  reply?: string;
  products?: ChatProduct[];
};

const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_ITEMS = 6;
const MAX_PRODUCT_CHIPS = 4;
const LIMIT_MESSAGE = "AI limit reached, try later";
const ERROR_MESSAGE = "Sorry, I couldn't respond right now. Please try again.";
const WELCOME_TEXT = "Hi! Ask me about groceries, product suggestions, or meal ideas.";
const QUICK_PROMPTS = [
  "Weekly grocery list",
  "Healthy breakfast ideas",
  "Alternative for an out-of-stock item",
  "How much rice for 4 people?",
];

function displayPrice(product: ChatProduct): string {
  const price =
    product.discountPrice !== null && product.discountPrice !== undefined
      ? product.discountPrice
      : product.price;
  return price.toFixed(2);
}

export default function AiAssistant() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [waiting, setWaiting] = useState(false);
  const idRef = useRef(0);

  if (loading || !user || user.role !== "customer") {
    return null;
  }

  function nextId(): number {
    idRef.current += 1;
    return idRef.current;
  }

  function appendAssistant(text: string, products: ChatProduct[] = []): void {
    const id = nextId();
    setMessages((prev) => [
      ...prev,
      { id, role: "assistant", text, products },
    ]);
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (waiting || !trimmed || trimmed.length > MAX_MESSAGE_LENGTH) {
      return;
    }

    const history = messages.slice(-MAX_HISTORY_ITEMS);
    const userId = nextId();
    setMessages((prev) => [
      ...prev,
      { id: userId, role: "user", text: trimmed },
    ]);
    setInput("");
    setWaiting(true);

    try {
      const response = await authFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: trimmed, history }),
      });

      if (response.status === 429) {
        appendAssistant(LIMIT_MESSAGE);
        return;
      }

      if (!response.ok) {
        appendAssistant(ERROR_MESSAGE);
        return;
      }

      const data = (await response.json()) as ChatResponse;
      appendAssistant(
        typeof data.reply === "string" ? data.reply : ERROR_MESSAGE,
        Array.isArray(data.products)
          ? data.products.slice(0, MAX_PRODUCT_CHIPS)
          : [],
      );
    } catch {
      appendAssistant(ERROR_MESSAGE);
    } finally {
      setWaiting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <>
      {!open && (
        <Button
          type="button"
          size="icon"
          onClick={() => setOpen(true)}
          aria-label="Open GreenBasket AI Assistant"
          className="fixed right-5 bottom-5 z-50 size-14 rounded-full shadow-lg"
        >
          <Bot className="size-6" />
        </Button>
      )}

      {open && (
        <section
          aria-label="GreenBasket AI Assistant"
          className="fixed inset-0 z-50 flex flex-col bg-card shadow-2xl sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[540px] sm:w-[380px] sm:rounded-2xl sm:border sm:border-border"
        >
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-deepgreen">
              <Bot className="size-4 text-primary" />
              GreenBasket AI Assistant
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              aria-label="Close GreenBasket AI Assistant"
            >
              <X className="size-4" />
            </Button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            <div className="rounded-xl bg-muted px-3 py-2 text-sm text-foreground">
              {WELCOME_TEXT}
            </div>

            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((prompt) => (
                <Button
                  key={prompt}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={waiting}
                  className="h-auto whitespace-normal text-left"
                  onClick={() => void sendMessage(prompt)}
                >
                  {prompt}
                </Button>
              ))}
            </div>

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                    message.role === "user"
                      ? "bg-primary text-white"
                      : "bg-muted text-foreground"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.text}</p>
                  {message.products && message.products.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {message.products.slice(0, MAX_PRODUCT_CHIPS).map((product) => (
                        <Link
                          key={product._id}
                          href={`/shop/${product._id}`}
                          className="rounded-full border border-primary/40 bg-accent px-2.5 py-1 text-xs text-foreground hover:bg-primary/10"
                        >
                          {product.name} · {displayPrice(product)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {waiting && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  Thinking...
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border p-3"
          >
            <Input
              value={input}
              onChange={(event) =>
                setInput(event.target.value.slice(0, MAX_MESSAGE_LENGTH))
              }
              maxLength={MAX_MESSAGE_LENGTH}
              disabled={waiting}
              placeholder="Ask about groceries..."
              aria-label="Message"
            />
            <Button
              type="submit"
              size="icon"
              disabled={waiting || !input.trim()}
              aria-label="Send message"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </section>
      )}
    </>
  );
}
