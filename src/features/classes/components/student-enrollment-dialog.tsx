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
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import type { EnrollClassStudentPayload } from "@/features/classes/types";

const enrollmentSchema = z.object({
  student_id: z.string().min(1, "Masukkan ID santri"),
  start_date: z.string().min(1, "Pilih tanggal mulai"),
});

type EnrollmentFormValues = z.infer<typeof enrollmentSchema>;

export interface StudentEnrollmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: EnrollClassStudentPayload) => void;
  isSubmitting?: boolean;
}

export const StudentEnrollmentDialog = ({
  open,
  onOpenChange,
  onSubmit,
  isSubmitting,
}: StudentEnrollmentDialogProps) => {
  const form = useForm<EnrollmentFormValues>({
    resolver: zodResolver(enrollmentSchema),
    defaultValues: {
      student_id: "",
      start_date: new Date().toISOString().slice(0, 10),
    },
  });

  const handleSubmit = (values: EnrollmentFormValues) => {
    onSubmit(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tambah Santri ke Kelas</DialogTitle>
          <DialogDescription>Masukkan ID santri dan tanggal mulai belajar.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
            <FormField
              control={form.control}
              name="student_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ID Santri</FormLabel>
                  <FormControl>
                    <Input placeholder="UUID siswa" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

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

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Menambahkan..." : "Tambah"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
