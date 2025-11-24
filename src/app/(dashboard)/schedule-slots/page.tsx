"use client";

import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import {
  ClockIcon,
  ChevronDownIcon,
  FilterIcon,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { useDebounce } from "@/hooks/use-debounce";
import { useSlotList } from "@/features/schedules/hooks/use-slot-list";
import { deleteScheduleSlot } from "@/features/schedules/api/slots";
import { slotQueryKeys } from "@/features/schedules/hooks/slot-query-keys";
import { useDormitoryOptions } from "@/features/dormitories/hooks/use-dormitory-options";
import type { ScheduleSlot, ScheduleSlotListParams } from "@/features/schedules/types";

const PAGE_SIZE = 20;

export default function ScheduleSlotsPage() {
  const queryClient = useQueryClient();
  const { data: dormitoryOptions, isLoading: isDormLoading } = useDormitoryOptions();

  const [search, setSearch] = useState("");
  const [dormitoryFilter, setDormitoryFilter] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ScheduleSlot | null>(null);
  const [usedBySlot, setUsedBySlot] = useState<ScheduleSlot | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });

  const debouncedSearch = useDebounce(search, 500);

  const queryParams: ScheduleSlotListParams = {
    page: pagination.pageIndex + 1,
    page_size: pagination.pageSize,
    dormitory_id: dormitoryFilter === "all" ? undefined : dormitoryFilter,
    is_active: activeFilter === "all" ? undefined : activeFilter === "active",
  };

  const shouldLoadSlots = dormitoryFilter !== "all";
  const { data, isLoading, isFetching, refetch } = useSlotList(queryParams, {
    enabled: shouldLoadSlots,
  });
  const slots = data?.slots ?? [];
  const totalRows = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil((totalRows || 1) / pagination.pageSize));

  const invalidateSlots = () =>
    queryClient.invalidateQueries({ queryKey: slotQueryKeys.all });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteScheduleSlot(id),
    onSuccess: () => {
      notifySuccess("Schedule slot berhasil dihapus");
      invalidateSlots();
      setDeleteTarget(null);
    },
    onError: (err: unknown) => notifyError(err instanceof Error ? err.message : "Gagal menghapus slot"),
  });

  const columns = useMemo<ColumnDef<ScheduleSlot>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Slot Name",
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="font-semibold">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">
              Slot #{row.original.slot_number}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "time_range",
        header: "Time Range",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <ClockIcon className="size-4 text-muted-foreground" />
            <span className="font-mono text-sm">
              {row.original.start_time} - {row.original.end_time}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "description",
        header: "Description",
        cell: ({ row }) => (
          <p className="max-w-xs truncate text-sm text-muted-foreground">
            {row.original.description || "-"}
          </p>
        ),
      },
      {
        accessorKey: "is_active",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={row.original.is_active ? "default" : "outline"}>
            {row.original.is_active ? "Active" : "Inactive"}
          </Badge>
        ),
      },
      {
        id: "used_by",
        header: "Used By",
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setUsedBySlot(row.original)}
            className="text-primary"
          >
            View Usage
          </Button>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontalIcon className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Edit</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuItem>
                {row.original.is_active ? "Deactivate" : "Activate"}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => setDeleteTarget(row.original)}
              >
                Delete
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
    setDormitoryFilter("all");
    setActiveFilter("all");
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary">Academic Structure</p>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <ClockIcon className="size-6 text-primary" /> Schedule Slots
          </h1>
          <p className="text-muted-foreground">
            Kelola template waktu yang dapat digunakan kembali untuk jadwal kelas.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={!shouldLoadSlots || isFetching}>
            <RefreshCwIcon className="mr-2 size-4" /> {isFetching ? "Refreshing" : "Refresh"}
          </Button>
          <Button disabled={dormitoryFilter === "all"}>
            <PlusIcon className="mr-2 size-4" /> Create Slot
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                className="w-full sm:w-64"
                placeholder="Search slots..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Separator orientation="vertical" className="hidden h-6 sm:block" />
              <Button variant="ghost" className="gap-2" onClick={() => setIsFilterOpen((prev) => !prev)}>
                <FilterIcon className="size-4" /> Filter
                <ChevronDownIcon className="size-4" />
              </Button>
              {(dormitoryFilter !== "all" || activeFilter !== "all") && (
                <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                  Reset
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <Collapsible open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <CollapsibleContent>
            <CardContent className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Dormitory</Label>
                <Select value={dormitoryFilter} onValueChange={setDormitoryFilter} disabled={isDormLoading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select dormitory" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Dormitories</SelectItem>
                    {(dormitoryOptions ?? []).map((dormitory) => (
                      <SelectItem key={dormitory.id} value={dormitory.id}>
                        {dormitory.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={activeFilter} onValueChange={setActiveFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active Only</SelectItem>
                    <SelectItem value="inactive">Inactive Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </CollapsibleContent>
        </Collapsible>
      </Card>

      {!shouldLoadSlots ? (
        <Card className="border-dashed border-muted-foreground/30">
          <CardHeader>
            <CardTitle>Select Dormitory</CardTitle>
            <CardDescription>
              Pilih dormitory untuk melihat dan mengelola schedule slots.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <DataTable
          columns={columns}
          data={slots}
          isLoading={isLoading}
          manualPagination
          paginationState={pagination}
          onPaginationChange={setPagination}
          totalRows={totalRows}
          pageSize={PAGE_SIZE}
          emptyTitle="No schedule slots found"
          emptyDescription="Create reusable time slots to standardize scheduling across classes."
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete schedule slot?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The slot &ldquo;{deleteTarget?.name}&rdquo; will be permanently deleted.
              {/* TODO: Show warning if slot is used by schedules */}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Used By Dialog */}
      <Dialog open={Boolean(usedBySlot)} onOpenChange={(open) => !open && setUsedBySlot(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Slot Usage: {usedBySlot?.name}</DialogTitle>
            <DialogDescription>
              Schedules using this time slot
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              This feature will show all class schedules using this slot.
            </p>
            {/* TODO: Fetch and display schedules using this slot */}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
