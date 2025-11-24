"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import {
  ChevronDownIcon,
  FilterIcon,
  LayoutGridIcon,
  LayersIcon,
  MoreHorizontalIcon,
  PlusIcon,
  RefreshCwIcon,
  TableIcon,
} from "lucide-react";

import { DataTable } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { Skeleton } from "@/components/ui/skeleton";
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
import { notifyError, notifySuccess } from "@/lib/notifications";
import { useDebounce } from "@/hooks/use-debounce";
import { ClassFormDialog } from "@/features/classes/components/class-form-dialog";
import {
  createClass,
  deleteClass,
  updateClass,
  type ClassListParams,
} from "@/features/classes/api/classes";
import { useClassList } from "@/features/classes/hooks/use-class-list";
import { classQueryKeys } from "@/features/classes/hooks/query-keys";
import type { ClassItem, UpsertClassPayload } from "@/features/classes/types";
import { useFanOptions } from "@/features/fans/hooks/use-fan-options";
import { useDormitoryOptions } from "@/features/dormitories/hooks/use-dormitory-options";

const PAGE_SIZE = 10;

type ViewMode = "table" | "cards";

const levelOptions = [
  { label: "Semua Level", value: "all" },
  { label: "Junior", value: "junior" },
  { label: "Senior", value: "senior" },
  { label: "Advanced", value: "advanced" },
];

const viewModeOptions: { label: string; value: ViewMode; icon: typeof TableIcon }[] = [
  { label: "Table", value: "table", icon: TableIcon },
  { label: "Cards", value: "cards", icon: LayoutGridIcon },
];

export default function ClassesPage() {
  const queryClient = useQueryClient();
  const { data: dormitoryOptions, isLoading: isDormLoading } = useDormitoryOptions();

  const [search, setSearch] = useState("");
  const [dormitoryFilter, setDormitoryFilter] = useState("all");
  const [fanFilter, setFanFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState(levelOptions[0]?.value ?? "all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClassItem | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window === "undefined") {
      return "table";
    }

// const ViewModeToggle = ({ value, onChange }: { value: ViewMode; onChange: (value: ViewMode) => void }) => (
//   <div className="flex items-center gap-1 rounded-md border bg-muted/40 p-1">
//     {viewModeOptions.map((option) => {
//       const Icon = option.icon;
//       const isActive = value === option.value;
//       return (
//         <Button
//           key={option.value}
//           size="sm"
//           variant={isActive ? "default" : "ghost"}
//           className={isActive ? "" : "text-muted-foreground"}
//           onClick={() => onChange(option.value)}
//         >
//           <Icon className="mr-1 size-4" />
//           {option.label}
//         </Button>
//       );
//     })}
//   </div>
// );

// const ClassCard = ({
//   item,
//   onEdit,
//   onDelete,
// }: {
//   item: ClassItem;
//   onEdit: (item: ClassItem) => void;
//   onDelete: (item: ClassItem) => void;
// }) => (
//   <Card className="flex flex-col border-dashed">
//     <CardHeader className="space-y-2">
//       <div className="flex items-start justify-between gap-3">
//         <div className="space-y-1">
//           <CardTitle className="text-xl">{item.name}</CardTitle>
//           <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
//             {item.level && <Badge variant="secondary">{item.level}</Badge>}
//             <span>Dibuat {new Date(item.created_at).toLocaleDateString()}</span>
//           </div>
//         </div>
//         <Badge variant={item.is_active ? "default" : "outline"}>{item.is_active ? "Aktif" : "Nonaktif"}</Badge>
//       </div>
//       {item.description && <CardDescription>{item.description}</CardDescription>}
//     </CardHeader>
//     <CardContent className="space-y-2 text-sm text-muted-foreground">
//       <p>Kapasitas: {item.capacity ?? "-"}</p>
//       <p>Santri: {item.students_count ?? 0}</p>
//       <p>Guru: {item.teachers_count ?? 0}</p>
//       {item.fan_id && (
//         <Link href={`/fans/${item.fan_id}`} className="text-primary">
//           {item.fan_name ?? "Lihat FAN"}
//         </Link>
//       )}
//     </CardContent>
//     <CardFooter className="flex flex-wrap gap-2">
//       <Button variant="outline" size="sm" asChild>
//         <Link href={`/classes/${item.id}`}>Detail</Link>
//       </Button>
//       <Button variant="outline" size="sm" onClick={() => onEdit(item)}>
//         Edit
//       </Button>
//       <Button variant="ghost" size="sm" className="text-destructive" onClick={() => onDelete(item)}>
//         Hapus
//       </Button>
//     </CardFooter>
//   </Card>
// );

// const CardsSkeleton = () => (
//   <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
//     {Array.from({ length: 6 }).map((_, index) => (
//       <Card key={index} className="border-dashed">
//         <CardContent className="space-y-3 p-6">
//           <Skeleton className="h-6 w-1/2" />
//           <Skeleton className="h-4 w-1/3" />
//           <Skeleton className="h-4 w-full" />
//           <Skeleton className="h-4 w-3/4" />
//         </CardContent>
//       </Card>
//     ))}
//   </div>
// );
    const stored = window.localStorage.getItem("classes:viewMode");
    return stored === "cards" || stored === "table" ? stored : "table";
  });

  const debouncedSearch = useDebounce(search, 500);
  const { data: fanOptions, isLoading: isFanLoading } = useFanOptions({
    dormitoryId: dormitoryFilter === "all" ? undefined : dormitoryFilter,
    enabled: dormitoryFilter !== "all",
  });

  const queryParams: ClassListParams = {
    page: pagination.pageIndex + 1,
    page_size: pagination.pageSize,
    search: debouncedSearch || undefined,
    fan_id: fanFilter === "all" ? undefined : fanFilter,
    level: levelFilter === "all" ? undefined : levelFilter,
  };

  const shouldLoadClasses = fanFilter !== "all";
  const { data, isLoading, isFetching, refetch } = useClassList(queryParams, {
    enabled: shouldLoadClasses,
  });
  const classes = data?.classes ?? [];
  const totalRows = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil((totalRows || 1) / pagination.pageSize));
  const canGoPrev = pagination.pageIndex > 0;
  const canGoNext = pagination.pageIndex < Math.max(totalPages - 1, 0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("classes:viewMode", viewMode);
  }, [viewMode]);

  const invalidateClasses = () =>
    queryClient.invalidateQueries({ queryKey: classQueryKeys.all });

  const handleSuccess = (message: string) => {
    notifySuccess(message);
    invalidateClasses();
    setIsDialogOpen(false);
    setEditingClass(null);
    setDeleteTarget(null);
  };

  const createMutation = useMutation({
    mutationFn: (values: UpsertClassPayload) => createClass(values),
    onSuccess: () => handleSuccess("Class berhasil dibuat"),
    onError: (err: unknown) => notifyError(err instanceof Error ? err.message : "Gagal membuat class"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: string; values: UpsertClassPayload }) => updateClass(id, values),
    onSuccess: () => handleSuccess("Class berhasil diperbarui"),
    onError: (err: unknown) => notifyError(err instanceof Error ? err.message : "Gagal memperbarui class"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteClass(id),
    onSuccess: () => handleSuccess("Class berhasil dihapus"),
    onError: (err: unknown) => notifyError(err instanceof Error ? err.message : "Gagal menghapus class"),
  });

  const handleEdit = useCallback((item: ClassItem) => {
    setEditingClass(item);
    setIsDialogOpen(true);
  }, []);

  const handleDeleteRequest = useCallback((item: ClassItem) => {
    setDeleteTarget(item);
  }, []);

  const handleViewModeChange = useCallback((mode: ViewMode) => {
    setViewMode(mode);
  }, []);

  const goToPrevPage = useCallback(() => {
    setPagination((prev) => ({ ...prev, pageIndex: Math.max(prev.pageIndex - 1, 0) }));
  }, []);

  const goToNextPage = useCallback(() => {
    setPagination((prev) => ({ ...prev, pageIndex: Math.min(prev.pageIndex + 1, Math.max(totalPages - 1, 0)) }));
  }, [totalPages]);

  const columns = useMemo<ColumnDef<ClassItem>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Nama Class",
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="font-semibold">{row.original.name}</p>
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              {row.original.level && <Badge variant="outline">{row.original.level}</Badge>}
              <span>Dibuat {new Date(row.original.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "fan_name",
        header: "FAN",
        cell: ({ row }) =>
          row.original.fan_id ? (
            <Link href={`/fans/${row.original.fan_id}`} className="text-primary">
              {row.original.fan_name ?? "-"}
            </Link>
          ) : (
            "-"
          ),
      },
      {
        accessorKey: "capacity",
        header: "Kapasitas",
        cell: ({ row }) => row.original.capacity ?? "-",
      },
      {
        accessorKey: "students_count",
        header: "Santri",
        cell: ({ row }) => row.original.students_count ?? 0,
      },
      {
        accessorKey: "teachers_count",
        header: "Guru",
        cell: ({ row }) => row.original.teachers_count ?? 0,
      },
      {
        accessorKey: "is_active",
        header: "Status",
        cell: ({ row }) => (
          <Badge className={row.original.is_active ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}>
            {row.original.is_active ? "Aktif" : "Nonaktif"}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "Aksi",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontalIcon className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/classes/${row.original.id}`}>Detail</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleEdit(row.original)}>
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => handleDeleteRequest(row.original)}>
                Hapus
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [handleDeleteRequest, handleEdit],
  );

  const handleDormitoryChange = (value: string) => {
    setDormitoryFilter(value);
    setFanFilter("all");
  };

  const handleResetFilters = () => {
    setSearch("");
    setDormitoryFilter("all");
    setFanFilter("all");
    setLevelFilter(levelOptions[0]?.value ?? "all");
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary">Academic Structure</p>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <LayersIcon className="size-6 text-primary" /> Class Management
          </h1>
          <p className="text-muted-foreground">Kelola kelas berdasarkan FAN, kapasitas, dan status aktifnya.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={!shouldLoadClasses || isFetching}>
            <RefreshCwIcon className="mr-2 size-4" /> {isFetching ? "Menyegarkan" : "Refresh"}
          </Button>
          <Button
            onClick={() => {
              setEditingClass(null);
              setIsDialogOpen(true);
            }}
          >
            <PlusIcon className="mr-2 size-4" /> Tambah Class
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                className="w-full sm:w-64"
                placeholder="Cari nama kelas..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Separator orientation="vertical" className="hidden h-6 sm:block" />
              <Button variant="ghost" className="gap-2" onClick={() => setIsFilterOpen((prev) => !prev)}>
                <FilterIcon className="size-4" /> Filter
                <ChevronDownIcon className="size-4" />
              </Button>
              {(search || fanFilter !== "all" || levelFilter !== "all") && (
                <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                  Reset
                </Button>
              )}
            </div>
            <ViewModeToggle value={viewMode} onChange={handleViewModeChange} />
          </div>
        </CardHeader>
        <Collapsible open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <CollapsibleContent>
            <CardContent className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Filter Dormitory</Label>
                <Select value={dormitoryFilter} onValueChange={handleDormitoryChange} disabled={isDormLoading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih dormitory" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Pilih dormitory</SelectItem>
                    {(dormitoryOptions ?? []).map((dormitory) => (
                      <SelectItem key={dormitory.id} value={dormitory.id}>
                        {dormitory.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Filter FAN</Label>
                <Select
                  value={fanFilter}
                  onValueChange={setFanFilter}
                  disabled={dormitoryFilter === "all" || isFanLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih FAN" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all" disabled>
                      {dormitoryFilter === "all" ? "Pilih dormitory terlebih dahulu" : "Pilih FAN"}
                    </SelectItem>
                    {(fanOptions?.fans ?? []).map((fan) => (
                      <SelectItem key={fan.id} value={fan.id}>
                        {fan.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {dormitoryFilter === "all" && (
                  <p className="text-xs text-muted-foreground">Pilih dormitory untuk menampilkan daftar FAN.</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Level</Label>
                <Select value={levelFilter} onValueChange={setLevelFilter}>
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

      {!shouldLoadClasses ? (
        <Card className="border-dashed border-muted-foreground/30">
          <CardHeader>
            <CardTitle>Pilih filter terlebih dahulu</CardTitle>
            <CardDescription>
              Tentukan Dormitory dan FAN untuk melihat daftar kelas yang relevan.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : viewMode === "table" ? (
        <DataTable
          columns={columns}
          data={classes}
          isLoading={isLoading}
          manualPagination
          paginationState={pagination}
          onPaginationChange={setPagination}
          totalRows={totalRows}
          pageSize={PAGE_SIZE}
          emptyTitle="Belum ada kelas"
          emptyDescription="Buat kelas pertama Anda untuk mengatur santri per FAN."
        />
      ) : (
        <section className="space-y-4">
          {isLoading ? (
            <CardsSkeleton />
          ) : classes.length > 0 ? (
            <>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {classes.map((classItem) => (
                  <ClassCard
                    key={classItem.id}
                    item={classItem}
                    onEdit={handleEdit}
                    onDelete={handleDeleteRequest}
                  />
                ))}
              </div>
              {totalRows > pagination.pageSize && (
                <Card className="border-muted">
                  <CardFooter className="flex flex-wrap items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">
                      Halaman {pagination.pageIndex + 1} dari {Math.max(totalPages, 1)}
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={goToPrevPage} disabled={!canGoPrev}>
                        Sebelumnya
                      </Button>
                      <Button variant="outline" size="sm" onClick={goToNextPage} disabled={!canGoNext}>
                        Selanjutnya
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              )}
            </>
          ) : (
            <Card className="border-dashed border-muted-foreground/30">
              <CardHeader>
                <CardTitle>Belum ada kelas</CardTitle>
                <CardDescription>Buat kelas pertama Anda untuk mengatur santri per FAN.</CardDescription>
              </CardHeader>
            </Card>
          )}
        </section>
      )}

      <ClassFormDialog
        open={isDialogOpen || Boolean(editingClass)}
        onOpenChange={(open) => {
          if (!open) {
            setIsDialogOpen(false);
            setEditingClass(null);
          }
        }}
        mode={editingClass ? "edit" : "create"}
        defaultValues={editingClass ?? undefined}
        onSubmit={(values) =>
          editingClass ? updateMutation.mutate({ id: editingClass.id, values }) : createMutation.mutate(values)
        }
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus class?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Class &ldquo;{deleteTarget?.name}&rdquo; akan dihapus permanen.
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

const ViewModeToggle = ({ value, onChange }: { value: ViewMode; onChange: (value: ViewMode) => void }) => (
  <div className="flex items-center gap-1 rounded-md border bg-muted/40 p-1">
    {viewModeOptions.map((option) => {
      const Icon = option.icon;
      const isActive = value === option.value;
      return (
        <Button
          key={option.value}
          size="sm"
          variant={isActive ? "default" : "ghost"}
          className={isActive ? "" : "text-muted-foreground"}
          onClick={() => onChange(option.value)}
        >
          <Icon className="mr-1 size-4" />
          {option.label}
        </Button>
      );
    })}
  </div>
);

const ClassCard = ({
  item,
  onEdit,
  onDelete,
}: {
  item: ClassItem;
  onEdit: (item: ClassItem) => void;
  onDelete: (item: ClassItem) => void;
}) => (
  <Card className="flex flex-col border-dashed">
    <CardHeader className="space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <CardTitle className="text-xl">{item.name}</CardTitle>
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {item.level && <Badge variant="secondary">{item.level}</Badge>}
            <span>Dibuat {new Date(item.created_at).toLocaleDateString()}</span>
          </div>
        </div>
        <Badge variant={item.is_active ? "default" : "outline"}>{item.is_active ? "Aktif" : "Nonaktif"}</Badge>
      </div>
      {item.description && <CardDescription>{item.description}</CardDescription>}
    </CardHeader>
    <CardContent className="space-y-2 text-sm text-muted-foreground">
      <p>Kapasitas: {item.capacity ?? "-"}</p>
      <p>Santri: {item.students_count ?? 0}</p>
      <p>Guru: {item.teachers_count ?? 0}</p>
      {item.fan_id && (
        <Link href={`/fans/${item.fan_id}`} className="text-primary">
          {item.fan_name ?? "Lihat FAN"}
        </Link>
      )}
    </CardContent>
    <CardFooter className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" asChild>
        <Link href={`/classes/${item.id}`}>Detail</Link>
      </Button>
      <Button variant="outline" size="sm" onClick={() => onEdit(item)}>
        Edit
      </Button>
      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => onDelete(item)}>
        Hapus
      </Button>
    </CardFooter>
  </Card>
);

const CardsSkeleton = () => (
  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
    {Array.from({ length: 6 }).map((_, index) => (
      <Card key={index} className="border-dashed">
        <CardContent className="space-y-3 p-6">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </CardContent>
      </Card>
    ))}
  </div>
);
