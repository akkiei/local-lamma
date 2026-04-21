import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ReactNativeBlobUtil from "react-native-blob-util";

export type ModelMeta = {
  id: string;
  name: string;
  filename: string;
  sizeMB: number;
  downloadedAt: string | null;
  localPath: string | null;
};

type ModelStore = {
  models: ModelMeta[];
  activeModelId: string | null;
  setActiveModel: (id: string) => void;
  addModel: (model: ModelMeta) => void;
  updateModel: (id: string, patch: Partial<ModelMeta>) => void;
  removeModel: (id: string) => void;
  // Call on app start to remove stale entries whose files were deleted
  reconcileWithDisk: () => Promise<void>;
};

export const useModelStore = create<ModelStore>()(
  persist(
    (set, get) => ({
      models: [],
      activeModelId: null,

      setActiveModel: (id) => set({ activeModelId: id }),

      addModel: (model) =>
        set((s) => ({
          // Avoid duplicates
          models: s.models.some((m) => m.id === model.id)
            ? s.models
            : [...s.models, model],
        })),

      updateModel: (id, patch) =>
        set((s) => ({
          models: s.models.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        })),

      removeModel: (id) =>
        set((s) => ({
          models: s.models.filter((m) => m.id !== id),
          activeModelId: s.activeModelId === id ? null : s.activeModelId,
        })),

      // Verify each model's file still exists on disk
      // Removes store entry if file was deleted outside the app
      reconcileWithDisk: async () => {
        const { models } = get();
        const verified: ModelMeta[] = [];

        for (const model of models) {
          if (!model.localPath) continue;
          try {
            const exists = await ReactNativeBlobUtil.fs.exists(model.localPath);
            if (exists) verified.push(model);
          } catch {
            // Skip models we can't verify
          }
        }

        set((s) => ({
          models: verified,
          activeModelId: verified.some((m) => m.id === s.activeModelId)
            ? s.activeModelId
            : null,
        }));
      },
    }),
    {
      name: "model-store", // AsyncStorage key
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
