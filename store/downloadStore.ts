import { create } from "zustand";

export type DownloadStatus =
  | "idle"
  | "downloading"
  | "paused"
  | "completed"
  | "error";

export type DownloadEntry = {
  filename: string;
  modelId: string;
  progress: number;
  status: DownloadStatus;
  error: string | null;
};

type DownloadStore = {
  downloads: Record<string, DownloadEntry>;
  startDownload: (filename: string, modelId: string) => void;
  updateProgress: (filename: string, progress: number) => void;
  setStatus: (filename: string, status: DownloadStatus, error?: string) => void;
  removeDownload: (filename: string) => void;
  getDownload: (filename: string) => DownloadEntry | undefined;
  clearStale: () => void;
};

export const useDownloadStore = create<DownloadStore>((set, get) => ({
  downloads: {},

  startDownload: (filename, modelId) =>
    set((s) => ({
      downloads: {
        ...s.downloads,
        [filename]: {
          filename,
          modelId,
          progress: 0,
          status: "downloading",
          error: null,
        },
      },
    })),

  updateProgress: (filename, progress) =>
    set((s) => ({
      downloads: {
        ...s.downloads,
        [filename]: { ...s.downloads[filename], progress },
      },
    })),

  setStatus: (filename, status, error = null) =>
    set((s) => ({
      downloads: {
        ...s.downloads,
        [filename]: { ...s.downloads[filename], status, error },
      },
    })),

  removeDownload: (filename) =>
    set((s) => {
      const next = { ...s.downloads };
      delete next[filename];
      return { downloads: next };
    }),

  getDownload: (filename) => get().downloads[filename],

  clearStale: () =>
    set((s) => {
      const next = { ...s.downloads };
      for (const key of Object.keys(next)) {
        if (next[key].status === "downloading") delete next[key];
      }
      return { downloads: next };
    }),
}));
