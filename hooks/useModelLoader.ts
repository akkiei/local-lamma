import { useCallback } from "react";
import { Alert } from "react-native";
import { loadModel, releaseModel } from "@/lib/inference";
import { useInferenceStore } from "@/store/inferenceStore";
import { useModelStore } from "@/store/modelStore";

export function useModelLoader() {
  const { isLoading, isLoaded, error, modelId } = useInferenceStore();
  const { models, activeModelId } = useModelStore();

  const activeModel = models.find((m) => m.id === activeModelId);

  const load = useCallback(
    async (id: string) => {
      const model = models.find((m) => m.id === id);
      if (!model) return;
      Alert.alert("Load Model", `Load ${model.name}? This may take a moment.`, [
        { text: "Cancel", style: "cancel" },
        { text: "Load", onPress: () => loadModel(id) },
      ]);
    },
    [models],
  );

  const unload = useCallback(async () => {
    Alert.alert("Unload Model", "Unload the current model from memory?", [
      { text: "Cancel", style: "cancel" },
      { text: "Unload", onPress: () => releaseModel() },
    ]);
  }, []);

  return {
    load,
    unload,
    isLoading,
    isLoaded,
    error,
    loadedModelId: modelId,
    activeModel,
  };
}
