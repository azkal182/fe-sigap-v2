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
import { Textarea } from "@/components/ui/textarea";
import { useDormitoryOptions } from "@/features/dormitories/hooks/use-dormitory-options";
import type { Dormitory } from "@/features/dormitories/types";
import type { Fan } from "@/features/fans/types";

const levelOptions = [
  { label: "Junior", value: "junior" },
  { label: "Senior", value: "senior" },
  { label: "Advanced", value: "advanced" },
] as const;

const levelValues = levelOptions.map((option) => option.value) as [string, ...string[]];

const fanFormSchema = z
  .object({
    dormitory_id: z.string().min(1, "Pilih dormitory"),
    name: z.string().min(3).max(100),
    level: z.enum(levelValues),
    description: z.string().max(500).optional(),
    start_date: z.string().optional(),
    end_date: z.string().optional(),
  })
  .refine(
    (values) => {
      if (!values.start_date || !values.end_date) return true;
      return new Date(values.start_date) <= new Date(values.end_date);
    },
    {
      message: "Tanggal mulai harus lebih awal dari tanggal selesai",
      path: ["end_date"],
    },
  );

export type FanFormValues = z.infer<typeof fanFormSchema>;

interface FanFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  defaultValues?: Fan;
  onSubmit: (values: FanFormValues) => Promise<void> | void;
  isSubmitting?: boolean;
}

export const FanFormDialog = ({
  open,
  onOpenChange,
  mode,
  defaultValues,
  onSubmit,
  isSubmitting,
}: FanFormDialogProps) => {
  const { data: dormitoryOptions = [], isLoading: isDormitoryLoading } = useDormitoryOptions();

  const form = useForm<FanFormValues>({
    resolver: zodResolver(fanFormSchema),
    defaultValues: {
      dormitory_id: "",
      name: "",
      level: levelOptions[0]?.value ?? "junior",
      description: "",
      start_date: "",
      end_date: "",
    },
  });

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        dormitory_id: defaultValues.dormitory_id,
        name: defaultValues.name,
        level: defaultValues.level ?? levelOptions[0]?.value ?? "junior",
        description: defaultValues.description ?? "",
        start_date: defaultValues.start_date ?? "",
        end_date: defaultValues.end_date ?? "",
      });
    }
  }, [defaultValues, form]);

  const handleSubmit = (values: FanFormValues) => {
    const payload: FanFormValues = {
      ...values,
      description: values.description?.trim() ? values.description : undefined,
      start_date: values.start_date || undefined,
      end_date: values.end_date || undefined,
    };
    return onSubmit(payload);
  };

  const title = mode === "create" ? "Tambah FAN" : "Edit FAN";
  const description =
    mode === "create"
      ? "Lengkapi formulir berikut untuk membuat FAN baru."
      : "Perbarui informasi FAN sesuai kebutuhan.";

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
              name="dormitory_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dormitory</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={mode === "edit" || isDormitoryLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih dormitory" />
                      </SelectTrigger>
                      <SelectContent>
                        {dormitoryOptions.map((dormitory: Dormitory) => (
                          <SelectItem key={dormitory.id} value={dormitory.id}>
                            {dormitory.name} ({dormitory.gender === "male" ? "Putra" : "Putri"})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  {mode === "edit" && (
                    <p className="text-xs text-muted-foreground">Dormitory tidak dapat diubah pada mode edit.</p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama FAN</FormLabel>
                  <FormControl>
                    <Input placeholder="contoh: FAN Junior 2025" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Level</FormLabel>
                    <FormControl>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih level" />
                        </SelectTrigger>
                        <SelectContent>
                          {levelOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage />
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
                    <Textarea rows={3} placeholder="Opsional" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="start_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tanggal Mulai</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="end_date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tanggal Selesai</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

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
