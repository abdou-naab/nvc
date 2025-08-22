import {
  PageSizeSelector,
  PaginationArrow,
  PaginationNumber,
} from "@/components/PaginationUtils";
import { generatePagination } from "@/lib/utils";
import { Table } from "@tanstack/react-table";

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
}

export function TablePagination<TData>({
  table,
}: DataTablePaginationProps<TData>) {
  const handlePageSizeChange = (value: string) => {
    const newSize = Number(value);
    table.setPageSize(newSize);
  };

  const allPages = generatePagination(
    table.getState().pagination.pageIndex,
    table.getPageCount()
  );

  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center space-x-6 lg:space-x-8">
        <div className="inline-flex">
          <PaginationArrow
            direction="left"
            href={() =>
              table.setPageIndex(table.getState().pagination.pageIndex - 1)
            }
            isDisabled={!table.getCanPreviousPage()}
            useButtonElement={true}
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
                  useButtonElement={true}
                  href={() => table.setPageIndex(Number(page))}
                  page={page}
                  position={position}
                  isActive={table.getState().pagination.pageIndex == page}
                />
              );
            })}
          </div>

          <PaginationArrow
            direction="right"
            href={() =>
              table.setPageIndex(table.getState().pagination.pageIndex + 1)
            }
            isDisabled={!table.getCanNextPage()}
            useButtonElement={true}
          />
        </div>

        <PageSizeSelector
          size={table.getState().pagination.pageSize}
          onSelect={handlePageSizeChange}
        />
      </div>
    </div>
  );
}
