"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatBDT } from "@/components/CatalogUI";
import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";

type ChatRole = "user" | "assistant";
type ChatMessage = {
  role: ChatRole;
  content: string;
  products?: AssistantProduct[];
};
type AssistantProduct = {
  _id: string;
  name: string;
  image: string;
  unit: string;
  price: number;
  discountPrice?: number | null;
  stock: number;
  availability: string;
  store: { _id: string; name: string };
};
type ChatRequest = {
  message: string;
  history: { role: ChatRole; content: string }[];
};
type ChatResponse = { reply: string; products: AssistantProduct[] };
type ChatError = { message: string; retryable: boolean };

const quickPrompts = [
  "Weekly shopping list",
  "Dinner for 4",
  "Alternative for an out-of-stock item",
  "Breakfast ideas",
];
const welcomeMessage =
  "Hello! I can help with groceries, meal ideas, quantities, and shopping lists. What are you planning today?";

function ProductSuggestions({ products }: { products: AssistantProduct[] }) {
  const { user } = useAuth();
  const { add } = useCart();
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      {products.map((product) => (
        <article
          key={product._id}
          className="flex min-w-0 items-center gap-3 rounded-lg border border-light-outline-variant bg-white p-2"
        >
          <Link
            href={`/shop/${product._id}`}
            className="size-14 shrink-0 overflow-hidden rounded-md bg-light-surface-container"
          >
            <img
              src={product.image}
              alt={product.name}
              className="size-full object-cover"
            />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              href={`/shop/${product._id}`}
              className="block truncate text-label-lg"
            >
              {product.name}
            </Link>
            <p className="mt-0.5 truncate text-label-md text-light-on-surface-variant">
              {formatBDT(product.discountPrice ?? product.price)} /{" "}
              {product.unit}
            </p>
            <p className="truncate text-label-md text-light-on-surface-variant">
              {product.store.name}
            </p>
          </div>
          {user?.role === "customer" ? (
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => void add(product._id)}
              className="min-h-10 shrink-0 rounded-full bg-light-primary px-3 py-2 text-label-md text-white transition-transform hover:-translate-y-0.5 hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-40"
            >
              {product.stock <= 0 ? "Sold out" : "Add to cart"}
            </button>
          ) : (
            <Link
              href={`/shop/${product._id}`}
              className="inline-flex min-h-10 shrink-0 items-center rounded-full border border-light-outline-variant px-3 py-2 text-label-md hover:bg-botanical-tint"
            >
              View product
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}

function AssistantMessages({
  messages,
  loading,
  scrollRef,
}: {
  messages: ChatMessage[];
  loading: boolean;
  scrollRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={scrollRef}
      className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
      aria-live="polite"
    >
      {messages.length === 0 && (
        <div className="flex justify-start">
          <p className="max-w-[88%] whitespace-pre-wrap rounded-xl rounded-bl-sm border border-light-outline-variant bg-light-surface-container px-4 py-3 text-body-md">
            {welcomeMessage}
          </p>
        </div>
      )}
      {messages.map((message, index) => (
        <div
          key={`${message.role}-${index}`}
          className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
        >
          <div
            className={`max-w-[92%] min-w-0 ${message.role === "user" ? "rounded-xl rounded-br-sm bg-forest-green px-4 py-3 text-white sm:max-w-[82%]" : "w-full sm:max-w-[92%]"}`}
          >
            <p
              className={`whitespace-pre-wrap break-words text-body-md ${message.role === "assistant" ? "rounded-xl rounded-bl-sm border border-light-outline-variant bg-light-surface-container px-4 py-3" : ""}`}
            >
              {message.content}
            </p>
            {message.role === "assistant" &&
              message.products &&
              message.products.length > 0 && (
                <ProductSuggestions products={message.products} />
              )}
          </div>
        </div>
      ))}
      {loading && (
        <div className="flex justify-start">
          <div className="inline-flex items-center gap-3 rounded-xl rounded-bl-sm border border-light-outline-variant bg-light-surface-container px-4 py-3">
            <span className="text-label-md text-light-on-surface-variant">
              Thinking
            </span>
            <span className="flex gap-1" aria-label="Assistant is typing">
              <i className="size-1.5 animate-bounce rounded-full bg-light-primary [animation-delay:-0.2s]" />
              <i className="size-1.5 animate-bounce rounded-full bg-light-primary [animation-delay:-0.1s]" />
              <i className="size-1.5 animate-bounce rounded-full bg-light-primary" />
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function ChatPanel({
  onClose,
  page = false,
}: {
  onClose?: () => void;
  page?: boolean;
}) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatError, setChatError] = useState<ChatError | null>(null);
  const [retryPayload, setRetryPayload] = useState<ChatRequest | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const loggedIn = Boolean(user);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading, chatError]);

  async function requestReply(payload: ChatRequest): Promise<void> {
    setLoading(true);
    setChatError(null);
    setRetryPayload(payload);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      let envelope: {
        success?: boolean;
        message?: string;
        data?: ChatResponse;
      };
      try {
        envelope = (await response.json()) as typeof envelope;
      } catch {
        envelope = {};
      }
      if (response.status === 429) {
        setChatError({
          message:
            envelope.message ||
            "The assistant is busy right now. Please try again in a moment.",
          retryable: false,
        });
        return;
      }
      if (response.status === 503) {
        setChatError({
          message: "The assistant is not available right now",
          retryable: false,
        });
        return;
      }
      if (!response.ok || !envelope.data) {
        setChatError({
          message:
            envelope.message ||
            "The assistant could not respond. Please try again.",
          retryable: false,
        });
        return;
      }
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: envelope.data?.reply ?? "",
          products: envelope.data?.products ?? [],
        },
      ]);
      setRetryPayload(null);
    } catch {
      setChatError({
        message:
          "We could not reach the assistant. Check your connection and try again.",
        retryable: true,
      });
    } finally {
      setLoading(false);
    }
  }

  function sendMessage(raw: string) {
    const message = raw.trim();
    if (!message || loading || !loggedIn) return;
    const history = messages
      .map(({ role, content }) => ({ role, content }))
      .slice(-10);
    setMessages((current) => [...current, { role: "user", content: message }]);
    setDraft("");
    void requestReply({ message, history });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    sendMessage(draft);
  }

  const panelClass = page
    ? "flex h-[min(760px,calc(100dvh-12rem))] min-h-[520px] flex-col overflow-hidden rounded-xl border border-light-outline-variant bg-white shadow-sm"
    : "fixed inset-0 z-[70] flex h-[100dvh] flex-col bg-white sm:inset-auto sm:bottom-24 sm:right-5 sm:h-[min(680px,calc(100dvh-8rem))] sm:w-[min(440px,calc(100vw-2.5rem))] sm:rounded-xl sm:border sm:border-light-outline-variant sm:shadow-2xl";

  return (
    <section
      aria-label="GreenBasket AI grocery assistant"
      className={panelClass}
    >
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest-green text-vivid-lime">
            <span className="material-symbols-outlined" aria-hidden="true">
              smart_toy
            </span>
          </span>
          <div className="min-w-0">
            <h2 className="truncate font-headline text-title-lg">
              GreenBasket Assistant
            </h2>
            <p className="text-label-md text-light-on-surface-variant">
              Grocery ideas for your home
            </p>
          </div>
        </div>
        {onClose && (
          <div className="flex shrink-0 items-center gap-1">
            <Link
              href="/assistant"
              aria-label="Open full assistant page"
              title="Open full assistant"
              className="grid size-10 place-items-center rounded-full hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                open_in_full
              </span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close assistant"
              className="grid size-10 place-items-center rounded-full hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        )}
      </header>
      {!loggedIn ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-botanical-tint text-light-primary">
            <span
              className="material-symbols-outlined text-3xl"
              aria-hidden="true"
            >
              lock
            </span>
          </span>
          <h3 className="font-headline text-headline-md">Sign in to chat</h3>
          <p className="max-w-sm text-body-md text-light-on-surface-variant">
            Sign in to get grocery suggestions and product picks from
            GreenBasket stores.
          </p>
          <Link
            href={`/login?redirect=${encodeURIComponent(pathname || "/")}`}
            className="rounded-full bg-light-primary px-6 py-3 text-label-lg text-white hover:bg-light-primary-container"
          >
            Sign in
          </Link>
        </div>
      ) : (
        <>
          <AssistantMessages
            messages={messages}
            loading={loading}
            scrollRef={scrollRef}
          />
          {chatError && (
            <div
              role="alert"
              className="mx-4 mb-2 flex items-center justify-between gap-3 rounded-lg border border-light-error/30 bg-white p-3 text-body-md text-light-error sm:mx-5"
            >
              <span>{chatError.message}</span>
              {chatError.retryable && retryPayload && (
                <button
                  type="button"
                  onClick={() => void requestReply(retryPayload)}
                  disabled={loading}
                  className="shrink-0 rounded-full border border-light-outline-variant px-3 py-2 text-label-md text-light-primary disabled:opacity-50"
                >
                  Retry
                </button>
              )}
            </div>
          )}
          <div className="flex shrink-0 gap-2 overflow-x-auto border-t border-light-outline-variant bg-white px-4 py-3 sm:flex-wrap sm:overflow-visible">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                disabled={loading}
                className="min-h-10 shrink-0 rounded-full border border-light-outline-variant px-3 py-2 text-label-md transition-colors hover:border-light-primary hover:bg-botanical-tint disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
          <form
            onSubmit={submit}
            className="flex shrink-0 items-end gap-2 border-t border-light-outline-variant bg-white p-3 sm:p-4"
          >
            <label className="sr-only" htmlFor="assistant-message">
              Message GreenBasket Assistant
            </label>
            <div className="min-w-0 flex-1">
              <textarea
                id="assistant-message"
                value={draft}
                onChange={(event) => setDraft(event.target.value.slice(0, 500))}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage(draft);
                  }
                }}
                maxLength={500}
                rows={1}
                placeholder="Ask for recipes, lists, or swaps..."
                className="max-h-28 min-h-11 w-full resize-y rounded-xl border border-light-outline-variant bg-light-surface px-4 py-3 text-body-md outline-none focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              />
              <p className="mt-1 text-right text-label-md text-light-on-surface-variant">
                {draft.length}/500
              </p>
            </div>
            <button
              type="submit"
              aria-label="Send message"
              disabled={loading || !draft.trim()}
              className="mb-5 grid size-11 shrink-0 place-items-center rounded-full bg-light-primary text-white transition-transform hover:-translate-y-0.5 hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                arrow_upward
              </span>
            </button>
          </form>
        </>
      )}
    </section>
  );
}

export function AssistantChat({
  mode = "floating",
}: {
  mode?: "floating" | "page";
}) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  if (mode === "page")
    return (
      <main className="mx-auto w-full max-w-4xl px-4 py-6 md:px-8 md:py-10">
        <ChatPanel page />
      </main>
    );
  if (pathname === "/assistant") return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close grocery assistant" : "Open grocery assistant"}
        aria-expanded={open}
        className="fixed bottom-5 right-5 z-[71] grid size-14 place-items-center rounded-full border-2 border-vivid-lime bg-forest-green text-vivid-lime shadow-xl transition-transform hover:-translate-y-0.5 hover:bg-light-primary-container"
      >
        <span
          className="material-symbols-outlined text-headline-md"
          aria-hidden="true"
        >
          {open ? "close" : "smart_toy"}
        </span>
      </button>
      {open && <ChatPanel onClose={() => setOpen(false)} />}
      {!user && !open && (
        <span className="sr-only">Sign in to use the grocery assistant</span>
      )}
    </>
  );
}
