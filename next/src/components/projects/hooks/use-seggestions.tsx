import { useState, useCallback, RefObject } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LightUser } from "@/data/types";

export const useSuggestions = ({ queryKey }: { queryKey: string }) => {
  const queryClient = useQueryClient();
  const [chosen, setChosen] = useState<LightUser[]>([]);
  const [focusedSuggestion, setFocusedSuggestion] = useState(-1);
  const [searchQueryReq, setSearchQueryReq] = useState({
    query: "",
    excludedMatricules: "",
  });

  const clearSuggestions = useCallback(() => {
    setSearchQueryReq({ query: "", excludedMatricules: "" });
    setFocusedSuggestion(-1);
    queryClient.setQueryData(
      [queryKey, { query: "", excludedMatricules: "" }],
      []
    );
  }, [queryClient]);

  return {
    chosen,
    setChosen,
    focusedSuggestion,
    setFocusedSuggestion,
    searchQueryReq,
    setSearchQueryReq,
    clearSuggestions,
  };
};
