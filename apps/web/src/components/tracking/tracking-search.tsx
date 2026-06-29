"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const COURIERS = [
  { value: "auto", label: "Auto-detect" },
  { value: "leopards", label: "Leopards Courier" },
  { value: "tcs", label: "TCS" },
  { value: "trax", label: "Trax" },
  { value: "mnp", label: "M&P" },
  { value: "callcourier", label: "Call Courier" },
  { value: "dhl", label: "DHL" },
  { value: "fedex", label: "FedEx" },
];

export function TrackingSearch() {
  const router = useRouter();
  const [trackingNumber, setTrackingNumber] = useState("");
  const [courier, setCourier] = useState("auto");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackingNumber.trim()) return;
    const query = courier !== "auto" ? `?courier=${courier}` : "";
    router.push(`/track/${trackingNumber.trim()}${query}`);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Tracking / Order Number
        </label>
        <input
          type="text"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          placeholder="e.g. LP12345678PK"
          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Courier</label>
        <select
          value={courier}
          onChange={(e) => setCourier(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          {COURIERS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <button
        type="submit"
        className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-lg transition-colors"
      >
        Track Parcel
      </button>
    </form>
  );
}
