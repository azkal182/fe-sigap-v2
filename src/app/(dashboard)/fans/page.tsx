"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import {
  ChevronDownIcon,
  FilterIcon,
  Layers3Icon,
  MoreHorizontalIcon,
  PlusIcon,
  RefreshCwIcon,
} from "lucide-react";

import { DataTable } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FanFormDialog } from "@/features/fans/components/fan-form-dialog";
import {
  createFan,
  deleteFan,
  updateFan,
  type UpsertFanPayload,
} from "@/features/fans/api/fans";
import { useFanList } from "@/features/fans/hooks/use-fan-list";
import type { Fan } from "@/features/fans/types";
import { useDormitoryOptions } from "@/features/dormitories/hooks/use-dormitory-options";
import type { Dormitory } from "@/features/dormitories/types";
import { useDebounce } from "@/hooks/use-debounce";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { fanQueryKeys } from "@/features/fans/hooks/query-keys";

const PAGE_SIZE = 10;

const levelOptions = [
  { label: "Semua Level", value: "all" },
  { label: "Junior", value: "junior" },
  { label: "Senior", value: "senior" },
  { label: "Advanced", value: "advanced" },
];

export default function FansPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedDormitory, setSelectedDormitory] = useState("all");
  const [level, setLevel] = useState(levelOptions[0]?.value ?? "all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFan, setEditingFan] = useState<Fan | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Fan | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });

  const { data: dormitoryOptions = [] } = useDormitoryOptions();

  const debouncedSearch = useDebounce(search, 500);

  const queryParams = {
    page: pagination.pageIndex + 1,
    page_size: pagination.pageSize,
    search: debouncedSearch || undefined,
    dormitory_id: selectedDormitory === "all" ? undefined : selectedDormitory,
    level: level === "all" ? undefined : level,
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useFanList(queryParams);
  const fans = data?.fans ?? [];
  const totalRows = data?.total ?? 0;

  const invalidateFans = () =>
    queryClient.invalidateQueries({ queryKey: fanQueryKeys.all });

  const handleSuccess = (message: string) => {
    notifySuccess(message);
    invalidateFans();
    setIsDialogOpen(false);
    setEditingFan(null);
    setDeleteTarget(null);
  };

  const createMutation = useMutation({
    mutationFn: (values: UpsertFanPayload) => createFan(values),
    onSuccess: () => handleSuccess("FAN berhasil dibuat"),
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal membuat FAN"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: UpsertFanPayload }) =>
      updateFan(id, values),
    onSuccess: () => handleSuccess("FAN berhasil diperbarui"),
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal memperbarui FAN"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteFan(id),
    onSuccess: () => handleSuccess("FAN berhasil dihapus"),
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal menghapus FAN"),
  });

  const columns = useMemo<ColumnDef<Fan>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Nama FAN",
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="font-semibold">{row.original.name}</p>
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span>{row.original.dormitory_name ?? "-"}</span>
              <Separator orientation="vertical" className="h-4" />
              <span>{new Date(row.original.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "level",
        header: "Level",
        cell: ({ row }) => <Badge variant="outline">{row.original.level}</Badge>,
      },
      {
        accessorKey: "classes_count",
        header: "Kelas",
        cell: ({ row }) => row.original.classes_count ?? 0,
      },
      {
        accessorKey: "students_count",
        header: "Santri",
        cell: ({ row }) => row.original.students_count ?? 0,
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost">
                <MoreHorizontalIcon className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/fans/${row.original.id}`}>Detail</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setEditingFan(row.original);
                  setIsDialogOpen(true);
                }}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => setDeleteTarget(row.original)}
              >
                Hapus
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [],
  );

  const handleResetFilters = () => {
    setSearch("");
    setSelectedDormitory("all");
    setLevel(levelOptions[0]?.value ?? "all");
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary">Academic Structure</p>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <Layers3Icon className="size-6 text-primary" /> FAN Management
          </h1>
          <p className="text-muted-foreground">
            Kelola program FAN per dormitory untuk memantau kelas dan progres santri.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCwIcon className="mr-2 size-4" /> {isFetching ? "Menyegarkan" : "Refresh"}
          </Button>
          <Button
            onClick={() => {
              setEditingFan(null);
              setIsDialogOpen(true);
            }}
          >
            <PlusIcon className="mr-2 size-4" /> Tambah FAN
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              className="w-full sm:w-64"
              placeholder="Cari nama FAN..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Separator orientation="vertical" className="hidden h-6 sm:block" />
            <Button variant="ghost" className="gap-2" onClick={() => setIsFilterOpen((prev) => !prev)}>
              <FilterIcon className="size-4" /> Filter
              <ChevronDownIcon className="size-4" />
            </Button>
            {(search || selectedDormitory !== "all" || level !== "all") && (
              <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                Reset
              </Button>
            )}
          </div>
        </CardHeader>
        <Collapsible open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <CollapsibleContent>
            <CardContent className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Filter Dormitory</Label>
                <Select value={selectedDormitory} onValueChange={setSelectedDormitory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih dormitory" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Dormitory</SelectItem>
                    {dormitoryOptions.map((dorm: Dormitory) => (
                      <SelectItem key={dorm.id} value={dorm.id}>
                        {dorm.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Level</Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih level" />
                  </SelectTrigger>
                  <SelectContent>
                    {levelOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      <DataTable
        columns={columns}
        data={fans}
        isLoading={isLoading}
        manualPagination
        paginationState={pagination}
        onPaginationChange={setPagination}
        totalRows={totalRows}
        pageSize={PAGE_SIZE}
        emptyTitle="Belum ada FAN"
        emptyDescription="Buat FAN pertama Anda untuk mengelompokkan program per dormitory."
      />

      {isError && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive">Gagal memuat data FAN</CardTitle>
            <CardDescription>{error?.message}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => refetch()}>
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      )}

      <FanFormDialog
        open={isDialogOpen || Boolean(editingFan)}
        onOpenChange={(open) => {
          if (!open) {
            setIsDialogOpen(false);
            setEditingFan(null);
          }
        }}
        mode={editingFan ? "edit" : "create"}
        defaultValues={editingFan ?? undefined}
        onSubmit={(values) =>
          editingFan
            ? updateMutation.mutate({ id: editingFan.id, values })
            : createMutation.mutate(values)
        }
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus FAN?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. FAN &ldquo;{deleteTarget?.name}&rdquo; beserta relasinya akan dihapus.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
