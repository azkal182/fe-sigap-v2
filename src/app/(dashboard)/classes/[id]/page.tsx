import { notFound } from "next/navigation";

import { ClassDetailView } from "@/features/classes/components/class-detail-view";

interface ClassDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ClassDetailPage({ params }: ClassDetailPageProps) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ClassDetailView classId={id} />
    </div>
  );
}
