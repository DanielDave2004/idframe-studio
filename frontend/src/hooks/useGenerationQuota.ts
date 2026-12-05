import { useCallback, useEffect, useState } from "react";
import { getGenerationQuota } from "../lib/cloudflarePhoto";

export function useGenerationQuota() {
  const [quota, setQuota] = useState<{
    remaining: number;
    dailyLimit: number;
    globalRemaining: number;
  } | null>(null);
  const [quotaError, setQuotaError] = useState("");
  const [quotaLoading, setQuotaLoading] = useState(false);
  const refreshQuota = useCallback(() => {
    setQuotaLoading(true);
    setQuotaError("");
    void getGenerationQuota()
      .then((data) => {
        setQuota(data);
        setQuotaError("");
      })
      .catch((error) => {
        console.error("Unable to load Cloudflare daily usage:", error);
        setQuota(null);
        setQuotaError(
          error instanceof Error ? error.message : "Unable to load daily usage",
        );
      })
      .finally(() => setQuotaLoading(false));
  }, []);
  useEffect(() => {
    refreshQuota();
  }, [refreshQuota]);

  return { quota, quotaError, quotaLoading, refreshQuota };
}
