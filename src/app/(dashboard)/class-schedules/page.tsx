"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import {
  CalendarIcon,
  ChevronDownIcon,
  FilterIcon,
  LayoutGridIcon,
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
import { notifyError, notifySuccess } from "@/lib/notifications";
import { useDebounce } from "@/hooks/use-debounce";
import { useScheduleList } from "@/features/schedules/hooks/use-schedule-list";
import { deleteClassSchedule } from "@/features/schedules/api/schedules";
import { scheduleQueryKeys } from "@/features/schedules/hooks/query-keys";
import { WeeklyCalendar } from "@/features/schedules/components/weekly-calendar";
import type { ClassSchedule, ClassScheduleListParams } from "@/features/schedules/types";

const PAGE_SIZE = 20;

type ViewMode = "table" | "calendar";

const dayOptions = [
  { label: "Semua Hari", value: "all" },
  { label: "Senin", value: "monday" },
  { label: "Selasa", value: "tuesday" },
  { label: "Rabu", value: "wednesday" },
  { label: "Kamis", value: "thursday" },
  { label: "Jumat", value: "friday" },
  { label: "Sabtu", value: "saturday" },
  { label: "Minggu", value: "sunday" },
];

const viewModeOptions: { label: string; value: ViewMode; icon: typeof TableIcon }[] = [
  { label: "Table", value: "table", icon: TableIcon },
  { label: "Calendar", value: "calendar", icon: CalendarIcon },
];

export default function SchedulesPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [dayFilter, setDayFilter] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ClassSchedule | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window === "undefined") {
      return "table";
    }
    const stored = window.localStorage.getItem("class-schedules:viewMode");
    return stored === "calendar" || stored === "table" ? stored : "table";
  });

  const debouncedSearch = useDebounce(search, 500);

  const queryParams: ClassScheduleListParams = {
    page: pagination.pageIndex + 1,
    page_size: pagination.pageSize,
    day_of_week: dayFilter === "all" ? undefined : dayFilter,
  };

  const { data, isLoading, isFetching, refetch } = useScheduleList(queryParams);
  const schedules = data?.schedules ?? [];
  const totalRows = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil((totalRows || 1) / pagination.pageSize));

  const invalidateSchedules = () =>
    queryClient.invalidateQueries({ queryKey: scheduleQueryKeys.all });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteClassSchedule(id),
    onSuccess: () => {
      notifySuccess("Schedule berhasil dihapus");
      invalidateSchedules();
      setDeleteTarget(null);
    },
    onError: (err: unknown) => notifyError(err instanceof Error ? err.message : "Gagal menghapus schedule"),
  });

  const columns = useMemo<ColumnDef<ClassSchedule>[]>(
    () => [
      {
        accessorKey: "class_name",
        header: "Class",
        cell: ({ row }) => (
          <div className="space-y-1">
            <Link href={`/classes/${row.original.class_id}`} className="font-semibold text-primary hover:underline">
              {row.original.class_name ?? "Class"}
            </Link>
            <p className="text-xs text-muted-foreground">{row.original.subject_name ?? "-"}</p>
          </div>
        ),
      },
      {
        accessorKey: "teacher_name",
        header: "Teacher",
        cell: ({ row }) => row.original.teacher_name ?? "-",
      },
      {
        accessorKey: "day_of_week",
        header: "Day",
        cell: ({ row }) => (
          <Badge variant="outline" className="capitalize">
            {row.original.day_of_week}
          </Badge>
        ),
      },
      {
        accessorKey: "time",
        header: "Time",
        cell: ({ row }) => {
          if (row.original.slot_name) {
            return (
              <div className="space-y-1">
                <Badge variant="secondary" className="text-xs">
                  {row.original.slot_name}
                </Badge>
                <p className="text-xs text-muted-foreground">
                  {row.original.start_time} - {row.original.end_time}
                </p>
              </div>
            );
          }
          return (
            <span className="text-sm">
              {row.original.start_time ?? "-"} - {row.original.end_time ?? "-"}
            </span>
          );
        },
      },
      {
        accessorKey: "location",
        header: "Location",
        cell: ({ row }) => row.original.location ?? "-",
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
              <DropdownMenuItem asChild>
                <Link href={`/class-schedules/${row.original.id}`}>View Detail</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/classes/${row.original.class_id}`}>View Class</Link>
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive" onClick={() => setDeleteTarget(row.original)}>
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
    setDayFilter("all");
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary">Academic Structure</p>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <CalendarIcon className="size-6 text-primary" /> Class Schedules
          </h1>
          <p className="text-muted-foreground">Kelola jadwal kelas, waktu, dan pengajar.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCwIcon className="mr-2 size-4" /> {isFetching ? "Refreshing" : "Refresh"}
          </Button>
          <Button asChild>
            <Link href="/class-schedules/create">
              <PlusIcon className="mr-2 size-4" /> Add Schedule
            </Link>
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                className="w-full sm:w-64"
                placeholder="Search schedules..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Separator orientation="vertical" className="hidden h-6 sm:block" />
              <Button variant="ghost" className="gap-2" onClick={() => setIsFilterOpen((prev) => !prev)}>
                <FilterIcon className="size-4" /> Filter
                <ChevronDownIcon className="size-4" />
              </Button>
              {dayFilter !== "all" && (
                <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                  Reset
                </Button>
              )}
            </div>
            <ViewModeToggle value={viewMode} onChange={setViewMode} />
          </div>
        </CardHeader>
        <Collapsible open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <CollapsibleContent>
            <CardContent className="grid gap-6 md:grid-cols-3">
              <div className="space-y-2">
                <Label>Day of Week</Label>
                <Select value={dayFilter} onValueChange={setDayFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select day" />
                  </SelectTrigger>
                  <SelectContent>
                    {dayOptions.map((option) => (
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

      {viewMode === "table" ? (
        <DataTable
          columns={columns}
          data={schedules}
          isLoading={isLoading}
          manualPagination
          paginationState={pagination}
          onPaginationChange={setPagination}
          totalRows={totalRows}
          pageSize={PAGE_SIZE}
          emptyTitle="No schedules found"
          emptyDescription="Create schedules to organize class sessions."
        />
      ) : (
        <WeeklyCalendar schedules={schedules} isLoading={isLoading} />
      )}

      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete schedule?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The schedule will be permanently deleted.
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
