import { create } from "zustand";

type InferenceStore = {
  isLoading: boolean; // model loading from disk
  isLoaded: boolean; // model ready
  isGenerating: boolean; // token streaming in progress
  modelId: string | null;
  error: string | null;
  stopFn: (() => void) | null;
  setLoading: (v: boolean) => void;
  setLoaded: (v: boolean) => void;
  setGenerating: (v: boolean) => void;
  setModelId: (id: string | null) => void;
  setError: (e: string | null) => void;
  setStopFn: (fn: (() => void) | null) => void;
};

export const useInferenceStore = create<InferenceStore>((set) => ({
  isLoading: false,
  isLoaded: false,
  isGenerating: false,
  modelId: null,
  error: null,
  stopFn: null,
  setLoading: (v) => set({ isLoading: v }),
  setLoaded: (v) => set({ isLoaded: v }),
  setGenerating: (v) => set({ isGenerating: v }),
  setModelId: (id) => set({ modelId: id }),
  setError: (e) => set({ error: e }),
  setStopFn: (fn) => set({ stopFn: fn }),
}));
