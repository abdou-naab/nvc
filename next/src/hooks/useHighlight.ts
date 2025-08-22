import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function useHighlight(name = "featured", timeout = 4000) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [highlightId, setHighlightId] = useState<string | null>(null);

  useEffect(() => {
    const id = searchParams.get(name);

    if (id) {
      setHighlightId(id);

      const timer = setTimeout(() => {
        setHighlightId(null);
        const newParams = new URLSearchParams(searchParams);
        newParams.delete(name);
        router.replace(
          `${window.location.pathname}${
            newParams.toString() ? `?${newParams.toString()}` : ""
          }`
        );
      }, timeout);

      return () => clearTimeout(timer);
    }
  }, [searchParams, router, timeout]);

  return highlightId;
}
