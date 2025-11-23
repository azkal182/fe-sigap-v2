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
import { Textarea } from "@/components/ui/textarea";
import type { ClassDetail, UpsertClassPayload } from "@/features/classes/types";
import { useFanOptions } from "@/features/fans/hooks/use-fan-options";

const levelPlaceholderValue = "__none";

const levelOptions = [
  { label: "Junior", value: "junior" },
  { label: "Senior", value: "senior" },
  { label: "Advanced", value: "advanced" },
];

const classFormSchema = z.object({
  fan_id: z.string().min(1, "Pilih FAN"),
  name: z.string().min(3).max(150),
  level: z.string().optional(),
  capacity: z.string().optional(),
  description: z.string().max(500).optional(),
  is_active: z.boolean(),
});

type ClassFormValues = z.infer<typeof classFormSchema>;

interface ClassFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  defaultValues?: ClassDetail;
  onSubmit: (values: UpsertClassPayload) => Promise<void> | void;
  isSubmitting?: boolean;
}

export const ClassFormDialog = ({
  open,
  onOpenChange,
  mode,
  defaultValues,
  onSubmit,
  isSubmitting,
}: ClassFormDialogProps) => {
  const { data: fanOptions, isLoading: isFanLoading } = useFanOptions();

  const form = useForm<ClassFormValues>({
    resolver: zodResolver(classFormSchema),
    defaultValues: {
      fan_id: "",
      name: "",
      level: undefined,
      capacity: "",
      description: "",
      is_active: true,
    },
  });

  useEffect(() => {
    if (defaultValues) {
      form.reset({
        fan_id: defaultValues.fan_id,
        name: defaultValues.name,
        level: defaultValues.level ?? undefined,
        capacity: defaultValues.capacity?.toString() ?? "",
        description: defaultValues.description ?? "",
        is_active: defaultValues.is_active ?? true,
      });
    }
  }, [defaultValues, form]);

  const handleSubmit = (values: ClassFormValues) => {
    const payload: UpsertClassPayload = {
      fan_id: values.fan_id,
      name: values.name,
      level: values.level || undefined,
      description: values.description?.trim() ? values.description : undefined,
      is_active: values.is_active,
      capacity: values.capacity ? Number(values.capacity) || 0 : undefined,
    };
    return onSubmit(payload);
  };

  const title = mode === "create" ? "Tambah Class" : "Edit Class";
  const description =
    mode === "create"
      ? "Lengkapi formulir berikut untuk membuat kelas baru."
      : "Perbarui informasi kelas sesuai kebutuhan.";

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
              name="fan_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>FAN</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange} disabled={isFanLoading}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih FAN" />
                      </SelectTrigger>
                      <SelectContent>
                        {(fanOptions?.fans ?? []).map((fan) => (
                          <SelectItem key={fan.id} value={fan.id}>
                            {fan.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Class</FormLabel>
                  <FormControl>
                    <Input placeholder="contoh: Kelas Quran 2025" {...field} />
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
                      <Select value={field.value ?? levelPlaceholderValue} onValueChange={(value) => {
                        field.onChange(value === levelPlaceholderValue ? undefined : value);
                      }}>
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={levelPlaceholderValue}>Tanpa level</SelectItem>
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

              <FormField
                control={form.control}
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kapasitas</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="Opsional" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="is_active"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-xl border p-4">
                  <div>
                    <FormLabel>Status Aktif</FormLabel>
                    <p className="text-xs text-muted-foreground">
                      Nonaktifkan jika kelas sedang tidak berjalan.
                    </p>
                  </div>
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                </FormItem>
              )}
            />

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
