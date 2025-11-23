"use client";

import { FormEvent, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Building2Icon,
  ClipboardListIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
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
import { notifyError, notifySuccess } from "@/lib/notifications";
import {
  assignDormitoryUser,
  removeDormitoryUser,
} from "@/features/dormitories/api/dormitories";
import { dormitoryQueryKeys } from "@/features/dormitories/hooks/query-keys";
import { useDormitoryDetail } from "@/features/dormitories/hooks/use-dormitory-detail";
import type {
  DormitoryAuditEntry,
  DormitoryFanSummary,
  DormitoryUserAssignment,
} from "@/features/dormitories/types";

type DormitoryDetailViewProps = {
  dormitoryId: string;
};

export function DormitoryDetailView({ dormitoryId }: DormitoryDetailViewProps) {
  const queryClient = useQueryClient();
  const [isAssignDialogOpen, setAssignDialogOpen] = useState(false);
  const [userIdInput, setUserIdInput] = useState("");
  const { data, isLoading, isError, error, refetch } = useDormitoryDetail(dormitoryId);

  const assignMutation = useMutation({
    mutationFn: (userId: string) => assignDormitoryUser(dormitoryId, userId),
    onSuccess: () => {
      notifySuccess("User berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: dormitoryQueryKeys.detail(dormitoryId) });
      setAssignDialogOpen(false);
      setUserIdInput("");
    },
    onError: (assignError: unknown) => {
      const message = assignError instanceof Error ? assignError.message : "Gagal assign user";
      notifyError(message);
    },
  });

  const removeMutation = useMutation({
    mutationFn: (userId: string) => removeDormitoryUser(dormitoryId, userId),
    onSuccess: () => {
      notifySuccess("User berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: dormitoryQueryKeys.detail(dormitoryId) });
    },
    onError: (removeError: unknown) => {
      const message = removeError instanceof Error ? removeError.message : "Gagal menghapus user";
      notifyError(message);
    },
  });

  const handleAssignSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userIdInput.trim()) {
      notifyError("Masukkan User ID");
      return;
    }
    assignMutation.mutate(userIdInput.trim());
  };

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
          <CardTitle className="text-destructive">Tidak dapat memuat detail dormitory</CardTitle>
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

  const stats = [
    {
      label: "Total Santri",
      value: data.capacity_current ?? "-",
      icon: UsersIcon,
    },
    {
      label: "Kapasitas Maksimum",
      value: data.capacity_max ?? "-",
      icon: Building2Icon,
    },
    {
      label: "FAN Aktif",
      value: "-",
      icon: ShieldCheckIcon,
    },
  ];

  return (
    <section className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">Kode: {data.code}</Badge>
              <Badge variant={data.gender === "male" ? "default" : "outline"}>
                {data.gender === "male" ? "Putra" : "Putri"}
              </Badge>
              <Badge variant="outline">{data.level}</Badge>
              <Badge className={data.is_active ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}>
                {data.is_active ? "Aktif" : "Nonaktif"}
              </Badge>
            </div>
            <CardTitle className="text-3xl font-bold">{data.name}</CardTitle>
            {data.description && (
              <CardDescription className="max-w-2xl">{data.description}</CardDescription>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline">Edit Dormitory</Button>
            <Button variant="outline">Kelola Pengguna</Button>
            <Button variant="default">Tambah FAN</Button>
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
          <TabsTrigger value="users">Assigned Users</TabsTrigger>
          <TabsTrigger value="relations">FANs & Classes</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <Card>
            <CardHeader>
              <CardTitle>Metadata</CardTitle>
              <CardDescription>Informasi dasar dormitory</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <MetadataItem label="Nama" value={data.name} />
                <MetadataItem label="Kode" value={data.code} />
                <MetadataItem label="Gender" value={data.gender === "male" ? "Putra" : "Putri"} />
                <MetadataItem label="Level" value={data.level} />
                <MetadataItem label="Status" value={data.is_active ? "Aktif" : "Nonaktif"} />
                <MetadataItem label="Dibuat" value={new Date(data.created_at).toLocaleString()} />
                <MetadataItem label="Diperbarui" value={new Date(data.updated_at).toLocaleString()} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Assigned Users</CardTitle>
                <CardDescription>Daftar ustadz/staf yang terhubung ke dormitory ini.</CardDescription>
              </div>
              <Dialog open={isAssignDialogOpen} onOpenChange={setAssignDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm">+ Assign User</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Assign user ke {data.name}</DialogTitle>
                    <DialogDescription>
                      Masukkan User ID sementara (placeholder). Integrasi autocomplete akan ditambahkan saat modul pengguna siap.
                    </DialogDescription>
                  </DialogHeader>
                  <form className="space-y-4" onSubmit={handleAssignSubmit}>
                    <div className="space-y-2">
                      <Label htmlFor="user-id">User ID</Label>
                      <Input
                        id="user-id"
                        value={userIdInput}
                        onChange={(event) => setUserIdInput(event.target.value)}
                        placeholder="contoh: user-uuid"
                      />
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="ghost" onClick={() => setAssignDialogOpen(false)}>
                        Batal
                      </Button>
                      <Button type="submit" disabled={assignMutation.isPending}>
                        {assignMutation.isPending ? "Menambahkan..." : "Assign"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {renderAssignedUsersTable(data.assigned_users ?? [], {
                mutate: (userId: string) => removeMutation.mutate(userId),
                isPending: removeMutation.isPending,
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="relations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>FANs Terkait</CardTitle>
              <CardDescription>Daftar FAN di bawah dormitory ini.</CardDescription>
            </CardHeader>
            <CardContent>
              {renderFansList(data.fans ?? [])}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Jadwal / Classes</CardTitle>
              <CardDescription>Jadwal kelas terkait FAN dormitory.</CardDescription>
            </CardHeader>
            <CardContent>
              <EmptyPlaceholder
                title="Belum ada data kelas"
                description="Tambahkan integrasi ke modul kelas untuk menampilkan jadwal."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit">
          <Card>
            <CardHeader>
              <CardTitle>Audit Trail</CardTitle>
              <CardDescription>Riwayat perubahan (akan terhubung ke API audit logs).</CardDescription>
            </CardHeader>
            <CardContent>
              {renderAuditTimeline(data.audit_logs ?? [])}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </section>
  );
}

type MetadataItemProps = {
  label: string;
  value: string;
};

const MetadataItem = ({ label, value }: MetadataItemProps) => (
  <div>
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="text-lg font-medium">{value}</p>
  </div>
);

type EmptyPlaceholderProps = {
  title: string;
  description: string;
};

const EmptyPlaceholder = ({ title, description }: EmptyPlaceholderProps) => (
  <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-muted/40 p-8 text-center">
    <ClipboardListIcon className="text-muted-foreground" />
    <p className="text-base font-semibold">{title}</p>
    <p className="text-muted-foreground text-sm">{description}</p>
  </div>
);

const renderAssignedUsersTable = (
  users: DormitoryUserAssignment[],
  removeHandlers: { mutate: (userId: string) => void; isPending: boolean },
) => {
  if (users.length === 0) {
    return (
      <EmptyPlaceholder
        title="Belum ada pengguna"
        description="Gunakan tombol Assign User untuk menambahkan ustadz/staf."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nama</TableHead>
          <TableHead>Username</TableHead>
          <TableHead>Roles</TableHead>
          <TableHead>Assigned At</TableHead>
          <TableHead className="text-right">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell className="font-medium">{user.name}</TableCell>
            <TableCell>{user.username}</TableCell>
            <TableCell>
              <div className="flex flex-wrap gap-1">
                {user.roles.map((role) => (
                  <Badge key={role} variant="outline">
                    {role}
                  </Badge>
                ))}
              </div>
            </TableCell>
            <TableCell>{new Date(user.assigned_at).toLocaleString()}</TableCell>
            <TableCell className="text-right">
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive"
                disabled={removeHandlers.isPending}
                onClick={() => removeHandlers.mutate(user.id)}
              >
                Hapus
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

const renderFansList = (fans: DormitoryFanSummary[]) => {
  if (fans.length === 0) {
    return (
      <EmptyPlaceholder
        title="Belum ada FAN"
        description="Integrasi API akan menampilkan daftar FAN aktif di sini."
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {fans.map((fan) => (
        <Card key={fan.id} className="border-dashed">
          <CardContent className="space-y-2 p-4">
            <div className="flex items-center justify-between">
              <p className="text-base font-semibold">{fan.name}</p>
              <Badge variant="outline">{fan.level}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{fan.class_count} kelas terhubung</p>
            <p className="text-xs text-muted-foreground">Dibuat {new Date(fan.created_at).toLocaleDateString()}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

const renderAuditTimeline = (audits: DormitoryAuditEntry[]) => {
  if (audits.length === 0) {
    return (
      <EmptyPlaceholder
        title="Audit log kosong"
        description="Riwayat perubahan akan muncul setelah integrasi endpoint audit."
      />
    );
  }

  return (
    <div className="space-y-4">
      {audits.map((log) => (
        <div key={log.id} className="space-y-1">
          <div className="flex items-center justify-between">
            <p className="font-medium">{log.action}</p>
            <span className="text-muted-foreground text-xs">
              {new Date(log.created_at).toLocaleString()}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{log.description}</p>
          {log.actor && (
            <p className="text-xs text-muted-foreground">Oleh {log.actor}</p>
          )}
          <Separator />
        </div>
      ))}
    </div>
  );
};
