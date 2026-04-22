const HF_API = "https://huggingface.co/api";

const MOBILE_FRIENDLY_FAMILIES = [
  "smollm",
  "tinyllama",
  "phi",
  "qwen2.5",
  "gemma-2",
  "llama-3.2",
  "mistral-7b",
  "qwen",
  "gemma",
  "llama",
];

const RECOMMENDED_QUANTS = ["Q4_K_M", "Q4_0", "Q5_K_M", "Q3_K_M", "Q2_K"];
const MOBILE_MAX_MB = 6 * 1024;

export type HFModelFile = {
  rfilename: string;
  size?: number;
  lfs?: { size: number; oid: string; pointerSize: number };
};

export type ModelCapability = "vision" | "code" | "math";

export type HFModel = {
  id: string;
  modelId: string;
  downloads: number;
  likes: number;
  tags: string[];
  pipeline_tag?: string;
  lastModified: string;
};

export type HFModelDetail = HFModel & {
  siblings: HFModelFile[];
};

export type GGUFFile = {
  filename: string;
  sizeMB: number;
  sizeLabel: string;
  quantization: string;
  downloadUrl: string;
  isMobileRecommended: boolean;
};

export type MobileModel = {
  id: string;
  name: string;
  downloads: number;
  likes: number;
  lastModified: string;
  files: GGUFFile[];
  smallestFileMB: number;
  capabilities: ModelCapability[];
};

// ── Helpers ───────────────────────────────────────────────────
function getFileSize(file: HFModelFile): number {
  return file.lfs?.size ?? file.size ?? 0;
}

function extractQuantization(filename: string): string {
  const upper = filename.toUpperCase();
  const match = upper.match(/(?:IQ\d|Q\d)[_K0-9A-Z]*/);
  return match ? match[0] : "UNKNOWN";
}

function formatSizeMB(mb: number): string {
  if (!mb || mb === 0) return "Unknown";
  if (mb >= 1024) return `${(mb / 1024).toFixed(1)} GB`;
  return `${Math.round(mb)} MB`;
}

function isMobileCompatible(file: HFModelFile): boolean {
  const name = file.rfilename.toLowerCase();
  if (!name.endsWith(".gguf")) return false;
  if (name.includes("-of-")) return false; // skip shards
  if (name.includes("f16") || name.includes("f32") || name.includes("bf16"))
    return false;

  const quant = extractQuantization(file.rfilename);
  if (quant === "UNKNOWN") return false;

  const bytes = getFileSize(file);
  if (bytes === 0) return false;
  const mb = bytes / (1024 * 1024);
  if (mb > MOBILE_MAX_MB) return false;

  return true;
}

function isRecommendedForMobile(file: HFModelFile): boolean {
  if (!isMobileCompatible(file)) return false;
  const quant = extractQuantization(file.rfilename);
  const mb = getFileSize(file) / (1024 * 1024);
  return RECOMMENDED_QUANTS.includes(quant) && mb <= 4 * 1024;
}

function detectCapabilities(
  model: HFModel,
  siblings: HFModelFile[],
): ModelCapability[] {
  const caps: ModelCapability[] = [];
  const id = model.modelId.toLowerCase();
  const tags = (model.tags ?? []).map((t) => t.toLowerCase());
  const pipeline = (model.pipeline_tag ?? "").toLowerCase();

  const hasProjector = siblings.some((f) =>
    f.rfilename.toLowerCase().includes("mmproj"),
  );
  if (
    hasProjector ||
    pipeline === "image-text-to-text" ||
    tags.some((t) =>
      ["multimodal", "vision", "image-text-to-text", "llava", "vlm"].includes(t),
    ) ||
    ["llava", "moondream", "qwen2-vl", "internvl", "phi-3.5-vision"].some((v) =>
      id.includes(v),
    )
  ) {
    caps.push("vision");
  }

  if (
    tags.some((t) => ["code", "coding"].includes(t)) ||
    ["codellama", "starcoder", "deepseek-coder", "codestral", "-code"].some(
      (c) => id.includes(c),
    )
  ) {
    caps.push("code");
  }

  if (tags.includes("math") || ["math", "mathstral"].some((m) => id.includes(m))) {
    caps.push("math");
  }

  return caps;
}

// ── Batch helper — avoids rate limiting ──────────────────────
async function batchRequests<T, R>(
  items: T[],
  fn: (item: T) => Promise<R>,
  batchSize = 5,
  delayMs = 300,
): Promise<PromiseSettledResult<R>[]> {
  const results: PromiseSettledResult<R>[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    const batchResults = await Promise.allSettled(batch.map(fn));
    results.push(...batchResults);
    if (i + batchSize < items.length) {
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return results;
}

// ── API calls ─────────────────────────────────────────────────
export async function searchMobileModels(
  query: string = "",
  limit = 20,
): Promise<HFModel[]> {
  const params = new URLSearchParams({
    filter: "gguf",
    sort: "downloads",
    direction: "-1",
    limit: String(limit),
  });
  if (query.trim()) params.append("search", query.trim());

  const res = await fetch(`${HF_API}/models?${params}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`HuggingFace API error: ${res.status}`);

  const data: HFModel[] = await res.json();
  if (!Array.isArray(data) || data.length === 0) return [];

  if (!query.trim()) {
    const filtered = data.filter((m) =>
      MOBILE_FRIENDLY_FAMILIES.some((family) =>
        m.modelId.toLowerCase().includes(family),
      ),
    );
    // If filter is too aggressive, return all
    return filtered.length > 0 ? filtered : data;
  }

  return data;
}

export async function getModelFiles(modelId: string): Promise<GGUFFile[]> {
  // blobs=true returns LFS sizes in siblings
  const res = await fetch(`${HF_API}/models/${modelId}?blobs=true`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) throw new Error(`Failed to fetch ${modelId}: ${res.status}`);

  const data: HFModelDetail = await res.json();
  const siblings = data.siblings ?? [];

  const files = siblings
    .filter(isMobileCompatible)
    .map((file) => {
      const bytes = getFileSize(file);
      const mb = bytes / (1024 * 1024);
      const quant = extractQuantization(file.rfilename);
      return {
        filename: file.rfilename,
        sizeMB: Math.round(mb),
        sizeLabel: formatSizeMB(mb),
        quantization: quant,
        downloadUrl: `https://huggingface.co/${modelId}/resolve/main/${file.rfilename}`,
        isMobileRecommended: isRecommendedForMobile(file),
      };
    })
    .sort((a, b) => {
      if (a.isMobileRecommended && !b.isMobileRecommended) return -1;
      if (!a.isMobileRecommended && b.isMobileRecommended) return 1;
      return a.sizeMB - b.sizeMB;
    });

  return files;
}

export async function fetchMobileCompatibleModels(
  query?: string,
): Promise<MobileModel[]> {
  const models = await searchMobileModels(query ?? "", 20);
  if (models.length === 0) return [];

  const results = await batchRequests(
    models,
    async (model) => {
      const res = await fetch(
        `${HF_API}/models/${model.modelId}?blobs=true`,
        { headers: { Accept: "application/json" } },
      );
      if (!res.ok) throw new Error(`Failed to fetch ${model.modelId}`);
      const detail: HFModelDetail = await res.json();
      const siblings = detail.siblings ?? [];

      const files = siblings
        .filter(isMobileCompatible)
        .map((file) => {
          const bytes = getFileSize(file);
          const mb = bytes / (1024 * 1024);
          const quant = extractQuantization(file.rfilename);
          return {
            filename: file.rfilename,
            sizeMB: Math.round(mb),
            sizeLabel: formatSizeMB(mb),
            quantization: quant,
            downloadUrl: `https://huggingface.co/${model.modelId}/resolve/main/${file.rfilename}`,
            isMobileRecommended: isRecommendedForMobile(file),
          };
        })
        .sort((a, b) => {
          if (a.isMobileRecommended && !b.isMobileRecommended) return -1;
          if (!a.isMobileRecommended && b.isMobileRecommended) return 1;
          return a.sizeMB - b.sizeMB;
        });

      const smallestFileMB =
        files.length > 0 ? Math.min(...files.map((f) => f.sizeMB)) : Infinity;

      return {
        id: model.modelId,
        name: model.modelId.split("/").pop() ?? model.modelId,
        downloads: model.downloads,
        likes: model.likes,
        lastModified: model.lastModified,
        files,
        smallestFileMB,
        capabilities: detectCapabilities(detail, siblings),
      } as MobileModel;
    },
    5,
    300,
  );

  return results
    .filter(
      (r): r is PromiseFulfilledResult<MobileModel> =>
        r.status === "fulfilled" && r.value.files.length > 0,
    )
    .map((r) => r.value)
    .sort((a, b) => a.smallestFileMB - b.smallestFileMB);
}
