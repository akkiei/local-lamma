import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Message = {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  createdAt: number;
};

export type ChatSession = {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
  modelId: string | null; // ← which model was used
  modelName: string | null; // ← display name
};

type ChatStore = {
  sessions: ChatSession[];
  activeId: string | null;
  createSession: (modelId?: string | null, modelName?: string | null) => string;
  setActive: (id: string) => void;
  deleteSession: (id: string) => void;
  updateTitle: (id: string, title: string) => void;
  addMessage: (sessionId: string, msg: Message) => void;
  appendToken: (sessionId: string, token: string) => void;
  clearMessages: (sessionId: string) => void;
  activeSession: () => ChatSession | undefined;
};

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      sessions: [],
      activeId: null,

      createSession: (modelId = null, modelName = null) => {
        const id = Date.now().toString();
        const session: ChatSession = {
          id,
          title: "New Chat",
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: [],
          modelId,
          modelName,
        };
        set((s) => ({ sessions: [session, ...s.sessions], activeId: id }));
        return id;
      },

      setActive: (id) => set({ activeId: id }),

      deleteSession: (id) =>
        set((s) => ({
          sessions: s.sessions.filter((s) => s.id !== id),
          activeId:
            s.activeId === id
              ? (s.sessions.find((s) => s.id !== id)?.id ?? null)
              : s.activeId,
        })),

      updateTitle: (id, title) =>
        set((s) => ({
          sessions: s.sessions.map((s) => (s.id === id ? { ...s, title } : s)),
        })),

      addMessage: (sessionId, msg) =>
        set((s) => ({
          sessions: s.sessions.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  updatedAt: Date.now(),
                  messages: [...session.messages, msg],
                }
              : session,
          ),
        })),

      appendToken: (sessionId, token) =>
        set((s) => ({
          sessions: s.sessions.map((session) => {
            if (session.id !== sessionId) return session;
            const msgs = [...session.messages];
            const last = msgs[msgs.length - 1];
            if (last?.role === "assistant") {
              msgs[msgs.length - 1] = {
                ...last,
                content: last.content + token,
              };
            }
            return { ...session, messages: msgs, updatedAt: Date.now() };
          }),
        })),

      clearMessages: (sessionId) =>
        set((s) => ({
          sessions: s.sessions.map((session) =>
            session.id === sessionId
              ? { ...session, messages: [], updatedAt: Date.now() }
              : session,
          ),
        })),

      activeSession: () => {
        const { sessions, activeId } = get();
        return sessions.find((s) => s.id === activeId);
      },
    }),
    {
      name: "chat-store",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
