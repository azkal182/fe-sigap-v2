"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useFanDetail } from "@/features/fans/hooks/use-fan-detail";
import { useFanClasses } from "@/features/classes/hooks/use-fan-classes";
import type { ClassItem } from "@/features/classes/types";
import { useFanSksDefinitions } from "@/features/sks/hooks/use-fan-sks-definitions";
import { useFanSksReport } from "@/features/sks/hooks/use-fan-sks-report";
import type { SksDefinition, SksReportRow } from "@/features/sks/types";
import { Layers3Icon, UsersIcon, BookOpenIcon, ListChecksIcon, RefreshCwIcon } from "lucide-react";

interface FanDetailViewProps {
  fanId: string;
}

export function FanDetailView({ fanId }: FanDetailViewProps) {
  const { data, isLoading, isError, error, refetch } = useFanDetail(fanId);
  const {
    data: classList,
    isLoading: isClassesLoading,
    isError: isClassesError,
    error: classesError,
    refetch: refetchClasses,
  } = useFanClasses({ fan_id: fanId, page: 1, page_size: 10 });
  const {
    data: sksList,
    isLoading: isSksLoading,
    isError: isSksError,
    error: sksError,
    refetch: refetchSks,
  } = useFanSksDefinitions({ fan_id: fanId, page: 1, page_size: 10 });
  const {
    data: sksReport,
    isLoading: isReportLoading,
    isError: isReportError,
    error: reportError,
    refetch: refetchReport,
  } = useFanSksReport({ fan_id: fanId });

  const stats = useMemo(
    () => [
      {
        label: "Kelas",
        value: data?.classes_count ?? 0,
        icon: BookOpenIcon,
      },
      {
        label: "Total Santri",
        value: data?.students_count ?? 0,
        icon: UsersIcon,
      },
      {
        label: "Total SKS",
        value: data?.sks_count ?? 0,
        icon: ListChecksIcon,
      },
    ],
    [data?.classes_count, data?.students_count, data?.sks_count],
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
          <CardTitle className="text-destructive">Tidak dapat memuat detail FAN</CardTitle>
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
              <Badge variant="secondary">Level: {data.level}</Badge>
              {data.dormitory_name && (
                <Link href={`/dormitories/${data.dormitory_id}`} className="text-sm text-primary">
                  {data.dormitory_name}
                </Link>
              )}
            </div>
            <CardTitle className="text-3xl font-bold">{data.name}</CardTitle>
            {data.description && <CardDescription className="max-w-2xl">{data.description}</CardDescription>}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline">Edit FAN</Button>
            <Button variant="outline">Kelola Kelas</Button>
            <Button variant="outline">Kelola SKS</Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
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
          <TabsTrigger value="classes">Classes</TabsTrigger>
          <TabsTrigger value="sks">SKS Definitions</TabsTrigger>
          <TabsTrigger value="progress">Student Progress</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle>Informasi Dasar</CardTitle>
              <CardDescription>Detail metadata FAN.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <MetadataItem label="Nama" value={data.name} />
                <MetadataItem label="Level" value={data.level} />
                <MetadataItem
                  label="Dormitory"
                  value={data.dormitory_name ?? "-"}
                  href={data.dormitory_id ? `/dormitories/${data.dormitory_id}` : undefined}
                />
                <MetadataItem label="Tanggal Mulai" value={formatDate(data.start_date)} />
                <MetadataItem label="Tanggal Selesai" value={formatDate(data.end_date)} />
                <MetadataItem label="Dibuat" value={formatDateTime(data.created_at)} />
                <MetadataItem label="Diperbarui" value={formatDateTime(data.updated_at)} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="classes">
          <Card>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Classes</CardTitle>
                <CardDescription>Daftar kelas terkait FAN ini.</CardDescription>
              </div>
              <Button size="sm">+ Tambah Class</Button>
            </CardHeader>
            <CardContent>
              {isClassesLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : isClassesError ? (
                <DataErrorState message={classesError?.message} onRetry={refetchClasses} />
              ) : classList && classList.classes.length > 0 ? (
                <ClassesTable classes={classList.classes} />
              ) : (
                <EmptyPlaceholder
                  title="Belum ada data kelas"
                  description="Tidak ada kelas yang terhubung dengan FAN ini."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sks">
          <Card>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>SKS Definitions</CardTitle>
                <CardDescription>Daftar SKS per FAN.</CardDescription>
              </div>
              <Button size="sm">+ Tambah SKS</Button>
            </CardHeader>
            <CardContent>
              {isSksLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : isSksError ? (
                <DataErrorState message={sksError?.message} onRetry={refetchSks} />
              ) : sksList && sksList.definitions.length > 0 ? (
                <SksTable definitions={sksList.definitions} />
              ) : (
                <EmptyPlaceholder
                  title="Belum ada SKS"
                  description="Hubungkan modul SKS untuk melihat definisi yang tersedia."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress">
          <Card>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Student Progress</CardTitle>
                <CardDescription>Ringkasan progres santri terkait FAN ini.</CardDescription>
              </div>
              <Button size="sm" variant="outline">
                <RefreshCwIcon className="mr-2 size-4" /> Refresh Data
              </Button>
            </CardHeader>
            <CardContent>
              {isReportLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : isReportError ? (
                <DataErrorState message={reportError?.message} onRetry={refetchReport} />
              ) : sksReport && sksReport.length > 0 ? (
                <ProgressSummary rows={sksReport} />
              ) : (
                <EmptyPlaceholder
                  title="Belum ada data progres"
                  description="Tidak ada data SKS untuk FAN ini."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </section>
  );
}

const formatDate = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString();
};

interface MetadataItemProps {
  label: string;
  value: string;
  href?: string;
}

const MetadataItem = ({ label, value, href }: MetadataItemProps) => (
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

interface EmptyPlaceholderProps {
  title: string;
  description: string;
}

const EmptyPlaceholder = ({ title, description }: EmptyPlaceholderProps) => (
  <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-muted/40 p-8 text-center">
    <Layers3Icon className="text-muted-foreground" />
    <p className="text-base font-semibold">{title}</p>
    <p className="text-muted-foreground text-sm">{description}</p>
  </div>
);

const DataErrorState = ({ message, onRetry }: { message?: string; onRetry: () => void }) => (
  <div className="flex flex-col gap-2 rounded-2xl border border-destructive/40 bg-destructive/5 p-6 text-center">
    <p className="font-semibold text-destructive">Gagal memuat data</p>
    <p className="text-sm text-destructive/80">{message ?? "Silakan coba lagi."}</p>
    <Button size="sm" variant="outline" onClick={onRetry}>
      Coba lagi
    </Button>
  </div>
);

const ClassesTable = ({ classes }: { classes: ClassItem[] }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Nama</TableHead>
        <TableHead>Kapasitas</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Dibuat</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {classes.map((item) => (
        <TableRow key={item.id}>
          <TableCell className="font-medium">{item.name}</TableCell>
          <TableCell>{item.capacity ?? "-"}</TableCell>
          <TableCell>
            <Badge className={item.is_active ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}>
              {item.is_active ? "Aktif" : "Nonaktif"}
            </Badge>
          </TableCell>
          <TableCell className="text-sm text-muted-foreground">
            {formatDateTime(item.created_at)}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

const SksTable = ({ definitions }: { definitions: SksDefinition[] }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Nama</TableHead>
        <TableHead>Kode</TableHead>
        <TableHead>KKM</TableHead>
        <TableHead>Status</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {definitions.map((definition) => (
        <TableRow key={definition.id}>
          <TableCell className="font-medium">{definition.name}</TableCell>
          <TableCell>{definition.code}</TableCell>
          <TableCell>{definition.kkm ?? "-"}</TableCell>
          <TableCell>
            <Badge className={definition.is_active ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}>
              {definition.is_active ? "Aktif" : "Nonaktif"}
            </Badge>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

const ProgressSummary = ({ rows }: { rows: SksReportRow[] }) => {
  const total = rows.length;
  const passed = rows.filter((row) => row.is_passed).length;
  const failed = total - passed;
  const averageScore = rows.reduce((sum, row) => sum + (row.average_score ?? 0), 0) / (total || 1);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="border-dashed">
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Total SKS Records</p>
          <p className="text-2xl font-semibold">{total}</p>
        </CardContent>
      </Card>
      <Card className="border-dashed">
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Lulus</p>
          <p className="text-2xl font-semibold text-emerald-600">{passed}</p>
        </CardContent>
      </Card>
      <Card className="border-dashed">
        <CardContent className="p-4">
          <p className="text-sm text-muted-foreground">Tidak Lulus</p>
          <p className="text-2xl font-semibold text-destructive">{failed}</p>
        </CardContent>
      </Card>
      <Card className="lg:col-span-3">
        <CardHeader>
          <CardTitle className="text-base">Rata-rata Nilai</CardTitle>
          <CardDescription>Nilai rata-rata dari seluruh SKS.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold">{Number.isNaN(averageScore) ? "-" : averageScore.toFixed(2)}</p>
          <p className="text-sm text-muted-foreground">Data bersumber dari laporan /reports/sks.</p>
        </CardContent>
      </Card>
    </div>
  );
};
