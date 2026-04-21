import { initLlama, LlamaContext } from "llama.rn";
import { useModelStore } from "@/store/modelStore";
import { useInferenceStore } from "@/store/inferenceStore";

// Single context — only one model loaded at a time
let ctx: LlamaContext | null = null;
let loadedModelId: string | null = null;

// ── Load ──────────────────────────────────────────────────────
export async function loadModel(modelId: string): Promise<void> {
  const { models } = useModelStore.getState();
  const { setLoading, setLoaded, setError, setModelId } =
    useInferenceStore.getState();

  const model = models.find((m) => m.id === modelId);
  if (!model?.localPath) {
    setError("Model file not found. Please re-download.");
    return;
  }

  // Already loaded
  if (loadedModelId === modelId && ctx) {
    setLoaded(true);
    return;
  }

  try {
    setLoading(true);
    setError(null);

    // Release previous context
    if (ctx) {
      await ctx.release();
      ctx = null;
      loadedModelId = null;
    }

    ctx = await initLlama({
      model: model.localPath,
      use_mlock: true,
      n_ctx: 2048, // context window
      n_gpu_layers: 99, // push all layers to GPU (Metal/Vulkan)
      n_threads: 4, // CPU threads
    });

    loadedModelId = modelId;
    useModelStore.getState().setActiveModel(modelId);
    setModelId(modelId);
    setLoaded(true);
  } catch (e: any) {
    setError(e?.message ?? "Failed to load model");
    ctx = null;
    loadedModelId = null;
  } finally {
    setLoading(false);
  }
}

// ── Release ───────────────────────────────────────────────────
export async function releaseModel(): Promise<void> {
  if (ctx) {
    await ctx.release();
    ctx = null;
    loadedModelId = null;
  }
  useInferenceStore.getState().setLoaded(false);
  useInferenceStore.getState().setModelId(null);
}

// ── Completion ────────────────────────────────────────────────
export async function runCompletion(
  messages: { role: "user" | "assistant" | "system"; content: string }[],
  onToken: (token: string) => void,
  onDone: () => void,
): Promise<void> {
  if (!ctx) throw new Error("No model loaded");

  const { setGenerating, setStopFn } = useInferenceStore.getState();

  // Build prompt from message history
  const prompt =
    messages
      .map((m) => {
        if (m.role === "system") return `<|system|>\n${m.content}</s>`;
        if (m.role === "user") return `<|user|>\n${m.content}</s>`;
        if (m.role === "assistant") return `<|assistant|>\n${m.content}</s>`;
        return "";
      })
      .join("\n") + "\n<|assistant|>";

  setGenerating(true);

  let stopped = false;

  const result = await ctx.completion(
    {
      prompt,
      n_predict: 1024,
      temperature: 0.7,
      top_k: 40,
      top_p: 0.95,
      min_p: 0.05,
      stop: [
        "</s>",
        "<|end|>",
        "<|eot_id|>",
        "<|end_of_text|>",
        "<|im_end|>",
        "<|EOT|>",
        "Human:",
        "User:",
      ],
    },
    (data) => {
      if (stopped) return;
      if (data.token) onToken(data.token);
    },
  );

  // Expose stop function
  setStopFn(() => {
    stopped = true;
    ctx?.stopCompletion();
  });

  setGenerating(false);
  setStopFn(null);
  onDone();
}

// ── Context info ──────────────────────────────────────────────
export function getContextInfo() {
  return ctx
    ? {
        loaded: true,
        modelId: loadedModelId,
        gpuAvailable: true,
      }
    : { loaded: false, modelId: null, gpuAvailable: false };
}
