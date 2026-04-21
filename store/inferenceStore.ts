import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

type InferenceStore = {
  isLoading: boolean;
  isLoaded: boolean;
  isGenerating: boolean;
  modelId: string | null;
  lastLoadedModelId: string | null; // persisted — auto-reload on app start
  error: string | null;
  stopFn: (() => void) | null;
  setLoading: (v: boolean) => void;
  setLoaded: (v: boolean) => void;
  setGenerating: (v: boolean) => void;
  setModelId: (id: string | null) => void;
  setLastLoaded: (id: string | null) => void;
  setError: (e: string | null) => void;
  setStopFn: (fn: (() => void) | null) => void;
  reset: () => void;
};

export const useInferenceStore = create<InferenceStore>()(
  persist(
    (set) => ({
      isLoading: false,
      isLoaded: false,
      isGenerating: false,
      modelId: null,
      lastLoadedModelId: null,
      error: null,
      stopFn: null,
      setLoading: (v) => set({ isLoading: v }),
      setLoaded: (v) => set({ isLoaded: v }),
      setGenerating: (v) => set({ isGenerating: v }),
      setModelId: (id) => set({ modelId: id }),
      setLastLoaded: (id) => set({ lastLoadedModelId: id }),
      setError: (e) => set({ error: e }),
      setStopFn: (fn) => set({ stopFn: fn }),
      reset: () =>
        set({
          isLoading: false,
          isLoaded: false,
          isGenerating: false,
          modelId: null,
          error: null,
          stopFn: null,
        }),
    }),
    {
      name: "inference-store",
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist lastLoadedModelId — runtime state always resets
      partialize: (s) => ({ lastLoadedModelId: s.lastLoadedModelId }),
    },
  ),
);
