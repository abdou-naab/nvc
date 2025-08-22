"use client";

import { cn, generatePagination } from "@/lib/utils";
import {
  PageSizeSelector,
  PaginationArrow,
  PaginationNumber,
} from "./PaginationUtils";
import { Table } from "@tanstack/react-table";

export default function TanstackPagination({ table }: { table: Table<any> }) {
  const currentPage = table.getState().pagination.pageIndex;
  const pageSize = table.getState().pagination.pageSize;
  const allPages = generatePagination(currentPage, table.getPageCount());

  return (
    <div className={`flex  gap-3 items-center`}>
      <div className="flex gap-8 flex-wrap">
        <PageSizeSelector
          size={pageSize}
          onSelect={(value) => table.setPageSize(Number(value))}
        />
        <div className="inline-flex">
          <PaginationArrow
            href={() => table.previousPage()}
            direction="left"
            isDisabled={!table.getCanPreviousPage()}
            useButtonElement
          />

          <div className="flex space-x-1">
            {allPages.map((page, index) => {
              let position: "first" | "last" | "single" | "middle" | undefined;

              if (index === 0) position = "first";
              if (index === allPages.length - 1) position = "last";
              if (allPages.length === 1) position = "single";
              if (page === "...") position = "middle";

              return (
                <PaginationNumber
                  useButtonElement
                  href={() => table.setPageIndex(Number(page))}
                  key={page}
                  page={page}
                  position={position}
                  isActive={currentPage === page}
                />
              );
            })}
          </div>

          <PaginationArrow
            href={() => table.nextPage()}
            useButtonElement
            direction="right"
            isDisabled={!table.getCanNextPage()}
          />
        </div>
      </div>
      <span className="text-muted-foreground text-sm">
        total records: {table.getRowCount()}
      </span>
    </div>
  );
}
