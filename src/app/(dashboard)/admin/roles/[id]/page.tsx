"use client";

import { notFound } from "next/navigation";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  CalendarIcon,
  CheckIcon,
  ShieldIcon,
  XIcon,
} from "lucide-react";
import { use } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { useRoleDetail } from "@/features/admin/hooks/use-role-detail";
import { usePermissionList } from "@/features/admin/hooks/use-permission-list";
import { updateRole, assignPermission, removePermission } from "@/features/admin/api/roles";
import { roleQueryKeys } from "@/features/admin/hooks/query-keys";
import { RoleFormDialog } from "@/features/admin/components/role-form-dialog";

type RoleDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function RoleDetailPage({ params }: RoleDetailPageProps) {
  // eslint-disable-next-line @typescript-eslint/ban-ts-comment
  // @ts-ignore
  const { id } = use(params);
  const queryClient = useQueryClient();
  const { data: role, isLoading } = useRoleDetail(id);
  const { data: permissionsData } = usePermissionList();

  const [editFormOpen, setEditFormOpen] = useState(false);

  const allPermissions = permissionsData?.permissions ?? [];
  const rolePermissions = role?.permissions ?? [];
  console.log(rolePermissions);

  // Group permissions by resource
  const groupedPermissions = allPermissions.reduce((acc, perm) => {
    const resource = perm.resource || "Other";
    if (!acc[resource]) {
      acc[resource] = [];
    }
    acc[resource].push(perm);
    return acc;
  }, {} as Record<string, typeof allPermissions>);

  const toggleActiveMutation = useMutation({
    mutationFn: () =>
      updateRole(id, { is_active: !role?.is_active }),
    onSuccess: () => {
      notifySuccess(`Role ${role?.is_active ? "deactivated" : "activated"} successfully`);
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Failed to update role status"),
  });

  const assignPermissionMutation = useMutation({
    mutationFn: (permissionId: string) => assignPermission(id, permissionId),
    onSuccess: () => {
      notifySuccess("Permission assigned successfully");
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.detail(id) });
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Failed to assign permission"),
  });

  const removePermissionMutation = useMutation({
    mutationFn: (permissionId: string) => removePermission(id, permissionId),
    onSuccess: () => {
      notifySuccess("Permission removed successfully");
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.detail(id) });
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Failed to remove permission"),
  });

  const handlePermissionToggle = (permissionName: string, permissionId: string) => {
    const isAssigned = rolePermissions.includes(permissionName);
    if (isAssigned) {
      removePermissionMutation.mutate(permissionId);
    } else {
      assignPermissionMutation.mutate(permissionId);
    }
  };

  if (!id) {
    notFound();
  }

  if (isLoading) {
    return <RoleDetailSkeleton />;
  }

  if (!role) {
    notFound();
  }

  const isPending =
    toggleActiveMutation.isPending ||
    assignPermissionMutation.isPending ||
    removePermissionMutation.isPending;

  return (
    <section className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <p className="text-sm uppercase tracking-widest text-primary">Role Management</p>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <ShieldIcon className="size-6 text-primary" />
            {role.name}
          </h1>
          <p className="text-muted-foreground font-mono text-sm">{role.slug}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => setEditFormOpen(true)}
            disabled={role.is_protected}
          >
            Edit Role
          </Button>
          <Button
            variant={role.is_active ? "outline" : "default"}
            onClick={() => toggleActiveMutation.mutate()}
            disabled={toggleActiveMutation.isPending}
          >
            {toggleActiveMutation.isPending
              ? "Updating..."
              : role.is_active
                ? "Deactivate"
                : "Activate"}
          </Button>
        </div>
      </header>

      {/* Status Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Role Status</CardTitle>
              <CardDescription>Current role status and information</CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant={role.is_active ? "default" : "outline"} className="text-sm">
                {role.is_active ? "Active" : "Inactive"}
              </Badge>
              {role.is_protected && (
                <Badge variant="outline" className="text-sm">
                  <ShieldIcon className="mr-1 size-3" />
                  Protected
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <ShieldIcon className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Permissions</p>
              <p className="font-semibold">{rolePermissions.length} assigned</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <CalendarIcon className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-semibold">
                {new Date(role.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <CalendarIcon className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Updated</p>
              <p className="font-semibold">
                {new Date(role.updated_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Permissions Management */}
      <Card>
        <CardHeader>
          <CardTitle>Manage Permissions</CardTitle>
          <CardDescription>
            {role.is_protected
              ? "This is a protected system role. Permissions cannot be modified."
              : "Assign or remove permissions for this role"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {Object.entries(groupedPermissions).map(([resource, permissions]) => (
            <div key={resource} className="space-y-3">
              <h3 className="text-sm font-semibold capitalize">{resource}</h3>
              <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                {permissions.map((permission) => {
                  const isAssigned = rolePermissions.includes(permission.name);
                  return (
                    <div
                      key={permission.id}
                      className="flex items-center space-x-2 rounded-lg border p-3"
                    >
                      <Checkbox
                        id={permission.id}
                        checked={isAssigned}
                        onCheckedChange={() =>
                          handlePermissionToggle(permission.name, permission.id)
                        }
                        disabled={role.is_protected || isPending}
                      />
                      <label
                        htmlFor={permission.id}
                        className="flex-1 cursor-pointer text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {permission.name}
                        <p className="text-xs text-muted-foreground font-mono">
                          {permission.slug}
                        </p>
                      </label>
                      {isAssigned && (
                        <CheckIcon className="size-4 text-primary" />
                      )}
                    </div>
                  );
                })}
              </div>
              <Separator />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Edit Role Dialog */}
      <RoleFormDialog
        open={editFormOpen}
        onOpenChange={setEditFormOpen}
        role={role}
        mode="edit"
      />
    </section>
  );
}

function RoleDetailSkeleton() {
  return (
    <section className="space-y-6">
      <header className="space-y-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-48" />
      </header>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
      <Skeleton className="h-96 w-full" />
    </section>
  );
}
