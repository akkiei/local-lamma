import { useCallback } from "react";
import { useChatStore, Message } from "@/store/chatStore";
import { useInferenceStore } from "@/store/inferenceStore";
import { runCompletion } from "@/lib/inference";

export function useChat(sessionId: string) {
  const { sessions, addMessage, appendToken, updateTitle } = useChatStore();
  const { isGenerating, isLoaded, stopFn } = useInferenceStore();

  const session = sessions.find((s) => s.id === sessionId);
  const messages = session?.messages ?? [];

  const send = useCallback(
    async (content: string) => {
      if (!isLoaded || isGenerating || !content.trim()) return;

      // Add user message
      const userMsg: Message = {
        id: `${Date.now()}-user`,
        role: "user",
        content: content.trim(),
        createdAt: Date.now(),
      };
      addMessage(sessionId, userMsg);

      // Auto-title session from first message
      if (messages.length === 0) {
        updateTitle(sessionId, content.trim().slice(0, 40));
      }

      // Add empty assistant message — tokens stream into it
      const assistantMsg: Message = {
        id: `${Date.now()}-assistant`,
        role: "assistant",
        content: "",
        createdAt: Date.now(),
      };
      addMessage(sessionId, assistantMsg);

      // Build context from history
      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      await runCompletion(
        history,
        (token) => appendToken(sessionId, token),
        () => {},
      );
    },
    [sessionId, messages, isLoaded, isGenerating],
  );

  const stop = useCallback(() => {
    stopFn?.();
  }, [stopFn]);

  return { messages, send, stop, isGenerating, isLoaded };
}
