"use client";

import { useMemo, useState } from "react";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import {
  CalendarIcon,
  FilterIcon,
  HistoryIcon,
  RefreshCwIcon,
  XIcon,
} from "lucide-react";

import { DataTable } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useDebounce } from "@/hooks/use-debounce";
import { useAuditLogList } from "@/features/admin/hooks/use-audit-log-list";
import type { AuditLog, AuditLogListParams } from "@/features/admin/types";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const PAGE_SIZE = 20;

const ACTION_COLORS: Record<string, string> = {
  create: "bg-green-500/10 text-green-700 dark:text-green-400",
  update: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  delete: "bg-red-500/10 text-red-700 dark:text-red-400",
  login: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
  logout: "bg-gray-500/10 text-gray-700 dark:text-gray-400",
};

export default function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [resourceFilter, setResourceFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("");
  const [dateFrom, setDateFrom] = useState<Date>();
  const [dateTo, setDateTo] = useState<Date>();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });

  const debouncedSearch = useDebounce(search, 500);
  const debouncedUserFilter = useDebounce(userFilter, 500);

  const queryParams: AuditLogListParams = {
    page: pagination.pageIndex + 1,
    page_size: pagination.pageSize,
    action: actionFilter === "all" ? undefined : actionFilter,
    resource_type: resourceFilter === "all" ? undefined : resourceFilter,
    user_id: debouncedUserFilter || undefined,
    date_from: dateFrom ? format(dateFrom, "yyyy-MM-dd") : undefined,
    date_to: dateTo ? format(dateTo, "yyyy-MM-dd") : undefined,
  };

  const { data, isLoading, isFetching, refetch } = useAuditLogList(queryParams);
  
  // Client-side search filtering (API doesn't support search param)
  const allLogs = data?.logs ?? [];
  const logs = debouncedSearch
    ? allLogs.filter((log) => {
        const searchLower = debouncedSearch.toLowerCase();
        return (
          log.user_name?.toLowerCase().includes(searchLower) ||
          log.action.toLowerCase().includes(searchLower) ||
          log.resource_type?.toLowerCase().includes(searchLower) ||
          log.details?.toLowerCase().includes(searchLower) ||
          log.ip_address?.toLowerCase().includes(searchLower)
        );
      })
    : allLogs;
  const totalRows = data?.total ?? 0;

  const activeFiltersCount = [
    actionFilter !== "all",
    resourceFilter !== "all",
    userFilter !== "",
    dateFrom !== undefined,
    dateTo !== undefined,
  ].filter(Boolean).length;

  const clearFilters = () => {
    setActionFilter("all");
    setResourceFilter("all");
    setUserFilter("");
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  const columns = useMemo<ColumnDef<AuditLog>[]>(
    () => [
      {
        accessorKey: "created_at",
        header: "Timestamp",
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="font-medium">
              {new Date(row.original.created_at).toLocaleDateString()}
            </p>
            <p className="text-xs text-muted-foreground">
              {new Date(row.original.created_at).toLocaleTimeString()}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "user_name",
        header: "User",
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="font-semibold">{row.original.user_name || "System"}</p>
            <p className="text-xs text-muted-foreground font-mono">
              ID: {row.original.user_id}
            </p>
          </div>
        ),
      },
      {
        accessorKey: "action",
        header: "Action",
        cell: ({ row }) => (
          <Badge
            variant="outline"
            className={cn(
              "capitalize",
              ACTION_COLORS[row.original.action] || "bg-gray-500/10",
            )}
          >
            {row.original.action}
          </Badge>
        ),
      },
      {
        accessorKey: "resource_type",
        header: "Resource",
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="font-medium capitalize">{row.original.resource_type || "-"}</p>
            {row.original.resource_id && (
              <p className="text-xs text-muted-foreground font-mono">
                ID: {row.original.resource_id}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: "details",
        header: "Details",
        cell: ({ row }) => (
          <p className="max-w-md truncate text-sm text-muted-foreground">
            {row.original.details || "-"}
          </p>
        ),
      },
      {
        accessorKey: "ip_address",
        header: "IP Address",
        cell: ({ row }) => (
          <p className="font-mono text-xs">{row.original.ip_address || "-"}</p>
        ),
      },
    ],
    [],
  );

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary">Administration</p>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <HistoryIcon className="size-6 text-primary" /> Audit Logs
          </h1>
          <p className="text-muted-foreground">
            Track all system activities and user actions.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCwIcon className="mr-2 size-4" /> {isFetching ? "Refreshing" : "Refresh"}
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                className="w-full sm:w-64"
                placeholder="Search logs..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Separator orientation="vertical" className="hidden h-6 sm:block" />
              <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <FilterIcon className="mr-2 size-4" />
                    Filters
                    {activeFiltersCount > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80" align="start">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">Filters</h4>
                      {activeFiltersCount > 0 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={clearFilters}
                        >
                          Clear all
                        </Button>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Action</label>
                      <Select value={actionFilter} onValueChange={setActionFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="All actions" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All actions</SelectItem>
                          <SelectItem value="create">Create</SelectItem>
                          <SelectItem value="update">Update</SelectItem>
                          <SelectItem value="delete">Delete</SelectItem>
                          <SelectItem value="login">Login</SelectItem>
                          <SelectItem value="logout">Logout</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Resource</label>
                      <Select value={resourceFilter} onValueChange={setResourceFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="All resources" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All resources</SelectItem>
                          <SelectItem value="user">Users</SelectItem>
                          <SelectItem value="role">Roles</SelectItem>
                          <SelectItem value="permission">Permissions</SelectItem>
                          <SelectItem value="class">Classes</SelectItem>
                          <SelectItem value="dormitory">Dormitories</SelectItem>
                          <SelectItem value="student">Students</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">User ID</label>
                      <Input
                        placeholder="Filter by user ID"
                        value={userFilter}
                        onChange={(e) => setUserFilter(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Date From</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !dateFrom && "text-muted-foreground",
                            )}
                          >
                            <CalendarIcon className="mr-2 size-4" />
                            {dateFrom ? format(dateFrom, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={dateFrom}
                            onSelect={setDateFrom}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      {dateFrom && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDateFrom(undefined)}
                          className="w-full"
                        >
                          <XIcon className="mr-2 size-4" />
                          Clear
                        </Button>
                      )}
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Date To</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !dateTo && "text-muted-foreground",
                            )}
                          >
                            <CalendarIcon className="mr-2 size-4" />
                            {dateTo ? format(dateTo, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={dateTo}
                            onSelect={setDateTo}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      {dateTo && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDateTo(undefined)}
                          className="w-full"
                        >
                          <XIcon className="mr-2 size-4" />
                          Clear
                        </Button>
                      )}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardHeader>
      </Card>

      <DataTable
        columns={columns}
        data={logs}
        isLoading={isLoading}
        manualPagination
        paginationState={pagination}
        onPaginationChange={setPagination}
        totalRows={totalRows}
        pageSize={PAGE_SIZE}
        emptyTitle="No audit logs found"
        emptyDescription="No system activities match your search criteria."
      />
    </section>
  );
}
