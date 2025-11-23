import { notFound } from "next/navigation";

import { DormitoryDetailView } from "@/features/dormitories/components/dormitory-detail-view";

interface DormitoryDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function DormitoryDetailPage({ params }: DormitoryDetailPageProps) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <DormitoryDetailView dormitoryId={id} />
    </div>
  );
}
