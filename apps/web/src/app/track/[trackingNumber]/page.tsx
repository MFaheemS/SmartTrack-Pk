import { TrackingResult } from "@/components/tracking/tracking-result";

interface Props {
  params: { trackingNumber: string };
  searchParams: { courier?: string };
}

export default function TrackPage({ params, searchParams }: Props) {
  return (
    <main className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <TrackingResult
          trackingNumber={params.trackingNumber}
          courier={searchParams.courier}
        />
      </div>
    </main>
  );
}
