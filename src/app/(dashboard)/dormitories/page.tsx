"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ChevronDownIcon,
  FilterIcon,
  MoreHorizontalIcon,
  PlusIcon,
  RefreshCwIcon,
} from "lucide-react";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";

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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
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
import { DormitoryFormDialog, type DormitoryFormValues } from "@/features/dormitories/components/dormitory-form-dialog";
import {
  createDormitory,
  deleteDormitory,
  updateDormitory,
  type UpsertDormitoryPayload,
} from "@/features/dormitories/api/dormitories";
import { useDormitoryList } from "@/features/dormitories/hooks/use-dormitory-list";
import type { Dormitory, DormitoryGender } from "@/features/dormitories/types";
import { useDebounce } from "@/hooks/use-debounce";
import { notifyError, notifySuccess } from "@/lib/notifications";

const PAGE_SIZE = 10;
const genderOptions: { label: string; value: "all" | DormitoryGender }[] = [
  { label: "Semua", value: "all" },
  { label: "Putra", value: "male" },
  { label: "Putri", value: "female" },
];

const levelOptions = [
  { label: "Semua", value: "all" },
  { label: "Junior", value: "junior" },
  { label: "Senior", value: "senior" },
  { label: "Mix", value: "mix" },
];

export default function DormitoriesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState<(typeof genderOptions)[number]["value"]>("all");
  const [level, setLevel] = useState<(typeof levelOptions)[number]["value"]>("all");
  const [showInactive, setShowInactive] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
  const [editingDormitory, setEditingDormitory] = useState<Dormitory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Dormitory | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });

  const debouncedSearch = useDebounce(search, 500);

  const queryParams = {
    page: pagination.pageIndex + 1,
    page_size: pagination.pageSize,
    search: debouncedSearch || undefined,
    gender: gender === "all" ? undefined : (gender as DormitoryGender),
    level: level === "all" ? undefined : level,
    is_active: showInactive ? undefined : true,
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useDormitoryList(queryParams);
  const totalRows = data?.total ?? 0;
  const dormitories = data?.dormitories ?? [];

  const invalidateList = () =>
    queryClient.invalidateQueries({ queryKey: ["dormitories", "list"] });

  const handleSuccess = (message: string) => {
    notifySuccess(message);
    invalidateList();
    setCreateDialogOpen(false);
    setEditingDormitory(null);
    setDeleteTarget(null);
  };

  const createMutation = useMutation({
    mutationFn: (values: DormitoryFormValues) => createDormitory(values as UpsertDormitoryPayload),
    onSuccess: () => handleSuccess("Dormitory berhasil dibuat"),
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal membuat dormitory"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: DormitoryFormValues }) =>
      updateDormitory(id, values as UpsertDormitoryPayload),
    onSuccess: () => handleSuccess("Dormitory diperbarui"),
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal memperbarui dormitory"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteDormitory(id),
    onSuccess: () => handleSuccess("Dormitory dihapus"),
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal menghapus dormitory"),
  });

  const columns = useMemo<ColumnDef<Dormitory>[]>(() => [
    {
      accessorKey: "name",
      header: "Dormitory",
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="font-medium">{row.original.name}</p>
          <p className="text-muted-foreground text-xs">Kode: {row.original.code}</p>
        </div>
      ),
    },
    {
      accessorKey: "gender",
      header: "Gender",
      cell: ({ getValue }) => {
        const value = getValue<DormitoryGender>();
        return (
          <Badge variant={value === "male" ? "secondary" : "outline"}>
            {value === "male" ? "Putra" : "Putri"}
          </Badge>
        );
      },
    },
    {
      accessorKey: "level",
      header: "Level",
      cell: ({ getValue }) => <Badge variant="outline">{getValue<string>()}</Badge>,
    },
    {
      accessorKey: "is_active",
      header: "Status",
      cell: ({ getValue }) =>
        getValue<boolean>() ? (
          <Badge className="bg-emerald-100 text-emerald-700" variant="secondary">
            Aktif
          </Badge>
        ) : (
          <Badge variant="outline" className="text-muted-foreground">
            Nonaktif
          </Badge>
        ),
    },
    {
      accessorKey: "capacity_max",
      header: "Kapasitas",
      cell: ({ row }) => {
        const current = row.original.capacity_current ?? 0;
        const max = row.original.capacity_max ?? 0;
        return max ? `${current}/${max}` : "-";
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontalIcon className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem asChild>
              <Link href={`/dormitories/${row.original.id}`}>Detail</Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setEditingDormitory(row.original);
                setCreateDialogOpen(false);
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
  ], []);

  const handleResetFilters = () => {
    setSearch("");
    setGender("all");
    setLevel("all");
    setShowInactive(false);
    setPagination({ pageIndex: 0, pageSize: PAGE_SIZE });
  };

  const filterContent = (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="space-y-2">
        <Label>Gender</Label>
        <Select value={gender} onValueChange={(value) => setGender(value as typeof gender)}>
          <SelectTrigger>
            <SelectValue placeholder="Semua gender" />
          </SelectTrigger>
          <SelectContent>
            {genderOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Level</Label>
        <Select value={level} onValueChange={(value) => setLevel(value as typeof level)}>
          <SelectTrigger>
            <SelectValue placeholder="Semua level" />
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
      <div className="flex items-center justify-between rounded-xl border px-4 py-3">
        <div>
          <p className="text-sm font-medium">Tampilkan yang nonaktif</p>
          <p className="text-muted-foreground text-xs">Default hanya menampilkan dorm aktif</p>
        </div>
        <Switch checked={showInactive} onCheckedChange={setShowInactive} />
      </div>
      <div className="flex items-end justify-end gap-2">
        <Button variant="outline" onClick={handleResetFilters}>
          Reset
        </Button>
        <Button variant="secondary" onClick={() => setIsFilterOpen(false)}>
          Selesai
        </Button>
      </div>
    </div>
  );

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary">Dormitories</p>
          <h1 className="text-3xl font-bold tracking-tight">Manajemen Asrama</h1>
          <p className="text-muted-foreground">
            Pantau status dormitory, kapasitas, serta lakukan aksi cepat terhadap setiap asrama.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCwIcon className="mr-2 size-4" /> {isFetching ? "Menyegarkan" : "Refresh"}
          </Button>
          <Button onClick={() => {
            setEditingDormitory(null);
            setCreateDialogOpen(true);
          }}>
            <PlusIcon className="mr-2 size-4" /> Tambah Dormitory
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              className="w-full sm:w-64"
              placeholder="Cari dormitory..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPagination((prev) => ({ ...prev, pageIndex: 0 }));
              }}
            />
            <Button
              variant="outline"
              onClick={() => setIsFilterOpen((prev) => !prev)}
              className="gap-2"
            >
              <FilterIcon className="size-4" /> Filter
              <ChevronDownIcon className="size-4" />
            </Button>
          </div>
          <CardDescription>Total {totalRows} dormitory</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Collapsible open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <CollapsibleTrigger asChild>
              <div className="sr-only" />
            </CollapsibleTrigger>
            <CollapsibleContent className="rounded-2xl border bg-muted/20 p-4">
              {filterContent}
            </CollapsibleContent>
          </Collapsible>

          <Separator />

          <DataTable
            columns={columns}
            data={dormitories}
            isLoading={isLoading}
            manualPagination
            paginationState={pagination}
            onPaginationChange={setPagination}
            totalRows={totalRows}
            pageSize={PAGE_SIZE}
            emptyTitle="Belum ada dormitory"
            emptyDescription="Tambahkan dormitory baru untuk memulai."
          />
        </CardContent>
      </Card>

      {isError && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive">Gagal memuat data</CardTitle>
            <CardDescription>{error?.message}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={() => refetch()}>
              Coba lagi
            </Button>
          </CardContent>
        </Card>
      )}

      <DormitoryFormDialog
        open={isCreateDialogOpen || Boolean(editingDormitory)}
        onOpenChange={(open) => {
          if (!open) {
            setCreateDialogOpen(false);
            setEditingDormitory(null);
          }
        }}
        mode={editingDormitory ? "edit" : "create"}
        defaultValues={editingDormitory ?? undefined}
        onSubmit={(values) =>
          editingDormitory
            ? updateMutation.mutate({ id: editingDormitory.id, values })
            : createMutation.mutate(values)
        }
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus dormitory?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Dormitory &ldquo;{deleteTarget?.name}&rdquo; akan dihapus permanen.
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
