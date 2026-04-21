import ReactNativeBlobUtil, { StatefulPromise } from "react-native-blob-util";
import { Platform } from "react-native";
import { useDownloadStore } from "@/store/downloadStore";
import { useModelStore } from "@/store/modelStore";

// ── Active task registry ──────────────────────────────────────
// Stores the live task reference so we can cancel it
const activeTasks: Record<string, StatefulPromise<any>> = {};

// ── Directory ─────────────────────────────────────────────────
function getModelDir(): string {
  return `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/models`;
}

export function getModelPath(filename: string): string {
  return `${getModelDir()}/${filename}`;
}

async function ensureModelDir(): Promise<void> {
  const dir = getModelDir();
  const exists = await ReactNativeBlobUtil.fs.isDir(dir);
  if (!exists) await ReactNativeBlobUtil.fs.mkdir(dir);
}

// ── Download ──────────────────────────────────────────────────
export async function downloadModel(
  modelId: string,
  filename: string,
  downloadUrl: string,
  sizeMB: number,
  modelName: string,
): Promise<void> {
  const { startDownload, updateProgress, setStatus } =
    useDownloadStore.getState();
  const { addModel } = useModelStore.getState();

  await ensureModelDir();
  const destPath = getModelPath(filename);

  // Already downloaded
  const exists = await ReactNativeBlobUtil.fs.exists(destPath);
  if (exists) {
    setStatus(filename, "completed");
    return;
  }

  startDownload(filename, modelId);

  const task = ReactNativeBlobUtil.config({
    path: destPath,
    fileCache: true,
    IOSBackgroundTask: true,
    indicator: true,
    overwrite: true,
  }).fetch("GET", downloadUrl);

  // Store task reference for cancellation
  activeTasks[filename] = task;

  task.progress({ interval: 250 }, (received, total) => {
    const pct = total > 0 ? Math.round((received / total) * 100) : 0;
    updateProgress(filename, pct);
  });

  try {
    const res = await task;
    const path = res.path();

    // Register in model store — localPath is what llama.rn uses
    addModel({
      id: `${modelId}__${filename}`,
      name: modelName,
      filename,
      sizeMB,
      downloadedAt: new Date().toISOString(),
      localPath: path,
    });

    setStatus(filename, "completed");
  } catch (e: any) {
    // Cancelled by user — don't set error state
    if (e?.message?.includes("cancel") || e?.code === "ECONNABORTED") {
      useDownloadStore.getState().removeDownload(filename);
    } else {
      // Real error — clean up partial file
      const stillExists = await ReactNativeBlobUtil.fs.exists(destPath);
      if (stillExists) await ReactNativeBlobUtil.fs.unlink(destPath);
      setStatus(filename, "error", e?.message ?? "Download failed");
    }
  } finally {
    delete activeTasks[filename];
  }
}

// ── Cancel ────────────────────────────────────────────────────
export async function cancelDownload(filename: string): Promise<void> {
  const task = activeTasks[filename];
  if (task) {
    task.cancel();
    delete activeTasks[filename];
  }

  // Clean up partial file
  const path = getModelPath(filename);
  const exists = await ReactNativeBlobUtil.fs.exists(path);
  if (exists) await ReactNativeBlobUtil.fs.unlink(path);

  useDownloadStore.getState().removeDownload(filename);
}

// ── Delete ────────────────────────────────────────────────────
export async function deleteModelFile(filename: string): Promise<void> {
  const path = getModelPath(filename);
  const exists = await ReactNativeBlobUtil.fs.exists(path);
  if (exists) await ReactNativeBlobUtil.fs.unlink(path);
}
