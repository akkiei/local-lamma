import { useState, useEffect, useCallback } from "react";
import { fetchMobileCompatibleModels, MobileModel } from "@/lib/hf";

export function useHFModels(initialQuery = "") {
  const [models, setModels] = useState<MobileModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState(initialQuery);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    setModels([]);
    try {
      const data = await fetchMobileCompatibleModels(q.trim() || undefined);
      setModels(data);
    } catch (e: any) {
      setError(e?.message ?? "Failed to fetch models");
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce search by 600ms to avoid hammering API while typing
  useEffect(() => {
    const t = setTimeout(() => load(query), query ? 600 : 0);
    return () => clearTimeout(t);
  }, [query]);

  return {
    models,
    loading,
    error,
    query,
    setQuery,
    refetch: () => load(query),
  };
}
