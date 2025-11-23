"use client";

import { ReactNode, useEffect, useMemo, useState } from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type DataTableProps<TData, TValue> = {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  pageSize?: number;
  searchPlaceholder?: string;
  searchColumnId?: string;
  toolbar?: ReactNode;
  searchSlot?: ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  manualPagination?: boolean;
  paginationState?: PaginationState;
  onPaginationChange?: (pagination: PaginationState) => void;
  totalRows?: number;
};

export function DataTable<TData, TValue>({
  columns,
  data,
  isLoading,
  pageSize = 10,
  searchPlaceholder = "Cari…",
  searchColumnId,
  toolbar,
  searchSlot,
  emptyTitle = "Belum ada data",
  emptyDescription = "Tambah data baru atau ubah filter yang digunakan.",
  manualPagination = false,
  paginationState,
  onPaginationChange,
  totalRows,
}: DataTableProps<TData, TValue>) {
  const [pagination, setPagination] = useState<PaginationState>(() => ({
    pageIndex: 0,
    pageSize,
  }));
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});

  useEffect(() => {
    if (manualPagination) return;
    setPagination((current) => ({ ...current, pageSize }));
  }, [pageSize, manualPagination]);

  const resolvedPagination = manualPagination
    ? paginationState ?? { pageIndex: 0, pageSize }
    : pagination;

  const handlePaginationChange: OnChangeFn<PaginationState> = (updaterOrValue) => {
    if (manualPagination) {
      if (!onPaginationChange) return;
      const nextValue =
        typeof updaterOrValue === "function"
          ? updaterOrValue(paginationState ?? resolvedPagination)
          : updaterOrValue;
      onPaginationChange(nextValue);
      return;
    }

    setPagination((current) =>
      typeof updaterOrValue === "function"
        ? updaterOrValue(current)
        : updaterOrValue,
    );
  };

  const pageCount = manualPagination && totalRows !== undefined
    ? Math.max(1, Math.ceil(Math.max(totalRows, 1) / resolvedPagination.pageSize))
    : undefined;

  // React Compiler: TanStack's `useReactTable` exposes non-memoizable helpers, so suppress warning.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      pagination: resolvedPagination,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: handlePaginationChange,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination,
    pageCount,
  });

  const rows = table.getRowModel().rows;
  const totalFilteredRows = manualPagination
    ? totalRows ?? rows.length
    : table.getFilteredRowModel().rows.length;
  const hasRows = rows.length > 0;

  const searchColumn = useMemo(() => {
    if (!searchColumnId) return null;
    return table.getColumn(searchColumnId);
  }, [searchColumnId, table]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {searchSlot ??
            (searchColumn && (
            <Input
              placeholder={searchPlaceholder}
              value={(searchColumn.getFilterValue() as string) ?? ""}
              onChange={(event) =>
                searchColumn.setFilterValue(event.currentTarget.value)
              }
              className="w-full sm:w-64"
            />
          ))}
        </div>
        {toolbar}
      </div>

      <div className="rounded-2xl border bg-card">
        {isLoading ? (
          <div className="p-6">
            <LoadingState rows={pageSize} />
          </div>
        ) : hasRows ? (
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <div className="p-8">
            <Empty>
              <EmptyHeader>
                <EmptyTitle>{emptyTitle}</EmptyTitle>
                <EmptyDescription>{emptyDescription}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        )}
      </div>

      <DataTablePagination
        pagination={table.getState().pagination}
        table={table}
        hasRows={hasRows}
        totalRows={totalFilteredRows}
        manualPagination={manualPagination}
      />
    </div>
  );
}

type PaginationProps<TData> = {
  pagination: PaginationState;
  table: ReturnType<typeof useReactTable<TData>>;
  hasRows: boolean;
  totalRows: number;
  manualPagination?: boolean;
};

function DataTablePagination<TData>({
  pagination,
  table,
  hasRows,
  totalRows,
  manualPagination,
}: PaginationProps<TData>) {
  if (!hasRows || totalRows === 0) return null;

  const { pageIndex, pageSize } = pagination;
  const from = pageIndex * pageSize + 1;
  const to = Math.min((pageIndex + 1) * pageSize, totalRows);
  const canPrevious = manualPagination ? pageIndex > 0 : table.getCanPreviousPage();
  const canNext = manualPagination ? to < totalRows : table.getCanNextPage();

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <span className="text-muted-foreground text-sm">
        Menampilkan {from} - {to} dari {totalRows} entri
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!canPrevious}
        >
          <ChevronLeftIcon className="mr-1 size-4" /> Prev
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!canNext}
        >
          Next <ChevronRightIcon className="ml-1 size-4" />
        </Button>
      </div>
    </div>
  );
}
