"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import { useClassDetail } from "@/features/classes/hooks/use-class-detail";
import { useClassSchedules } from "@/features/classes/hooks/use-class-schedules";
import { classQueryKeys } from "@/features/classes/hooks/query-keys";
import type {
  AssignClassStaffPayload,
  ClassSchedule,
  ClassStudent,
  ClassTeacher,
  CreateClassSchedulePayload,
  EnrollClassStudentPayload,
} from "@/features/classes/types";
import { assignClassStaff, createClassSchedule, enrollClassStudent } from "@/features/classes/api/classes";
import { notifyError, notifySuccess } from "@/lib/notifications";
import { StudentEnrollmentDialog } from "@/features/classes/components/student-enrollment-dialog";
import { StaffAssignmentDialog } from "@/features/classes/components/staff-assignment-dialog";
import {
  ScheduleCreateDrawer,
  type ScheduleFormValues,
} from "@/features/classes/components/schedule-create-drawer";
import { CalendarIcon, LayersIcon, UsersIcon, UserSquareIcon, ActivityIcon } from "lucide-react";

interface ClassDetailViewProps {
  classId: string;
}

export function ClassDetailView({ classId }: ClassDetailViewProps) {
  const queryClient = useQueryClient();
  const [isStudentDialogOpen, setStudentDialogOpen] = useState(false);
  const { data, isLoading, isError, error, refetch } = useClassDetail(classId);
  const [isStaffDialogOpen, setStaffDialogOpen] = useState(false);
  const [isScheduleDrawerOpen, setScheduleDrawerOpen] = useState(false);
  const {
    data: schedulesData,
    isLoading: isSchedulesLoading,
    isError: isSchedulesError,
    error: schedulesError,
    refetch: refetchSchedules,
  } = useClassSchedules(classId, { params: { page_size: 50 } });

  const schedules = schedulesData?.schedules ?? data?.schedules ?? [];
  const scheduleCount = schedules.length;
  const studentsTotal = data?.students_count ?? data?.students?.length ?? 0;
  const capacityValue = data?.capacity ?? undefined;
  const occupancyPercent = capacityValue && capacityValue > 0 ? Math.min(100, Math.round((studentsTotal / capacityValue) * 100)) : undefined;
  const teacherCount = data?.teachers_count ?? data?.teachers?.length ?? 0;
  const studentsPerTeacher = teacherCount > 0 ? (studentsTotal / teacherCount).toFixed(1) : undefined;
  const students = data?.students;
  const statusBreakdown = useMemo(() => {
    if (!students || students.length === 0) {
      return [] as { status: string; count: number }[];
    }

    const buckets = students.reduce<Record<string, number>>((acc, student) => {
      const status = student.status ?? "Aktif";
      acc[status] = (acc[status] ?? 0) + 1;
      return acc;
    }, {});

    return Object.entries(buckets)
      .map(([status, count]) => ({ status, count }))
      .sort((a, b) => b.count - a.count);
  }, [students]);

  const enrollMutation = useMutation({
    mutationFn: (payload: EnrollClassStudentPayload) => enrollClassStudent(classId, payload),
    onSuccess: () => {
      notifySuccess("Santri berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: classQueryKeys.detail(classId) });
      setStudentDialogOpen(false);
    },
    onError: (mutationError: unknown) => {
      const message = mutationError instanceof Error ? mutationError.message : "Gagal menambahkan santri";
      notifyError(message);
    },
  });

  const assignStaffMutation = useMutation({
    mutationFn: (payload: AssignClassStaffPayload) => assignClassStaff(classId, payload),
    onSuccess: () => {
      notifySuccess("Staff berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: classQueryKeys.detail(classId) });
      setStaffDialogOpen(false);
    },
    onError: (mutationError: unknown) => {
      const message = mutationError instanceof Error ? mutationError.message : "Gagal menambahkan staff";
      notifyError(message);
    },
  });

  const createScheduleMutation = useMutation({
    mutationFn: (payload: CreateClassSchedulePayload) => createClassSchedule(payload),
    onSuccess: () => {
      notifySuccess("Jadwal berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: classQueryKeys.detail(classId) });
      queryClient.invalidateQueries({ queryKey: classQueryKeys.schedules({ class_id: classId, page_size: 50 }) });
      refetchSchedules();
      setScheduleDrawerOpen(false);
    },
    onError: (mutationError: unknown) => {
      const message = mutationError instanceof Error ? mutationError.message : "Gagal menambahkan jadwal";
      notifyError(message);
    },
  });

  const stats = useMemo(
    () => [
      {
        label: "Santri",
        value: studentsTotal,
        icon: UsersIcon,
      },
      {
        label: "Guru",
        value: data?.teachers_count ?? data?.teachers?.length ?? 0,
        icon: UserSquareIcon,
      },
      {
        label: "Kapasitas",
        value: data?.capacity ?? "-",
        icon: LayersIcon,
      },
      {
        label: "Jadwal",
        value: scheduleCount,
        icon: CalendarIcon,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [capacityValue, teacherCount, scheduleCount, studentsTotal, data?.teachers?.length, data?.teachers_count, data?.capacity],
  );

  if (isLoading) {
    return (
      <section className="space-y-6">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-96 w-full" />
      </section>
    );
  }

  if (isError || !data) {
    return (
      <Card className="border-destructive/40 bg-destructive/5">
        <CardHeader>
          <CardTitle className="text-destructive">Tidak dapat memuat detail class</CardTitle>
          <CardDescription>{error?.message ?? "Terjadi kesalahan tak terduga."}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => refetch()}>
            Coba lagi
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <section className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {data.level && <Badge variant="secondary">Level: {data.level}</Badge>}
              <Badge variant={data.is_active ? "default" : "outline"}>{data.is_active ? "Aktif" : "Nonaktif"}</Badge>
              {data.fan && (
                <Link href={`/fans/${data.fan.id}`} className="text-sm text-primary">
                  {data.fan.name}
                </Link>
              )}
            </div>
            <CardTitle className="text-3xl font-bold">{data.name}</CardTitle>
            {data.description && <CardDescription className="max-w-2xl">{data.description}</CardDescription>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline">Edit Class</Button>
            <Button variant="outline">Kelola Jadwal</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
              <Card key={item.label} className="border-dashed">
                <CardContent className="flex items-center gap-3 p-4">
                  <div className="rounded-xl bg-primary/10 p-3 text-primary">
                    <item.icon className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{item.label}</p>
                    <p className="text-2xl font-semibold">{item.value}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="staff">Staff</TabsTrigger>
          <TabsTrigger value="schedules">Schedules</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Informasi Dasar</CardTitle>
              <CardDescription>Detail metadata class.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <MetadataItem label="Nama" value={data.name} />
                <MetadataItem label="Status" value={data.is_active ? "Aktif" : "Nonaktif"} />
                <MetadataItem
                  label="FAN"
                  value={data.fan?.name ?? "-"}
                  href={data.fan ? `/fans/${data.fan.id}` : undefined}
                />
                <MetadataItem label="Kapasitas" value={String(data.capacity ?? "-")} />
                <MetadataItem label="Dibuat" value={formatDateTime(data.created_at)} />
                <MetadataItem label="Diperbarui" value={formatDateTime(data.updated_at)} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Daftar Santri</CardTitle>
                <CardDescription>Kelola santri yang terdaftar dalam kelas ini.</CardDescription>
              </div>
              <Button size="sm" onClick={() => setStudentDialogOpen(true)}>
                + Tambah Santri
              </Button>
            </CardHeader>
            <CardContent>
              {data.students && data.students.length > 0 ? (
                <StudentsTable students={data.students} />
              ) : (
                <EmptyPlaceholder
                  title="Belum ada santri"
                  description="Tambahkan santri ke kelas ini untuk mulai belajar bersama."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="staff" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Pengajar</CardTitle>
                <CardDescription>Guru dan staf yang bertanggung jawab pada kelas ini.</CardDescription>
              </div>
              <Button size="sm" onClick={() => setStaffDialogOpen(true)}>
                + Assign Staff
              </Button>
            </CardHeader>
            <CardContent>
              {data.teachers && data.teachers.length > 0 ? (
                <TeachersTable teachers={data.teachers} />
              ) : (
                <EmptyPlaceholder title="Belum ada staff" description="Assign guru untuk kelas ini." />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedules" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Jadwal Pertemuan</CardTitle>
                <CardDescription>Daftar slot jadwal untuk kelas ini.</CardDescription>
              </div>
              <Button size="sm" variant="outline" onClick={() => setScheduleDrawerOpen(true)}>
                <CalendarIcon className="mr-2 size-4" /> Tambah Jadwal
              </Button>
            </CardHeader>
            <CardContent>
              {isSchedulesLoading ? (
                <Skeleton className="h-48 w-full" />
              ) : isSchedulesError ? (
                <ErrorPlaceholder
                  message={schedulesError?.message ?? "Tidak dapat memuat jadwal"}
                  onRetry={() => refetchSchedules()}
                />
              ) : schedules.length > 0 ? (
                <SchedulesTable schedules={schedules} />
              ) : (
                <EmptyPlaceholder
                  title="Belum ada jadwal"
                  description="Hubungkan jadwal kelas untuk menampilkan sesi pertemuan."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance & Stats</CardTitle>
              <CardDescription>Monitor keterisian kelas, beban guru, dan jadwal aktif.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-dashed p-4">
                <p className="text-sm text-muted-foreground">Kapasitas Terpakai</p>
                <p className="text-3xl font-semibold">
                  {capacityValue ? `${studentsTotal}/${capacityValue}` : studentsTotal}
                </p>
                <p className="text-xs text-muted-foreground">Santri terdaftar dari kapasitas yang tersedia.</p>
                <div className="mt-4">
                  <Progress value={occupancyPercent ?? 0} />
                  <p className="mt-2 text-sm">
                    {capacityValue
                      ? `${occupancyPercent ?? 0}% terpakai · Sisa ${Math.max(capacityValue - studentsTotal, 0)} kursi`
                      : "Kapasitas belum ditentukan"}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-dashed p-4">
                <p className="text-sm text-muted-foreground">Kesiapan Pengajar</p>
                <div className="flex flex-wrap items-end gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Guru Aktif</p>
                    <p className="text-3xl font-semibold">{teacherCount}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Santri per Guru</p>
                    <p className="text-3xl font-semibold">{studentsPerTeacher ?? "-"}</p>
                  </div>
                </div>
                <div className="mt-4 space-y-2 text-sm text-muted-foreground">
                  <p>
                    {scheduleCount} sesi jadwal aktif · {scheduleCount > 0 ? "Pastikan bentrok terhindar" : "Belum ada jadwal"}
                  </p>
                  <p>Beban guru ideal ≤ 12 santri/guru untuk mentoring intensif.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Distribusi Status Santri</CardTitle>
              <CardDescription>Pantau keberagaman status enrolment atau kehadiran.</CardDescription>
            </CardHeader>
            <CardContent>
              {statusBreakdown.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {statusBreakdown.map((item) => (
                    <Card key={item.status} className="border-dashed">
                      <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground">{item.status}</p>
                        <p className="text-2xl font-semibold">{item.count}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <EmptyPlaceholder
                  title="Belum ada data status"
                  description="Santri yang telah terdaftar akan muncul di sini."
                />
              )}
            </CardContent>
          </Card>

          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <ActivityIcon className="size-4" /> Integrasi laporan kehadiran & SKS akan ditambahkan pada tahap berikutnya.
          </p>
        </TabsContent>
      </Tabs>

      <StudentEnrollmentDialog
        open={isStudentDialogOpen}
        onOpenChange={setStudentDialogOpen}
        onSubmit={(values) => enrollMutation.mutate(values)}
        isSubmitting={enrollMutation.isPending}
      />

      <StaffAssignmentDialog
        open={isStaffDialogOpen}
        onOpenChange={setStaffDialogOpen}
        onSubmit={(values) => assignStaffMutation.mutate(values)}
        isSubmitting={assignStaffMutation.isPending}
      />

      <ScheduleCreateDrawer
        open={isScheduleDrawerOpen}
        onOpenChange={setScheduleDrawerOpen}
        isSubmitting={createScheduleMutation.isPending}
        onSubmit={(values: ScheduleFormValues) => {
          const dormitoryId = data?.fan?.dormitory_id;
          if (!dormitoryId) {
            notifyError("Dormitory ID kelas tidak tersedia");
            return;
          }

          const payload: CreateClassSchedulePayload = {
            class_id: classId,
            dormitory_id: dormitoryId,
            teacher_id: values.teacher_id,
            day_of_week: values.day_of_week,
            subject_id: values.subject_id || undefined,
            slot_id: values.slot_id || undefined,
            start_time: values.start_time || undefined,
            end_time: values.end_time || undefined,
            location: values.location || undefined,
            notes: values.notes || undefined,
          };

          createScheduleMutation.mutate(payload);
        }}
      />
    </section>
  );
}

const formatDateTime = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString();
};

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
};

const MetadataItem = ({ label, value, href }: { label: string; value: string; href?: string }) => (
  <div>
    <p className="text-sm text-muted-foreground">{label}</p>
    {href ? (
      <Link href={href} className="font-medium text-primary">
        {value}
      </Link>
    ) : (
      <p className="text-lg font-medium">{value}</p>
    )}
  </div>
);

const EmptyPlaceholder = ({ title, description }: { title: string; description: string }) => (
  <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-muted/40 p-8 text-center">
    <LayersIcon className="text-muted-foreground" />
    <p className="text-base font-semibold">{title}</p>
    <p className="text-muted-foreground text-sm">{description}</p>
  </div>
);

const ErrorPlaceholder = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center">
    <p className="text-sm text-destructive">{message}</p>
    <Button size="sm" variant="outline" onClick={onRetry}>
      Coba lagi
    </Button>
  </div>
);

const StudentsTable = ({ students }: { students: ClassStudent[] }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Nama</TableHead>
        <TableHead>NIS</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Terdaftar</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {students.map((student) => (
        <TableRow key={student.id}>
          <TableCell className="font-medium">{student.name}</TableCell>
          <TableCell>{student.nis ?? "-"}</TableCell>
          <TableCell>
            <Badge variant="outline">{student.status ?? "Aktif"}</Badge>
          </TableCell>
          <TableCell className="text-sm text-muted-foreground">{formatDate(student.enrolled_at)}</TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

const TeachersTable = ({ teachers }: { teachers: ClassTeacher[] }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Nama</TableHead>
        <TableHead>Role</TableHead>
        <TableHead>Kontak</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {teachers.map((teacher) => (
        <TableRow key={teacher.id}>
          <TableCell className="font-medium">{teacher.name}</TableCell>
          <TableCell>{teacher.role ?? "Guru"}</TableCell>
          <TableCell>
            <div className="text-xs text-muted-foreground">
              {teacher.phone && <p>{teacher.phone}</p>}
              {teacher.email && <p>{teacher.email}</p>}
            </div>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

const SchedulesTable = ({ schedules }: { schedules: ClassSchedule[] }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Hari</TableHead>
        <TableHead>Waktu</TableHead>
        <TableHead>Lokasi</TableHead>
        <TableHead>Status</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {schedules.map((schedule) => (
        <TableRow key={schedule.id}>
          <TableCell className="font-medium">{schedule.day_of_week}</TableCell>
          <TableCell>
            {schedule.start_time && schedule.end_time
              ? `${schedule.start_time} - ${schedule.end_time}`
              : "-"}
          </TableCell>
          <TableCell>{schedule.location ?? "-"}</TableCell>
          <TableCell>
            <Badge variant={schedule.is_active ? "default" : "outline"}>
              {schedule.is_active ? "Aktif" : "Nonaktif"}
            </Badge>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);
