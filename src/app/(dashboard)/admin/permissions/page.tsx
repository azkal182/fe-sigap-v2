"use client";

import { useMemo, useState } from "react";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import {
  FilterIcon,
  ListChecksIcon,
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
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { usePermissionList } from "@/features/admin/hooks/use-permission-list";
import type { Permission } from "@/features/admin/types";

const PAGE_SIZE = 50;

export default function PermissionsPage() {
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });

  const { data, isLoading, isFetching, refetch } = usePermissionList();
  const allPermissions = data?.permissions ?? [];

  // Client-side filtering
  const filteredPermissions = useMemo(() => {
    if (!search) return allPermissions;
    const searchLower = search.toLowerCase();
    return allPermissions.filter(
      (perm) =>
        perm.name.toLowerCase().includes(searchLower) ||
        perm.slug.toLowerCase().includes(searchLower) ||
        perm.resource?.toLowerCase().includes(searchLower) ||
        perm.action?.toLowerCase().includes(searchLower)
    );
  }, [allPermissions, search]);

  // Group permissions by resource
  const groupedPermissions = useMemo(() => {
    const groups: Record<string, Permission[]> = {};
    filteredPermissions.forEach((perm) => {
      const resource = perm.resource || "Other";
      if (!groups[resource]) {
        groups[resource] = [];
      }
      groups[resource].push(perm);
    });
    return groups;
  }, [filteredPermissions]);

  const columns = useMemo<ColumnDef<Permission>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Permission Name",
        cell: ({ row }) => (
          <div className="space-y-1">
            <p className="font-semibold">{row.original.name}</p>
            <p className="text-xs text-muted-foreground font-mono">{row.original.slug}</p>
          </div>
        ),
      },
      {
        accessorKey: "resource",
        header: "Resource",
        cell: ({ row }) => (
          <Badge variant="secondary" className="capitalize">
            {row.original.resource || "-"}
          </Badge>
        ),
      },
      {
        accessorKey: "action",
        header: "Action",
        cell: ({ row }) => (
          <Badge variant="outline" className="capitalize">
            {row.original.action || "-"}
          </Badge>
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
            <ListChecksIcon className="size-6 text-primary" /> Permissions
          </h1>
          <p className="text-muted-foreground">
            Daftar semua permissions yang tersedia dalam sistem.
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
                placeholder="Search permissions..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Separator orientation="vertical" className="hidden h-6 sm:block" />
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FilterIcon className="size-4" />
                {filteredPermissions.length} of {allPermissions.length} permissions
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Grouped View */}
      <div className="space-y-4">
        {Object.entries(groupedPermissions).map(([resource, permissions]) => (
          <Card key={resource}>
            <CardHeader>
              <CardTitle className="text-lg capitalize">{resource}</CardTitle>
              <CardDescription>
                {permissions.length} {permissions.length === 1 ? "permission" : "permissions"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                columns={columns}
                data={permissions}
                isLoading={isLoading}
                pageSize={permissions.length}
                emptyTitle="No permissions found"
                emptyDescription="No permissions match your search criteria."
              />
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPermissions.length === 0 && !isLoading && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <ListChecksIcon className="size-12 text-muted-foreground/50" />
            <h3 className="mt-4 text-lg font-semibold">No permissions found</h3>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search criteria.
            </p>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
