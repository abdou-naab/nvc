"use client";

import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IssueSheet } from "./IssueSheet";
import { useDebouncedCallback } from "use-debounce";

interface FiltersProps {
  search: string;
  projectId: string;
  onChange: (opts: { search: string; projectId: string }) => void;
  onCreate: () => void;
  projects: { id: number; name: string }[];
}

export default function IssueFilters({
  search,
  projectId,
  onChange,
  projects,
}: FiltersProps) {
  const [s, setS] = useState(search);
  const [p, setP] = useState(projectId);

  const inputRef = useRef<HTMLInputElement>(null);

  const debouncedSearch = useDebouncedCallback((value) => {
    onChange({ search: value, projectId: p });
  }, 500);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setS(value);
    debouncedSearch(value);
  };

  const handleProjectChange = (value: string) => {
    setP(value);
    onChange({ search: s, projectId: value });
  };

  useEffect(() => {
    setS(search);
    setP(projectId);
  }, [search, projectId]);

  return (
    <div className="flex flex-wrap gap-2 items-center mb-4">
      <Input
        ref={inputRef}
        autoFocus
        placeholder="Search issues..."
        value={s}
        onChange={handleSearchChange}
        className="flex-1"
      />
      <Select value={p} onValueChange={handleProjectChange}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="All" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="any">All</SelectItem>
          {projects.map((proj) => (
            <SelectItem key={proj.id} value={proj.id.toString()}>
              {proj.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div>
        <IssueSheet variant={"default"} />
      </div>
    </div>
  );
}
