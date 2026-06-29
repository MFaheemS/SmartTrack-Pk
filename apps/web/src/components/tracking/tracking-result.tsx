"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { TrackingTimeline } from "./tracking-timeline";
import type { TrackingResponse } from "@smarttrack/shared";

interface Props {
  trackingNumber: string;
  courier?: string;
}

export function TrackingResult({ trackingNumber, courier }: Props) {
  const { data, isLoading, isError } = useQuery<TrackingResponse>({
    queryKey: ["tracking", trackingNumber, courier],
    queryFn: () =>
      apiClient
        .get(`/track/${trackingNumber}${courier ? `?courier=${courier}` : ""}`)
        .then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-red-700">
        Could not fetch tracking info. Please check the tracking number and try again.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow p-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <p className="text-sm text-gray-500">Tracking Number</p>
            <p className="text-xl font-bold text-gray-900">{data.trackingNumber}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Courier</p>
            <p className="font-semibold text-brand-600 capitalize">{data.courier}</p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              data.status === "delivered"
                ? "bg-green-100 text-green-700"
                : data.status === "in_transit"
                ? "bg-blue-100 text-blue-700"
                : data.status === "delayed"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            {data.status.replace("_", " ").toUpperCase()}
          </span>
        </div>

        {data.estimatedDelivery && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              Estimated delivery:{" "}
              <strong>{new Date(data.estimatedDelivery).toDateString()}</strong>
            </p>
          </div>
        )}
      </div>

      <TrackingTimeline events={data.events} />
    </div>
  );
}
