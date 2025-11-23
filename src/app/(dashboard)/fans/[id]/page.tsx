import { notFound } from "next/navigation";

import { FanDetailView } from "@/features/fans/components/fan-detail-view";

interface FanDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function FanDetailPage({ params }: FanDetailPageProps) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <FanDetailView fanId={id} />
    </div>
  );
}
