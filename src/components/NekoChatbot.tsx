import { useEffect, useRef, useState } from 'react';
import { chatbotConfig } from '../config';
import { retrieveRelevantContext, type KnowledgeChunk } from '../data/nekoKnowledge';

type NekoPose =
  | 'idle'
  | 'happy'
  | 'walk'
  | 'run'
  | 'hologram'
  | 'surprised'
  | 'angry'
  | 'sleep'
  | 'peek'
  | 'globe'
  | 'heart'
  | 'wave';

const POSE_SRC: Record<NekoPose, string> = {
  idle: '/images/neko/01_idle.png',
  happy: '/images/neko/02_happy.png',
  walk: '/images/neko/03_walk.png',
  run: '/images/neko/04_run.png',
  hologram: '/images/neko/05_hologram.png',
  surprised: '/images/neko/06_surprised.png',
  angry: '/images/neko/07_angry.png',
  sleep: '/images/neko/08_sleep.png',
  peek: '/images/neko/09_peek.png',
  globe: '/images/neko/10_globe.png',
  heart: '/images/neko/11_heart.png',
  wave: '/images/neko/12_wave.png',
};

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: string[];
  mode?: 'llm' | 'local-rag' | 'error';
}

export default function NekoChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [pose, setPose] = useState<NekoPose>('wave');
  const [statusText, setStatusText] = useState('Ready to help');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'greeting',
      role: 'assistant',
      content: chatbotConfig.greeting,
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sleepTimerRef = useRef<number | null>(null);

  // Clear any legacy client-stored API settings so no secret ever persists in localStorage
  useEffect(() => {
    try {
      localStorage.removeItem('kibo_neko_ai_settings_v1');
      localStorage.removeItem('kibo_neko_ai_settings_v2');
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Switch to sleep pose after 35s of inactivity when not loading
  useEffect(() => {
    if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    if (!isLoading) {
      sleepTimerRef.current = window.setTimeout(() => {
        setPose('sleep');
        setStatusText('Snoozing...');
      }, 35000);
    }
    return () => {
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    };
  }, [messages, isOpen, isLoading]);

  const handleOpen = () => {
    setIsOpen(true);
    setPose('wave');
    setStatusText('How can I help you?');
  };

  const buildRagContextBlock = (chunks: KnowledgeChunk[]) =>
    chunks.map((c) => `[${c.category}: ${c.title}]\n${c.content}`).join('\n\n');

  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `${Date.now()}-u`,
      role: 'user',
      content: query,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textToSend) setInput('');
    setIsLoading(true);
    setPose('hologram');
    setStatusText('Searching RAG knowledge...');

    const retrieved = retrieveRelevantContext(query, 4);
    const contextBlock = buildRagContextBlock(retrieved);
    const sourceTitles = retrieved.map((c) => c.title);

    try {
      setPose('globe');
      setStatusText('Thinking...');

      const systemMessage = `${chatbotConfig.systemPrompt}\n\n--- RETRIEVED KNOWLEDGE BASE CONTEXT ---\n${contextBlock}`;
      const apiMessages = [
        { role: 'system', content: systemMessage },
        ...nextHistory
          .filter((m) => m.id !== 'greeting')
          .slice(-8)
          .map((m) => ({ role: m.role, content: m.content })),
      ];

      const res = await fetch(chatbotConfig.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: chatbotConfig.model,
          messages: apiMessages,
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`HTTP ${res.status}: ${errBody.slice(0, 180)}`);
      }

      const data = await res.json();
      const reply =
        data?.choices?.[0]?.message?.content?.trim() ||
        'I received an empty response from the assistant.';

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-a`,
          role: 'assistant',
          content: reply,
          sources: sourceTitles,
          mode: 'llm',
        },
      ]);

      setPose(/contact|thank|hire|email|bye/i.test(query) ? 'heart' : 'happy');
      setStatusText('Ready to help');
    } catch {
      // Graceful Local RAG fallback if upstream/proxy is unavailable
      const summary = retrieved
        .slice(0, 3)
        .map((c) => `• ${c.title}: ${c.content}`)
        .join('\n\n');

      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-rag`,
          role: 'assistant',
          content: `Here is what I found in Akib's knowledge base:\n\n${summary}`,
          sources: sourceTitles,
          mode: 'local-rag',
        },
      ]);
      setPose('happy');
      setStatusText('Knowledge Base RAG');
    } finally {
      setIsLoading(false);
    }
  };

  const launcherPose: NekoPose = isOpen ? pose : pose === 'sleep' ? 'sleep' : 'peek';

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {isOpen && (
        <div
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[400px] h-[540px] max-h-[78vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl"
          style={{
            background: '#0b0914',
            border: '1px solid rgba(192, 132, 252, 0.35)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.75), 0 0 25px rgba(56, 189, 248, 0.12)',
          }}
        >
          {/* Header with Animated Neko Avatar */}
          <div
            className="px-4 py-3 flex items-center justify-between gap-2 shrink-0"
            style={{
              background: 'linear-gradient(135deg, #130f24 0%, #0d1626 100%)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 overflow-hidden"
                style={{
                  background: '#070912',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                }}
              >
                <img
                  src={POSE_SRC[pose]}
                  alt={`Neko AI ${pose}`}
                  className="w-11 h-11 object-contain neko-float"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-white">
                    {chatbotConfig.botName}
                  </span>
                  <span
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded"
                    style={{
                      background: 'rgba(34, 197, 94, 0.15)',
                      color: '#4ade80',
                    }}
                  >
                    RAG AI
                  </span>
                </div>
                <div className="font-mono text-[11px] text-cyan-300/80 truncate">{statusText}</div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMessages([{ id: 'greeting', role: 'assistant', content: chatbotConfig.greeting }]);
                  setPose('wave');
                  setStatusText('Chat cleared');
                }}
                title="Clear chat"
                className="px-2 py-1.5 rounded-lg text-xs font-mono bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
              >
                ↺
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="px-2 py-1.5 rounded-lg text-xs font-mono bg-white/5 hover:bg-white/10 text-gray-300 transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-purple-600 text-white font-sans'
                      : msg.mode === 'error'
                        ? 'bg-red-950/60 border border-red-500/40 text-red-200 font-sans'
                        : 'bg-[#161224] border border-white/10 text-gray-200 font-sans'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.sources && msg.sources.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5 max-w-[88%]">
                    {msg.sources.map((src) => (
                      <span
                        key={src}
                        className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-950/50 border border-cyan-500/25 text-cyan-300/80"
                      >
                        RAG: {src}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Suggested questions on first open */}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {chatbotConfig.suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="text-[11px] font-mono px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-purple-600/30 border border-white/10 hover:border-purple-400/50 text-gray-300 transition-colors text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {isLoading && (
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-300/80">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>{statusText}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-[#100d1c] border-t border-white/10 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Akib's projects & skills..."
              className="flex-1 bg-[#181329] border border-white/10 rounded-xl px-3.5 py-2 text-xs font-sans text-white placeholder-gray-500 focus:outline-none focus:border-purple-400"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-3.5 py-2 rounded-xl bg-[#d4a574] hover:opacity-90 disabled:opacity-40 text-[#050505] font-mono text-xs font-semibold transition-opacity"
            >
              Send
            </button>
          </form>
        </div>
      )}

      {/* Floating Neko Launcher */}
      <div className="flex items-center gap-2.5">
        {!isOpen && (
          <button
            type="button"
            onClick={handleOpen}
            className="hidden sm:block px-3.5 py-2 rounded-xl font-mono text-xs text-white shadow-lg transition-transform hover:scale-[1.03]"
            style={{
              background: '#130f22',
              border: '1px solid rgba(56, 189, 248, 0.4)',
            }}
          >
            {chatbotConfig.greeting}
          </button>
        )}

        <button
          type="button"
          onClick={() => (isOpen ? setIsOpen(false) : handleOpen())}
          aria-label="Toggle Neko AI Assistant"
          className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl transition-transform hover:scale-105 overflow-hidden"
          style={{
            background: 'radial-gradient(circle at center, #141c2e 0%, #090812 100%)',
            border: '1px solid rgba(56, 189, 248, 0.5)',
            boxShadow: '0 8px 30px rgba(56, 189, 248, 0.22)',
          }}
        >
          <img
            src={POSE_SRC[launcherPose]}
            alt="Neko AI"
            className="w-14 h-14 object-contain neko-float"
          />
        </button>
      </div>

      <style>{`
        @keyframes nekoFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        .neko-float {
          animation: nekoFloat 2.6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
