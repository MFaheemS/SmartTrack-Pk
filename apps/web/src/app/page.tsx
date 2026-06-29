import { TrackingSearch } from "@/components/tracking/tracking-search";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-brand-50 to-blue-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl text-center space-y-6">
        <h1 className="text-4xl font-bold text-brand-900">SmartTrack PK</h1>
        <p className="text-lg text-gray-600">
          Track your parcel from Leopards, TCS, Trax, M&amp;P, Call Courier and more — all in one place.
        </p>
        <TrackingSearch />
      </div>
    </main>
  );
}
