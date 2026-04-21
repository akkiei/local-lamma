import { useCallback } from "react";
import { Alert } from "react-native";
import { loadModel, releaseModel } from "@/lib/inference";
import { useInferenceStore } from "@/store/inferenceStore";
import { useModelStore } from "@/store/modelStore";

export function useModelLoader() {
  const {
    isLoading,
    isLoaded,
    error,
    modelId: loadedModelId,
  } = useInferenceStore();
  const { models, activeModelId } = useModelStore();
  const isGenerating = useInferenceStore((s) => s.isGenerating);

  const activeModel = models.find((m) => m.id === loadedModelId);

  const load = useCallback(
    async (id: string) => {
      // Don't switch while generating
      if (isGenerating) {
        Alert.alert(
          "Generation in progress",
          "Please wait for the current response to finish before switching models.",
        );
        return;
      }

      const model = models.find((m) => m.id === id);
      if (!model) return;

      // Already loaded — no need to reload
      if (loadedModelId === id && isLoaded) {
        Alert.alert("Already loaded", `${model.name} is already active.`);
        return;
      }

      // If switching from another model, warn
      if (isLoaded && loadedModelId !== id) {
        Alert.alert(
          "Switch model?",
          `Unload current model and load ${model.name}?`,
          [
            { text: "Cancel", style: "cancel" },
            { text: "Switch", onPress: () => loadModel(id) },
          ],
        );
        return;
      }

      await loadModel(id);
    },
    [models, loadedModelId, isLoaded, isGenerating],
  );

  const unload = useCallback(() => {
    if (isGenerating) {
      Alert.alert(
        "Generation in progress",
        "Stop generation before unloading.",
      );
      return;
    }
    Alert.alert(
      "Unload model",
      "Free up memory by unloading the current model?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Unload", onPress: () => releaseModel() },
      ],
    );
  }, [isGenerating]);

  return {
    load,
    unload,
    isLoading,
    isLoaded,
    error,
    loadedModelId,
    activeModel,
  };
}
