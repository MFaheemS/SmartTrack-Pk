"use client";

import { format } from "date-fns";
import type { TrackingEvent } from "@smarttrack/shared";

interface Props {
  events: TrackingEvent[];
}

export function TrackingTimeline({ events }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow p-6">
      <h2 className="font-semibold text-gray-800 mb-4">Shipment History</h2>
      <ol className="relative border-l border-gray-200 space-y-6 ml-3">
        {events.map((event, i) => (
          <li key={i} className="ml-6">
            <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 ring-4 ring-white">
              <span className="h-2 w-2 rounded-full bg-white" />
            </span>
            <p className="font-medium text-gray-900">{event.description}</p>
            <p className="text-sm text-gray-500">{event.location}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {format(new Date(event.timestamp), "dd MMM yyyy, hh:mm a")}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
