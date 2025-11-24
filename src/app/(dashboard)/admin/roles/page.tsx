"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef, PaginationState } from "@tanstack/react-table";
import {
  ChevronDownIcon,
  FilterIcon,
  MoreHorizontalIcon,
  PlusIcon,
  RefreshCwIcon,
  ShieldIcon,
} from "lucide-react";

import { DataTable } from "@/components/data-table/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import { useRoleList } from "@/features/admin/hooks/use-role-list";
import { deleteRole, updateRole } from "@/features/admin/api/roles";
import { roleQueryKeys } from "@/features/admin/hooks/query-keys";
import { RoleFormDialog } from "@/features/admin/components/role-form-dialog";
import type { Role, RoleListParams } from "@/features/admin/types";

const PAGE_SIZE = 20;

export default function RolesPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Role | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Role | null>(null);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });

  const debouncedSearch = useDebounce(search, 500);

  const queryParams: RoleListParams = {
    page: pagination.pageIndex + 1,
    page_size: pagination.pageSize,
    search: debouncedSearch || undefined,
    is_active: activeFilter === "all" ? undefined : activeFilter === "active",
  };

  const { data, isLoading, isFetching, refetch } = useRoleList(queryParams);
  const roles = data?.roles ?? [];
  const totalRows = data?.total ?? 0;

  const invalidateRoles = () =>
    queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteRole(id),
    onSuccess: () => {
      notifySuccess("Role berhasil dihapus");
      invalidateRoles();
      setDeleteTarget(null);
    },
    onError: (err: unknown) => notifyError(err instanceof Error ? err.message : "Gagal menghapus role"),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      updateRole(id, { is_active }),
    onSuccess: (_, variables) => {
      notifySuccess(`Role berhasil ${variables.is_active ? "diaktifkan" : "dinonaktifkan"}`);
      invalidateRoles();
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal mengubah status role"),
  });

  const columns = useMemo<ColumnDef<Role>[]>(
    // eslint-disable-next-line react-hooks/exhaustive-deps
    () => [
      {
        accessorKey: "name",
        header: "Role Name",
        cell: ({ row }) => (
          <div className="space-y-1">
            <Link
              href={`/admin/roles/${row.original.id}`}
              className="font-semibold text-primary hover:underline"
            >
              {row.original.name}
            </Link>
            <p className="text-xs text-muted-foreground">{row.original.slug}</p>
          </div>
        ),
      },
      {
        accessorKey: "permissions",
        header: "Permissions",
        cell: ({ row }) => {
          const permCount = row.original.permissions?.length ?? 0;
          return (
            <Badge variant="secondary" className="text-xs">
              {permCount} {permCount === 1 ? "permission" : "permissions"}
            </Badge>
          );
        },
      },
      {
        accessorKey: "is_protected",
        header: "Protected",
        cell: ({ row }) =>
          row.original.is_protected ? (
            <Badge variant="outline" className="text-xs">
              <ShieldIcon className="mr-1 size-3" />
              Protected
            </Badge>
          ) : (
            <span className="text-sm text-muted-foreground">-</span>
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
        accessorKey: "created_at",
        header: "Created",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {new Date(row.original.created_at).toLocaleDateString()}
          </span>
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
                <Link href={`/admin/roles/${row.original.id}`}>View Detail</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={row.original.is_protected}
                onClick={() => {
                  setEditTarget(row.original);
                  setFormMode("edit");
                  setFormOpen(true);
                }}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem>Manage Permissions</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  toggleActiveMutation.mutate({
                    id: row.original.id,
                    is_active: !row.original.is_active,
                  })
                }
              >
                {row.original.is_active ? "Deactivate" : "Activate"}
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => setDeleteTarget(row.original)}
                disabled={row.original.is_protected}
              >
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const handleResetFilters = () => {
    setSearch("");
    setActiveFilter("all");
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary">Administration</p>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <ShieldIcon className="size-6 text-primary" /> Role Management
          </h1>
          <p className="text-muted-foreground">
            Kelola roles dan permissions untuk kontrol akses sistem.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCwIcon className="mr-2 size-4" /> {isFetching ? "Refreshing" : "Refresh"}
          </Button>
          <Button
            onClick={() => {
              setEditTarget(null);
              setFormMode("create");
              setFormOpen(true);
            }}
          >
            <PlusIcon className="mr-2 size-4" /> Create Role
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                className="w-full sm:w-64"
                placeholder="Search roles..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <Separator orientation="vertical" className="hidden h-6 sm:block" />
              <Button variant="ghost" className="gap-2" onClick={() => setIsFilterOpen((prev) => !prev)}>
                <FilterIcon className="size-4" /> Filter
                <ChevronDownIcon className="size-4" />
              </Button>
              {activeFilter !== "all" && (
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

      <DataTable
        columns={columns}
        data={roles}
        isLoading={isLoading}
        manualPagination
        paginationState={pagination}
        onPaginationChange={setPagination}
        totalRows={totalRows}
        pageSize={PAGE_SIZE}
        emptyTitle="No roles found"
        emptyDescription="Create roles to manage user permissions and access control."
      />

      {/* Role Form Dialog */}
      <RoleFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        role={editTarget}
        mode={formMode}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete role?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. Role &ldquo;{deleteTarget?.name}&rdquo; will be permanently deleted.
              {deleteTarget?.is_protected && (
                <span className="mt-2 block text-destructive">
                  This is a protected role and cannot be deleted.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending || deleteTarget?.is_protected}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
