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
  UsersIcon,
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
import { useUserList } from "@/features/admin/hooks/use-user-list";
import { deleteUser, updateUser } from "@/features/admin/api/users";
import { userQueryKeys } from "@/features/admin/hooks/query-keys";
import { UserFormDialog } from "@/features/admin/components/user-form-dialog";
import { ResetPasswordDialog } from "@/features/admin/components/reset-password-dialog";
import type { User, UserListParams } from "@/features/admin/types";

const PAGE_SIZE = 20;

export default function UsersPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<User | null>(null);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [resetPasswordTarget, setResetPasswordTarget] = useState<User | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: PAGE_SIZE });

  const debouncedSearch = useDebounce(search, 500);

  const queryParams: UserListParams = {
    page: pagination.pageIndex + 1,
    page_size: pagination.pageSize,
    search: debouncedSearch || undefined,
    is_active: activeFilter === "all" ? undefined : activeFilter === "active",
  };

  const { data, isLoading, isFetching, refetch } = useUserList(queryParams);
  const users = data?.users ?? [];
  const totalRows = data?.total ?? 0;

  const invalidateUsers = () =>
    queryClient.invalidateQueries({ queryKey: userQueryKeys.all });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      notifySuccess("User berhasil dihapus");
      invalidateUsers();
      setDeleteTarget(null);
    },
    onError: (err: unknown) => notifyError(err instanceof Error ? err.message : "Gagal menghapus user"),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      updateUser(id, { is_active }),
    onSuccess: (_, variables) => {
      notifySuccess(`User berhasil ${variables.is_active ? "diaktifkan" : "dinonaktifkan"}`);
      invalidateUsers();
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal mengubah status user"),
  });

  const columns = useMemo<ColumnDef<User>[]>(
    // eslint-disable-next-line react-hooks/exhaustive-deps
    () => [
      {
        accessorKey: "username",
        header: "Username",
        cell: ({ row }) => (
          <div className="space-y-1">
            <Link
              href={`/admin/users/${row.original.id}`}
              className="font-semibold text-primary hover:underline"
            >
              {row.original.username}
            </Link>
            <p className="text-xs text-muted-foreground">{row.original.name}</p>
          </div>
        ),
      },
      {
        accessorKey: "roles",
        header: "Roles",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.roles && row.original.roles.length > 0 ? (
              row.original.roles.map((role, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {role}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">No roles</span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "dormitories",
        header: "Dormitories",
        cell: ({ row }) => {
          const dormCount = row.original.dormitories?.length ?? 0;
          return dormCount > 0 ? (
            <Badge variant="outline" className="text-xs">
              {dormCount} {dormCount === 1 ? "dormitory" : "dormitories"}
            </Badge>
          ) : (
            <span className="text-sm text-muted-foreground">-</span>
          );
        },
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
                <Link href={`/admin/users/${row.original.id}`}>View Detail</Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setEditTarget(row.original);
                  setFormMode("edit");
                  setFormOpen(true);
                }}
              >
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem>Manage Roles</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setResetPasswordTarget(row.original)}>
                Reset Password
              </DropdownMenuItem>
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
            <UsersIcon className="size-6 text-primary" /> User Management
          </h1>
          <p className="text-muted-foreground">
            Kelola pengguna, roles, dan akses sistem.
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
            <PlusIcon className="mr-2 size-4" /> Create User
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <Input
                className="w-full sm:w-64"
                placeholder="Search users..."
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
        data={users}
        isLoading={isLoading}
        manualPagination
        paginationState={pagination}
        onPaginationChange={setPagination}
        totalRows={totalRows}
        pageSize={PAGE_SIZE}
        emptyTitle="No users found"
        emptyDescription="Create users to manage system access and permissions."
      />

      {/* User Form Dialog */}
      <UserFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        user={editTarget}
        mode={formMode}
      />

      {/* Reset Password Dialog */}
      <ResetPasswordDialog
        open={Boolean(resetPasswordTarget)}
        onOpenChange={(open) => !open && setResetPasswordTarget(null)}
        user={resetPasswordTarget}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete user?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. User &ldquo;{deleteTarget?.username}&rdquo; will be permanently deleted.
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
