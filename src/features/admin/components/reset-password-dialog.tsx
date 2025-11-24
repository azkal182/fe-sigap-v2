"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { KeyIcon } from "lucide-react";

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
import { notifyError, notifySuccess } from "@/lib/notifications";
import { updateUser } from "../api/users";
import { userQueryKeys } from "../hooks/query-keys";
import type { User } from "../types";

const resetPasswordSchema = z.object({
  new_password: z.string().min(6, "Password minimal 6 karakter"),
  confirm_password: z.string().min(6, "Password minimal 6 karakter"),
}).refine((data) => data.new_password === data.confirm_password, {
  message: "Password tidak cocok",
  path: ["confirm_password"],
});

type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;

type ResetPasswordDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
};

export function ResetPasswordDialog({ open, onOpenChange, user }: ResetPasswordDialogProps) {
  const queryClient = useQueryClient();

  const form = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      new_password: "",
      confirm_password: "",
    },
  });

  // TODO: Enable reset password functionality when API supports it
  // const resetMutation = useMutation({
  //   mutationFn: ({ id, password }: { id: string; password: string }) =>
  //     updateUser(id, { password }),
  //   onSuccess: () => {
  //     notifySuccess("Password berhasil direset");
  //     queryClient.invalidateQueries({ queryKey: userQueryKeys.all });
  //     if (user) {
  //       queryClient.invalidateQueries({ queryKey: userQueryKeys.detail(user.id) });
  //     }
  //     onOpenChange(false);
  //     form.reset();
  //   },
  //   onError: (err: unknown) =>
  //     notifyError(err instanceof Error ? err.message : "Gagal mereset password"),
  // });

  const onSubmit = (values: ResetPasswordValues) => {
    if (!user) return;
    // TODO: Uncomment when API supports password reset
    // resetMutation.mutate({ id: user.id, password: values.new_password });
    console.log("Reset password for user:", user.id, "New password:", values.new_password);
    notifySuccess("Reset password feature coming soon");
    onOpenChange(false);
    form.reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyIcon className="size-5" />
            Reset Password
          </DialogTitle>
          <DialogDescription>
            Reset password untuk user <span className="font-semibold">{user?.username}</span>
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="new_password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      {...field}
                      disabled={false}
                    />
                  </FormControl>
                  <FormDescription>
                    Password minimal 6 karakter
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="confirm_password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      {...field}
                      disabled={false}
                    />
                  </FormControl>
                  <FormDescription>
                    Ketik ulang password untuk konfirmasi
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  onOpenChange(false);
                  form.reset();
                }}
                disabled={false}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={false}>
                Reset Password
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
