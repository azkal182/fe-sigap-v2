"use client";

import { notFound } from "next/navigation";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  BuildingIcon,
  CalendarIcon,
  KeyIcon,
  ShieldIcon,
  UserIcon,
} from "lucide-react";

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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { useUserDetail } from "@/features/admin/hooks/use-user-detail";
import { updateUser } from "@/features/admin/api/users";
import { userQueryKeys } from "@/features/admin/hooks/query-keys";
import { UserFormDialog } from "@/features/admin/components/user-form-dialog";
import { ResetPasswordDialog } from "@/features/admin/components/reset-password-dialog";
import { AssignDormitoryDialog } from "@/features/admin/components/assign-dormitory-dialog";
import { use } from 'react'

type UserDetailPageProps = {
  params: {
    id: string;
  };
};

export default function UserDetailPage({ params }: UserDetailPageProps) {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
  const { id } = use(params);
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useUserDetail(id);

  const [activeTab, setActiveTab] = useState("overview");
  const [editFormOpen, setEditFormOpen] = useState(false);
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [assignDormOpen, setAssignDormOpen] = useState(false);

  const toggleActiveMutation = useMutation({
    mutationFn: () =>
      updateUser(id, { is_active: !user?.is_active }),
    onSuccess: () => {
      notifySuccess(`User ${user?.is_active ? "deactivated" : "activated"} successfully`);
      queryClient.invalidateQueries({ queryKey: userQueryKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: userQueryKeys.all });
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Failed to update user status"),
  });

  if (!id) {
    notFound();
  }

  if (isLoading) {
    return <UserDetailSkeleton />;
  }

  if (!user) {
    notFound();
  }

  return (
    <section className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <p className="text-sm uppercase tracking-widest text-primary">User Management</p>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <UserIcon className="size-6 text-primary" />
            {user.name}
          </h1>
          <p className="text-muted-foreground">@{user.username}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setEditFormOpen(true)}>
            Edit User
          </Button>
          <Button variant="outline">Manage Roles</Button>
          <Button variant="outline" onClick={() => setResetPasswordOpen(true)}>
            <KeyIcon className="mr-2 size-4" />
            Reset Password
          </Button>
          <Button
            variant={user.is_active ? "outline" : "default"}
            onClick={() => toggleActiveMutation.mutate()}
            disabled={toggleActiveMutation.isPending}
          >
            {toggleActiveMutation.isPending
              ? "Updating..."
              : user.is_active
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
              <CardTitle>User Status</CardTitle>
              <CardDescription>Current account status and basic information</CardDescription>
            </div>
            <Badge variant={user.is_active ? "default" : "outline"} className="text-sm">
              {user.is_active ? "Active" : "Inactive"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <UserIcon className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Username</p>
              <p className="font-semibold">{user.username}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <ShieldIcon className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Roles</p>
              <p className="font-semibold">{user.roles?.length ?? 0} assigned</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <BuildingIcon className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Dormitories</p>
              <p className="font-semibold">{user.dormitories?.length ?? 0} assigned</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <CalendarIcon className="size-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="font-semibold">
                {new Date(user.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
          <TabsTrigger value="dormitories">Dormitories</TabsTrigger>
          <TabsTrigger value="activity">Activity Log</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>User account details and metadata</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <p className="text-sm font-medium">{user.name}</p>
                </div>
                <div className="space-y-2">
                  <Label>Username</Label>
                  <p className="text-sm font-medium">{user.username}</p>
                </div>
                <div className="space-y-2">
                  <Label>Account Status</Label>
                  <Badge variant={user.is_active ? "default" : "outline"}>
                    {user.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <Label>Created At</Label>
                  <p className="text-sm font-medium">
                    {new Date(user.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Last Updated</Label>
                  <p className="text-sm font-medium">
                    {new Date(user.updated_at).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Roles & Permissions Tab */}
        <TabsContent value="roles" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Assigned Roles</CardTitle>
                  <CardDescription>Roles and permissions for this user</CardDescription>
                </div>
                <Button size="sm">Manage Roles</Button>
              </div>
            </CardHeader>
            <CardContent>
              {user.roles && user.roles.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {user.roles.map((role, index) => (
                    <Badge key={index} variant="secondary" className="text-sm">
                      <ShieldIcon className="mr-1 size-3" />
                      {role}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No roles assigned</p>
              )}
              <Separator className="my-4" />
              <div>
                <h4 className="mb-3 text-sm font-semibold">Permissions</h4>
                {user.permissions && user.permissions.length > 0 ? (
                  <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                    {user.permissions.map((permission, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 rounded-lg border bg-muted/40 p-2 text-xs"
                      >
                        <div className="size-2 rounded-full bg-primary" />
                        {permission}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No permissions assigned</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Dormitories Tab */}
        <TabsContent value="dormitories" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Assigned Dormitories</CardTitle>
                  <CardDescription>Dormitories this user has access to</CardDescription>
                </div>
                <Button size="sm" onClick={() => setAssignDormOpen(true)}>
                  Assign Dormitory
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {user.dormitories && user.dormitories.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {user.dormitories.map((dorm) => (
                    <Card key={dorm.id} className="border-dashed">
                      <CardContent className="flex items-center gap-3 p-4">
                        <div className="rounded-lg bg-primary/10 p-2">
                          <BuildingIcon className="size-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold">{dorm.name}</p>
                          <p className="text-xs text-muted-foreground">Dormitory</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No dormitories assigned</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activity Log Tab */}
        <TabsContent value="activity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>User actions and system events</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Activity log feature coming soon...
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit User Dialog */}
      <UserFormDialog
        open={editFormOpen}
        onOpenChange={setEditFormOpen}
        user={user}
        mode="edit"
      />

      {/* Reset Password Dialog */}
      <ResetPasswordDialog
        open={resetPasswordOpen}
        onOpenChange={setResetPasswordOpen}
        user={user}
      />

      {/* Assign Dormitory Dialog */}
      <AssignDormitoryDialog
        open={assignDormOpen}
        onOpenChange={setAssignDormOpen}
        user={user}
      />
    </section>
  );
}

function UserDetailSkeleton() {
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
        <CardContent className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
      <Skeleton className="h-96 w-full" />
    </section>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="text-sm font-medium text-muted-foreground">{children}</label>;
}
