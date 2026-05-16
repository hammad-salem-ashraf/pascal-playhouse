import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState, useRef, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;

export default function Tutor() {
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: `${SUPABASE_URL}/functions/v1/math-tutor`,
      fetch: async (url, init) => {
        const { data } = await supabase.auth.getSession();
        const headers = new Headers(init?.headers);
        if (data.session?.access_token) {
          headers.set("Authorization", `Bearer ${data.session.access_token}`);
        }
        return fetch(url, { ...init, headers });
      },
    }),
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || status === "streaming" || status === "submitted") return;
    sendMessage({ text: input.trim() });
    setInput("");
  };

  const suggestions = [
    "Explain why C(n,r) = C(n,n−r) geometrically.",
    "Why does naive recursion blow up for nCr?",
    "Prove the hockey stick identity.",
    "How does Pascal's Triangle relate to the binomial distribution?",
  ];

  return (
    <section className="max-w-3xl mx-auto px-6 py-12 flex flex-col h-[calc(100vh-3.5rem-1px)]">
      <header className="mb-6">
        <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
          AI Math Tutor
        </span>
        <h1 className="text-3xl font-medium tracking-tight mt-2">
          Ask anything about combinatorics
        </h1>
      </header>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-6 pb-4 pr-2"
      >
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-zinc-500">Try one of these:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage({ text: s })}
                  className="text-left text-sm bg-white ring-1 ring-black/5 rounded-lg px-4 py-3 hover:bg-zinc-50"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m) => {
          const text = m.parts
            .map((p) => (p.type === "text" ? p.text : ""))
            .join("");
          if (m.role === "user") {
            return (
              <div key={m.id} className="flex justify-end">
                <div className="bg-zinc-900 text-zinc-50 rounded-2xl rounded-br-sm px-4 py-2 max-w-[80%] text-sm whitespace-pre-wrap">
                  {text}
                </div>
              </div>
            );
          }
          return (
            <div key={m.id} className="text-zinc-800 leading-relaxed whitespace-pre-wrap text-[15px]">
              {text}
            </div>
          );
        })}

        {status === "submitted" && (
          <p className="text-sm text-zinc-400 font-mono">Thinking…</p>
        )}
        {error && (
          <p className="text-sm text-red-600">
            {error.message ?? "Tutor request failed"}
          </p>
        )}
      </div>

      <form onSubmit={submit} className="border-t border-zinc-200 pt-4">
        <div className="flex gap-2 items-end">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(e);
              }
            }}
            rows={2}
            placeholder="Ask about Pascal's Triangle, nCr, probability…"
            className="flex-1 bg-white border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-emerald-500 outline-none resize-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || status === "streaming" || status === "submitted"}
            className="bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-40 self-stretch"
          >
            Send
          </button>
        </div>
      </form>
    </section>
  );
}
