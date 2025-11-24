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
import { createUser, updateUser } from "../api/users";
import { userQueryKeys } from "../hooks/query-keys";
import type { User } from "../types";

const userFormSchema = z.object({
  username: z.string().min(3, "Username minimal 3 karakter").max(32, "Username maksimal 32 karakter"),
  name: z.string().min(1, "Nama wajib diisi"),
  password: z.string().min(6, "Password minimal 6 karakter").optional().or(z.literal("")),
  is_active: z.boolean().default(true),
});

type UserFormValues = z.infer<typeof userFormSchema>;

type UserFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: User | null;
  mode: "create" | "edit";
};

export function UserFormDialog({ open, onOpenChange, user, mode }: UserFormDialogProps) {
  const queryClient = useQueryClient();

  const form = useForm<UserFormValues>({
    resolver: zodResolver(userFormSchema),
    defaultValues: {
      username: "",
      name: "",
      password: "",
      is_active: true,
    },
  });

  // Reset form when dialog opens/closes or user changes
  useEffect(() => {
    if (open && mode === "edit" && user) {
      form.reset({
        username: user.username,
        name: user.name,
        password: "",
        is_active: user.is_active,
      });
    } else if (open && mode === "create") {
      form.reset({
        username: "",
        name: "",
        password: "",
        is_active: true,
      });
    }
  }, [open, mode, user, form]);

  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      notifySuccess("User berhasil dibuat");
      queryClient.invalidateQueries({ queryKey: userQueryKeys.all });
      onOpenChange(false);
      form.reset();
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal membuat user"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<UserFormValues> }) =>
      updateUser(id, data),
    onSuccess: () => {
      notifySuccess("User berhasil diupdate");
      queryClient.invalidateQueries({ queryKey: userQueryKeys.all });
      if (user) {
        queryClient.invalidateQueries({ queryKey: userQueryKeys.detail(user.id) });
      }
      onOpenChange(false);
      form.reset();
    },
    onError: (err: unknown) =>
      notifyError(err instanceof Error ? err.message : "Gagal mengupdate user"),
  });

  const onSubmit = (values: UserFormValues) => {
    if (mode === "create") {
      if (!values.password) {
        form.setError("password", { message: "Password wajib diisi untuk user baru" });
        return;
      }
      createMutation.mutate({
        username: values.username,
        name: values.name,
        password: values.password,
      });
    } else if (mode === "edit" && user) {
      const updateData: Partial<UserFormValues> = {
        username: values.username,
        name: values.name,
        is_active: values.is_active,
      };
      // Only include password if it's provided
      if (values.password && values.password.length > 0) {
        updateData.password = values.password;
      }
      updateMutation.mutate({ id: user.id, data: updateData });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{mode === "create" ? "Create New User" : "Edit User"}</DialogTitle>
          <DialogDescription>
            {mode === "create"
              ? "Add a new user to the system with username and password."
              : "Update user information. Leave password empty to keep current password."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="john.doe" {...field} disabled={isPending} />
                  </FormControl>
                  <FormDescription>
                    Username unik untuk login (3-32 karakter)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} disabled={isPending} />
                  </FormControl>
                  <FormDescription>Nama lengkap pengguna</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Password {mode === "edit" && "(Optional)"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder={mode === "edit" ? "Leave empty to keep current" : "••••••••"}
                      {...field}
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormDescription>
                    {mode === "create"
                      ? "Password minimal 6 karakter"
                      : "Kosongkan jika tidak ingin mengubah password"}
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
                        Aktifkan atau nonaktifkan akses user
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
                {isPending ? "Saving..." : mode === "create" ? "Create User" : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
