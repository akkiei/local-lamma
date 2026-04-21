import { useCallback } from "react";
import { useChatStore, Message } from "@/store/chatStore";
import { useInferenceStore } from "@/store/inferenceStore";
import { useModelStore } from "@/store/modelStore";
import { runCompletion } from "@/lib/inference";

export function useChat(sessionId: string) {
  const { sessions, addMessage, appendToken, updateTitle } = useChatStore();
  const { isGenerating, isLoaded, stopFn } = useInferenceStore();
  const { models, activeModelId } = useModelStore();

  const session = sessions.find((s) => s.id === sessionId);
  const messages = session?.messages ?? [];

  const activeModel = models.find((m) => m.id === activeModelId);

  const send = useCallback(
    async (content: string) => {
      if (!isLoaded || isGenerating || !content.trim()) return;

      const userMsg: Message = {
        id: `${Date.now()}-user`,
        role: "user",
        content: content.trim(),
        createdAt: Date.now(),
      };
      addMessage(sessionId, userMsg);

      // Auto-title from first message
      if (messages.length === 0) {
        updateTitle(sessionId, content.trim().slice(0, 40));
      }

      const assistantMsg: Message = {
        id: `${Date.now()}-assistant`,
        role: "assistant",
        content: "",
        createdAt: Date.now(),
      };
      addMessage(sessionId, assistantMsg);

      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const wasStopped = await runCompletion(
        history,
        (token) => appendToken(sessionId, token),
        () => {},
      );
      if (wasStopped) {
        appendToken(sessionId, "\0INTERRUPTED");
      }
    },
    [sessionId, messages, isLoaded, isGenerating],
  );

  const stop = useCallback(() => {
    const { stopFn } = useInferenceStore.getState();
    if (stopFn) stopFn();
  }, []);

  return {
    messages,
    send,
    stop,
    isGenerating,
    isLoaded,
    activeModel,
  };
}
