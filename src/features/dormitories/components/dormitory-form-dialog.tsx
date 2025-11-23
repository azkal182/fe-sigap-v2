"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Dormitory, DormitoryGender } from "@/features/dormitories/types";

const dormitoryFormSchema = z.object({
  name: z.string().min(3).max(100),
  code: z.string().min(2).max(16),
  gender: z.enum(["male", "female"] satisfies readonly DormitoryGender[]),
  level: z.string().min(2).max(50),
  description: z.string().max(255).optional(),
  is_active: z.boolean(),
});

export type DormitoryFormValues = z.infer<typeof dormitoryFormSchema>;

interface DormitoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  defaultValues?: Dormitory;
  onSubmit: (values: DormitoryFormValues) => Promise<void> | void;
  isSubmitting?: boolean;
}

export const DormitoryFormDialog = ({
  open,
  onOpenChange,
  mode,
  defaultValues,
  onSubmit,
  isSubmitting,
}: DormitoryFormDialogProps) => {
  const form = useForm<DormitoryFormValues>({
    resolver: zodResolver(dormitoryFormSchema),
    defaultValues: {
      name: "",
      code: "",
      gender: "male",
      level: "",
      description: "",
      is_active: true,
    },
  });

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        name: defaultValues.name,
        code: defaultValues.code,
        gender: defaultValues.gender,
        level: defaultValues.level,
        description: defaultValues.description ?? "",
        is_active: defaultValues.is_active,
      });
    }
  }, [defaultValues, form]);

  const handleSubmit = (values: DormitoryFormValues) => {
    const payload = {
      ...values,
      description: values.description?.trim() ? values.description : undefined,
    };
    return onSubmit(payload);
  };

  const title = mode === "create" ? "Tambah Dormitory" : "Edit Dormitory";
  const description =
    mode === "create"
      ? "Lengkapi formulir berikut untuk membuat dormitory baru."
      : "Perbarui informasi dormitory sesuai kebutuhan.";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Dormitory</FormLabel>
                  <FormControl>
                    <Input placeholder="contoh: Darul Ilmi" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Code</FormLabel>
                    <FormControl>
                      <Input placeholder="DIL-01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Level</FormLabel>
                    <FormControl>
                      <Input placeholder="Junior" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <FormControl>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih gender" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Putra</SelectItem>
                          <SelectItem value="female">Putri</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-xl border p-4">
                    <div>
                      <FormLabel>Status Aktif</FormLabel>
                      <p className="text-xs text-muted-foreground">
                        Nonaktifkan jika dormitory sedang tidak digunakan.
                      </p>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deskripsi</FormLabel>
                  <FormControl>
                    <Input placeholder="Opsional" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Menyimpan..." : mode === "create" ? "Simpan" : "Perbarui"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
