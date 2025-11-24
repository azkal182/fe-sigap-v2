"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { createRole, updateRole } from "../api/roles";
import { roleQueryKeys } from "../hooks/query-keys";
import type { Role } from "../types";

const roleFormSchema = z.object({
  name: z.string().min(1, "Nama role wajib diisi"),
  slug: z.string().min(1, "Slug wajib diisi").regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan dash"),
  is_active: z.boolean().default(true),
});

type RoleFormValues = z.infer<typeof roleFormSchema>;

type RoleFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: Role | null;
  mode: "create" | "edit";
};

export function RoleFormDialog({ open, onOpenChange, role, mode }: RoleFormDialogProps) {
  const queryClient = useQueryClient();

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: {
      name: "",
      slug: "",
      is_active: true,
    },
  });

  // Reset form when dialog opens/closes or role changes
  useEffect(() => {
    if (open && mode === "edit" && role) {
      form.reset({
        name: role.name,
        slug: role.slug,
        is_active: role.is_active,
      });
    } else if (open && mode === "create") {
      form.reset({
        name: "",
        slug: "",
        is_active: true,
      });
    }
  }, [open, mode, role, form]);

  const createMutation = useMutation({
    mutationFn: createRole,
    onSuccess: () => {
      notifySuccess("Role berhasil dibuat");
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
      onOpenChange(false);
      form.reset();
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal membuat role"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<RoleFormValues> }) =>
      updateRole(id, data),
    onSuccess: () => {
      notifySuccess("Role berhasil diupdate");
      queryClient.invalidateQueries({ queryKey: roleQueryKeys.all });
      if (role) {
        queryClient.invalidateQueries({ queryKey: roleQueryKeys.detail(role.id) });
      }
      onOpenChange(false);
      form.reset();
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal mengupdate role"),
  });

  const onSubmit = (values: RoleFormValues) => {
    if (mode === "create") {
      createMutation.mutate({
        name: values.name,
        slug: values.slug,
        is_active: values.is_active,
      });
    } else if (mode === "edit" && role) {
      updateMutation.mutate({
        id: role.id,
        data: {
          name: values.name,
          slug: values.slug,
          is_active: values.is_active,
        },
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;
  const isProtected = role?.is_protected ?? false;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Create New Role" : "Edit Role"}</DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Add a new role to manage user permissions."
              : isProtected
                ? "This is a protected system role. Only name and status can be modified."
                : "Update role information and status."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Administrator" {...field} disabled={isPending} />
                  </FormControl>
                  <FormDescription>
                    Nama role yang mudah dibaca
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="administrator"
                      {...field}
                      disabled={isPending || (mode === "edit" && isProtected)}
                    />
                  </FormControl>
                  <FormDescription>
                    Identifier unik (lowercase, dash only)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {mode === "edit" && (
              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active Status</FormLabel>
                      <FormDescription>
                        Aktifkan atau nonaktifkan role ini
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        disabled={isPending}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : mode === "create" ? "Create Role" : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
