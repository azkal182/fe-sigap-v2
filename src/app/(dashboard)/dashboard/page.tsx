import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const upcomingWidgets = [
  {
    title: "Attendance Summary",
    description: "GET /api/reports/attendance/students?date=today",
  },
  {
    title: "Upcoming SKS Exams",
    description: "GET /api/sks-exams?start_date=today&end_date=+7days",
  },
  {
    title: "Recent Audit Logs",
    description: "GET /api/audit-logs?limit=10",
  },
  {
    title: "Leave Permits Pending",
    description: "GET /api/leave-permits?status=pending",
  },
];

export default function DashboardPage() {
  return (
    <section className="space-y-6">
      <header className="space-y-2">
        <p className="text-sm uppercase tracking-widest text-primary">Dashboard</p>
        <h1 className="text-3xl font-bold tracking-tight">
          Selamat datang di SIGAP Dashboard
        </h1>
        <p className="text-muted-foreground">
          Placeholder ini menunggu integrasi widget KPI sesuai panduan di frontend_guide.md
          bagian 4.1. Setelah Phase 2 dan seterusnya siap, gantikan komponen berikut
          dengan kartu data sesungguhnya.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {upcomingWidgets.map((widget) => (
          <Card key={widget.title} className="border-dashed">
            <CardHeader>
              <CardTitle className="text-base font-semibold">
                {widget.title}
              </CardTitle>
              <CardDescription>{widget.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                Data belum tersedia. Akan terhubung setelah API di Phase berikutnya.
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Checklist Pengembangan Dashboard</CardTitle>
          <CardDescription>
            Ringkasan pekerjaan lanjutan sesuai Phase 1 & 2 planning.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-inside list-disc space-y-2 text-sm text-muted-foreground">
            <li>Integrasi data Attendance, SKS Exams, Audit Logs, Leave Permits.</li>
            <li>Tambahkan filter dormitory & tanggal sesuai guide.</li>
            <li>Implementasi kartu interaktif (chart, donut, timeline).</li>
            <li>Pastikan permission-based visibility untuk widget khusus.</li>
          </ul>
        </CardContent>
      </Card>
    </section>
  );
}
