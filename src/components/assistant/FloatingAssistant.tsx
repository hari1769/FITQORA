"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useSession } from "@/context/SessionContext";
import { assistantService } from "@/services/assistantService";

interface ChatMessage {
  id: string;
  sender: "user" | "assistant" | "error";
  text: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

const SUGGESTED_QUESTIONS = [
  "How do I choose a workout program?",
  "How do I book a trainer session?",
  "Where can I find fitness gear?",
  "How do I update my FITQORA profile?",
];

const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: "welcome",
  sender: "assistant",
  text: "Hi! I am the FITQORA Assistant. Ask me about workouts, trainers, products, or navigating FITQORA.",
};

export function FloatingAssistant() {
  const { currentUser } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_ASSISTANT_MESSAGE]);
  const [sending, setSending] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    } else {
      setVoiceStatus(null);
      if (wasOpenRef.current) {
        launcherRef.current?.focus();
      }
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  }, []);

  const submitQuestion = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || sending) return;
      setVoiceStatus(null);

      if (!currentUser) {
        setMessages((prev) => [
          ...prev,
          { id: `u_${Date.now()}`, sender: "user", text: trimmed },
          {
            id: `e_${Date.now() + 1}`,
            sender: "error",
            text: "Please log in first to ask the FITQORA Assistant.",
          },
        ]);
        setQuestion("");
        return;
      }

      const userMsgId = `u_${Date.now()}`;
      setMessages((prev) => [...prev, { id: userMsgId, sender: "user", text: trimmed }]);
      setQuestion("");
      setSending(true);

      const res = await assistantService.sendMessage(trimmed);
      setSending(false);

      if (!res.ok || !res.data) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e_${Date.now() + 1}`,
            sender: "error",
            text: res.error || "Unable to reach FITQORA Assistant right now.",
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: res.data!.id,
          sender: "assistant",
          text: res.data!.answer,
        },
      ]);
    },
    [currentUser, sending]
  );

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitQuestion(question);
  };

  const handleVoiceToggle = () => {
    setVoiceStatus(null);

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const speechWindow = window as WindowWithSpeech;
    const SpeechRecognitionCtor =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setVoiceStatus(
        "Voice input is not supported in this browser. Please type your question instead."
      );
      return;
    }

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = "en-US";
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      let receivedFinal = false;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceStatus("Listening... speak your FITQORA question.");
      };

      recognition.onresult = (event) => {
        const parts: string[] = [];
        let isFinal = false;
        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          if (result && result[0]?.transcript) {
            parts.push(result[0].transcript);
          }
          if (result?.isFinal) {
            isFinal = true;
          }
        }
        const transcript = parts.join(" ").trim();
        if (transcript) {
          setQuestion(transcript);
        }
        if (isFinal && transcript) {
          receivedFinal = true;
          setIsListening(false);
          setVoiceStatus(null);
          void submitQuestion(transcript);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        const code = event?.error;
        if (code === "not-allowed" || code === "service-not-allowed") {
          setVoiceStatus(
            "Microphone access was blocked. Allow microphone permission or type your question."
          );
        } else if (code === "no-speech") {
          setVoiceStatus("No speech detected. Try again or type your question.");
        } else {
          setVoiceStatus(
            "Voice input could not start in this browser. Please type your question instead."
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        if (!receivedFinal) {
          setVoiceStatus((prev) =>
            prev?.startsWith("Listening") ? null : prev
          );
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceStatus(
        "Voice input is not supported in this browser. Please type your question instead."
      );
    }
  };

  const handleReadAloud = (msg: ChatMessage) => {
    setVoiceStatus(null);
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof window.SpeechSynthesisUtterance !== "function"
    ) {
      setVoiceStatus("Read-aloud is not supported in this browser.");
      return;
    }

    if (speakingMessageId === msg.id) {
      stopSpeech();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(msg.text);
    const startedAt = Date.now();
    let started = false;
    utterance.onstart = () => {
      started = true;
    };
    utterance.onend = () => {
      setSpeakingMessageId(null);
      if (!started && Date.now() - startedAt < 150) {
        setVoiceStatus("Read-aloud is not available in this browser.");
      }
    };
    utterance.onerror = (event) => {
      setSpeakingMessageId(null);
      if (event?.error !== "interrupted" && event?.error !== "canceled") {
        setVoiceStatus("Read-aloud is not available in this browser.");
      }
    };
    setSpeakingMessageId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <>
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-controls="fitqora-assistant-panel"
        aria-label={
          isOpen ? "Close FITQORA Assistant" : "Open FITQORA Assistant"
        }
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-[#FF8A00]/60 bg-[#FF8A00] px-4 py-2.5 text-xs font-bold text-[#080B16] shadow-[0_10px_28px_rgba(255,138,0,0.3)] transition-transform hover:scale-[1.02] hover:bg-[#FF9D16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF5E8] cursor-pointer sm:bottom-5 sm:right-5"
      >
        <MessageCircle className="h-4 w-4" />
        <span>AI Helper</span>
      </button>

      {isOpen && (
        <section
          id="fitqora-assistant-panel"
          role="dialog"
          aria-modal="false"
          aria-label="FITQORA AI Assistant"
          className="fixed inset-x-3 bottom-20 z-50 flex max-h-[75vh] flex-col overflow-hidden rounded-2xl border border-[#FFF5E8]/15 bg-[#101522] shadow-[0_20px_50px_rgba(0,0,0,0.6)] sm:inset-x-auto sm:right-5 sm:bottom-20 sm:w-[390px]"
        >
          <div className="flex items-center justify-between border-b border-[#FFF5E8]/10 bg-[#080B16] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#FF8A00]/40 bg-[#FF8A00]/15 text-[#FF8A00]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-xs font-bold tracking-tight text-[#FFF5E8]">
                  FITQORA Assistant
                </h2>
                <p className="text-[10px] text-[#B8B0A8]">
                  Workouts, trainers &amp; platform guide
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close FITQORA Assistant"
              className="rounded-lg p-1.5 text-[#B8B0A8] transition-colors hover:bg-[#29232A] hover:text-[#FFF5E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A00] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            role="log"
            aria-label="Assistant messages"
            aria-live="polite"
            aria-relevant="additions"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-[#FF8A00] font-medium text-[#080B16]"
                      : msg.sender === "error"
                        ? "border border-rose-500/40 bg-rose-500/10 text-rose-200"
                        : "border border-[#FFF5E8]/10 bg-[#29232A] text-[#FFF5E8]"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>

                {msg.sender === "assistant" && (
                  <button
                    type="button"
                    onClick={() => handleReadAloud(msg)}
                    aria-label={
                      speakingMessageId === msg.id
                        ? "Stop reading answer"
                        : "Read answer aloud"
                    }
                    aria-pressed={speakingMessageId === msg.id}
                    className="mt-1 inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium text-[#B8B0A8] transition-colors hover:bg-[#29232A] hover:text-[#FF9D16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A00] cursor-pointer"
                  >
                    {speakingMessageId === msg.id ? (
                      <>
                        <VolumeX className="h-3 w-3 text-[#FF8A00]" />
                        <span>Stop reading</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3 w-3 text-[#FF8A00]" />
                        <span>Read aloud</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-xl border border-[#FFF5E8]/10 bg-[#29232A] px-3.5 py-2 text-xs text-[#B8B0A8]">
                  Thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="border-t border-[#FFF5E8]/10 bg-[#080B16]/70 px-3 py-2">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#B8B0A8]">
              Suggested questions
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_QUESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={sending}
                  onClick={() => void submitQuestion(prompt)}
                  className="rounded-lg border border-[#FFF5E8]/12 bg-[#29232A] px-2.5 py-1 text-left text-[11px] text-[#FFF5E8] transition-colors hover:border-[#FF8A00]/60 hover:text-[#FF9D16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A00] disabled:opacity-50 cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {!currentUser && (
            <div className="border-t border-[#FFF5E8]/10 bg-[#29232A]/70 px-3 py-2 text-[11px] text-[#B8B0A8]">
              <span>Sign in to get personalized AI responses. </span>
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="font-semibold text-[#FF8A00] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A00]"
              >
                Log in
              </Link>
            </div>
          )}

          {voiceStatus && (
            <p
              role="status"
              aria-live="polite"
              className="border-t border-[#FFF5E8]/10 bg-[#29232A] px-3 py-2 text-[11px] text-[#FF9D16]"
            >
              {voiceStatus}
            </p>
          )}

          <form
            onSubmit={handleFormSubmit}
            className="flex items-center gap-2 border-t border-[#FFF5E8]/10 bg-[#080B16] p-3"
          >
            <button
              type="button"
              onClick={handleVoiceToggle}
              aria-label={isListening ? "Stop voice input" : "Start voice input"}
              aria-pressed={isListening}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A00] cursor-pointer ${
                isListening
                  ? "border-[#FF8A00] bg-[#FF8A00] text-[#080B16]"
                  : "border-[#FFF5E8]/15 bg-[#29232A] text-[#FFF5E8] hover:border-[#FF8A00]/60"
              }`}
            >
              {isListening ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>

            <input
              ref={inputRef}
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask FITQORA Assistant..."
              aria-label="Ask FITQORA Assistant"
              maxLength={1000}
              className="min-w-0 flex-1 rounded-lg border border-[#FFF5E8]/15 bg-[#392F30] px-3 py-2 text-xs text-[#FFF5E8] placeholder-[#B8B0A8]/70 outline-none focus:border-[#FF8A00] focus-visible:ring-2 focus-visible:ring-[#FF8A00]"
            />

            <button
              type="submit"
              disabled={sending || !question.trim()}
              aria-label="Send question"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF8A00] text-[#080B16] transition-colors hover:bg-[#FF9D16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFF5E8] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
