import { useCallback } from "react";
import NetInfo from "@react-native-community/netinfo";
import { Alert } from "react-native";
import { downloadModel, cancelDownload } from "@/lib/downloader";
import { useDownloadStore, DownloadEntry } from "@/store/downloadStore";
import { useModelStore } from "@/store/modelStore";
import { GGUFFile } from "@/lib/hf";

export function useModelDownload() {
  const downloads = useDownloadStore((s) => s.downloads);
  const downloaded = useModelStore((s) => s.models);

  const isDownloaded = useCallback(
    (filename: string) => downloaded.some((m) => m.filename === filename),
    [downloaded],
  );

  const getDownloadEntry = useCallback(
    (filename: string): DownloadEntry | undefined => downloads[filename],
    [downloads],
  );

  const startDownload = useCallback(
    async (modelId: string, file: GGUFFile, modelName: string) => {
      if (isDownloaded(file.filename)) return;

      // Warn on cellular
      const net = await NetInfo.fetch();
      if (net.type === "cellular") {
        Alert.alert(
          "Using Mobile Data",
          `You're about to download ${file.sizeLabel} on cellular. Continue?`,
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Download",
              onPress: () =>
                downloadModel(
                  modelId,
                  file.filename,
                  file.downloadUrl,
                  file.sizeMB,
                  modelName,
                ),
            },
          ],
        );
        return;
      }

      downloadModel(
        modelId,
        file.filename,
        file.downloadUrl,
        file.sizeMB,
        modelName,
      );
    },
    [isDownloaded],
  );

  const cancel = useCallback(async (filename: string) => {
    Alert.alert(
      "Cancel Download",
      "Are you sure you want to cancel this download?",
      [
        { text: "No", style: "cancel" },
        {
          text: "Yes, Cancel",
          style: "destructive",
          onPress: () => cancelDownload(filename),
        },
      ],
    );
  }, []);

  return { startDownload, cancel, getDownloadEntry, isDownloaded };
}
