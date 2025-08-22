"use client";

import { generatePagination } from "@/lib/utils";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  PageSizeSelector,
  PaginationArrow,
  PaginationNumber,
} from "./PaginationUtils";
import Loading from "./Loading";
import { Suspense } from "react";

function TabsPaginationContent({
  className,
  totalPages,
  totalElements,
}: {
  className?: string;
  totalPages: number;
  totalElements: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentPage = Number(searchParams.get("page")) || 0;
  const pageSize = Number(searchParams.get("size")) || 10;

  const createPageURL = (page: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set("page", page.toString());
    return `${pathname}?${params.toString()}`;
  };
  const createSizeURL = (size: number | string) => {
    const params = new URLSearchParams(searchParams);
    params.set("size", size.toString());
    if (params.get("page")) params.set("page", "0");
    return router.push(`${pathname}?${params.toString()}`);
  };

  const allPages = generatePagination(currentPage, totalPages);

  return (
    <div className={`flex flex-col gap-2 items-center ${className}`}>
      <div className="flex gap-8 flex-wrap">
        <PageSizeSelector size={pageSize} onSelect={createSizeURL} />
        <div className="inline-flex">
          <PaginationArrow
            direction="left"
            href={createPageURL(currentPage - 1)}
            isDisabled={currentPage <= 0}
          />

          <div className="flex -space-x-px">
            {allPages.map((page, index) => {
              let position: "first" | "last" | "single" | "middle" | undefined;

              if (index === 0) position = "first";
              if (index === allPages.length - 1) position = "last";
              if (allPages.length === 1) position = "single";
              if (page === "...") position = "middle";

              return (
                <PaginationNumber
                  key={page}
                  href={createPageURL(page)}
                  page={page}
                  position={position}
                  isActive={currentPage === page}
                />
              );
            })}
          </div>

          <PaginationArrow
            direction="right"
            href={createPageURL(currentPage + 1)}
            isDisabled={currentPage >= totalPages - 1}
          />
        </div>
      </div>
      <span className="text-muted-foreground">
        total records: {totalElements}
      </span>
    </div>
  );
}

export function TabsPagination(props: {
  totalElements: number;
  totalPages: number;
}) {
  return (
    <Suspense fallback={<Loading />}>
      <TabsPaginationContent {...props} />
    </Suspense>
  );
}
