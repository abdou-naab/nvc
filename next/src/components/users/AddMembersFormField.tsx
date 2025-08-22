import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LightUser } from "@/data/types";
import {
  Dispatch,
  RefObject,
  SetStateAction,
  useCallback,
  useEffect,
} from "react";
import { UseFormReturn } from "react-hook-form";
import { X } from "lucide-react";
import { useSuggestions } from "../projects/hooks/use-seggestions";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { useDebouncedCallback } from "use-debounce";
import { cn } from "../../lib/utils";

type AddMembersFormFieldProps = {
  form: UseFormReturn<any>;
  currentUserMatricule?: string;
  inputRef: RefObject<HTMLInputElement | null>;
  suggestionsRef: RefObject<HTMLUListElement | null>;
  containerRef: RefObject<HTMLDivElement | null>;
  includeFormLabel?: boolean;
  className?: string;
  chosen: LightUser[];
  setChosen: Dispatch<SetStateAction<LightUser[]>>;
  focusedSuggestion: number;
  setFocusedSuggestion: Dispatch<SetStateAction<number>>;
  searchQueryReq: {
    query: string;
    excludedMatricules: string;
  };
  setSearchQueryReq: Dispatch<
    SetStateAction<{
      query: string;
      excludedMatricules: string;
    }>
  >;
  clearSuggestions: () => void;
  membersSuggestionsKey: string;
};

export default function AddMembersFormField({
  form,
  inputRef,
  suggestionsRef,
  containerRef,
  includeFormLabel = true,
  className,
  chosen,
  clearSuggestions,
  focusedSuggestion,
  searchQueryReq,
  setChosen,
  setFocusedSuggestion,
  setSearchQueryReq,
  membersSuggestionsKey,
  currentUserMatricule,
}: AddMembersFormFieldProps) {
  const {
    data: suggestions = [],
    isLoading: isSuggestionsLoading,
    error: suggestionsError,
  } = useQuery({
    queryKey: [membersSuggestionsKey, searchQueryReq],
    queryFn: async () => {
      if (!searchQueryReq.query) return [];
      const { data } = await api.get("/users/search", {
        params: searchQueryReq,
      });
      return data;
    },
    staleTime: 1000 * 60 * 4,
    gcTime: 1000 * 60 * 8,
    refetchOnWindowFocus: true,
  });

  const addChosen = useCallback(
    (chosenUser: LightUser): void => {
      if (!chosen.some((user) => chosenUser.matricule === user.matricule)) {
        setChosen((prev: LightUser[]) => [...prev, chosenUser]);
        setFocusedSuggestion(-1);
        clearSuggestions();
        form.setValue("member", "");
        setTimeout(() => {
          if (inputRef.current) {
            inputRef.current.focus();
          }
        }, 0);
      }
    },
    [chosen, form]
  );
  const removeChosen = (email: string) => {
    const currentQuery = form.watch("member");
    setChosen((prev) => {
      const newChosen = prev.filter((member) => member.email !== email);
      const baseExcluded = currentUserMatricule ? [currentUserMatricule] : [];
      const newExcludedMatricules = [
        ...baseExcluded,
        ...newChosen.map((user) => user.matricule),
      ].join(",");

      if (currentQuery?.trim()) {
        setSearchQueryReq({
          query: currentQuery,
          excludedMatricules: newExcludedMatricules,
        });
      }
      return newChosen;
    });
  };
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedSuggestion((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedSuggestion((prev) => (prev > 0 ? prev - 1 : prev));
      } else if (e.key === "Enter" && focusedSuggestion !== -1) {
        e.preventDefault();
        addChosen(suggestions[focusedSuggestion]);
        clearSuggestions();
      } else if (e.key === "Escape") {
        clearSuggestions();
      }
    },
    [suggestions, focusedSuggestion, addChosen, clearSuggestions]
  );

  const debouncedMemberChange = useDebouncedCallback((value: string) => {
    const query = value.trim();
    if (query.length >= 1) {
      const baseExcluded = currentUserMatricule ? [currentUserMatricule] : [];
      const excludedMatricules = [
        ...baseExcluded,
        ...chosen.map((user) => user.matricule),
      ].join(",");
      ~setSearchQueryReq({ query, excludedMatricules });
    } else {
      clearSuggestions();
    }
  }, 670);

  const handleMembersInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      form.setValue("member", value.trim());
      if (!value.trim()) {
        clearSuggestions();
      } else {
        debouncedMemberChange(value);
      }
    },
    [form, debouncedMemberChange, clearSuggestions]
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        clearSuggestions();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [clearSuggestions]);

  useEffect(() => {
    if (suggestionsRef.current && focusedSuggestion !== -1) {
      const focusedElement = suggestionsRef.current.children[
        focusedSuggestion
      ] as HTMLElement;
      focusedElement.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [focusedSuggestion]);

  useEffect(() => {
    return () => {
      debouncedMemberChange.cancel();
    };
  }, [debouncedMemberChange]);

  return (
    <FormField
      control={form.control}
      name="member"
      render={({ field }) => (
        <FormItem className="space-y-0 ">
          {includeFormLabel && <FormLabel>Members</FormLabel>}
          <div ref={containerRef}>
            <div className="flex flex-wrap gap-1 items-center">
              {chosen.map((suggestion) => (
                <Badge
                  key={suggestion.matricule}
                  variant={"outline"}
                  className="pr-0 hover:bg-accent"
                >
                  <span className="text-sm">{suggestion.email}</span>
                  <Button
                    variant={"ghost"}
                    size={"sm"}
                    onClick={() => removeChosen(suggestion.email)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              ))}
            </div>
            <FormControl>
              <Input
                {...field}
                ref={inputRef}
                autoComplete="off"
                onKeyDown={handleKeyDown}
                onChange={handleMembersInputChange}
                placeholder="Type a member email"
                className={cn("mt-1", className)}
              />
            </FormControl>
            {isSuggestionsLoading && (
              <div className="text-sm text-muted-foreground">
                Loading suggestions...
              </div>
            )}
            {suggestionsError && (
              <div className="text-sm text-destructive">
                Error loading suggestions. Please try again.
              </div>
            )}
            {!isSuggestionsLoading &&
              !suggestionsError &&
              suggestions.length === 0 &&
              (form.watch("member") || "").length > 1 && (
                <div className="text-sm text-muted-foreground">
                  No users found matching your search.
                </div>
              )}
            {suggestions.length > 0 && (
              <ul
                ref={suggestionsRef}
                className="mt-1 max-h-60 overflow-auto rounded-t-sm rounded-xl border bg-card text-card-foreground shadow outline-none"
              >
                {suggestions.map((suggestion: LightUser, i: number) => (
                  <li
                    key={suggestion.matricule}
                    className={`relative cursor-default select-none py-2 pl-3 pr-9 ${
                      i === focusedSuggestion
                        ? "bg-primary/75 text-primary-foreground hover:bg-primary/80 "
                        : "bg-background hover:bg-accent hover:text-accent-foreground"
                    }`}
                    onClick={() => addChosen(suggestion)}
                  >
                    <div className="flex items-center">
                      <span className="truncate">{suggestion.email}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <FormMessage />
        </FormItem>
      )}
    />
  );
}
