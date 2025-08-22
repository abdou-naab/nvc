"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import Link from "next/link";
import {
  usePathname,
  useRouter as useNavigationRouter,
  useSearchParams,
} from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDebouncedCallback } from "use-debounce";

function ProjectNavigation() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useNavigationRouter();
  const searchRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState(searchParams.get("search") || "");

  const handleSearch = useDebouncedCallback((value: string) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", "0");
    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }
    replace(`${pathname}?${params.toString()}`);
    searchRef.current?.focus();
  }, 400);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearch(value);
    handleSearch(value);
  };
  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  return (
    <nav className="bg-card text-card-foreground my-2 py-2 px-2 md:px-8">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <Input
          type="search"
          ref={searchRef}
          autoFocus
          className="w-[280px] md:w-[380px] xl:w-2/6"
          placeholder="Search projects..."
          value={search}
          onChange={handleSearchChange}
        />
        <div className="flex gap-3 items-center flex-wrap">
          <Link href={"/projects/new"}>
            <Button>New project</Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default ProjectNavigation;
