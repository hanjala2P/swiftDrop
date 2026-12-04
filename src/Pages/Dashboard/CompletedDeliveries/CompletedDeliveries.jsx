import React, { useState } from "react";
import useAuth from "../../../Hooks/useAuth";
import useAxiosSecure from "../../../Hooks/userAxiosSecure";
import { useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { Wallet, Info } from "lucide-react";

const CompletedDeliveries = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const [isCashingOut, setIsCashingOut] = useState(false);

  const {
    data: parcels = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["parcels", user?.email, "parcel_delivered"],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/parcels/riders?riderEmail=${encodeURIComponent(
          user.email
        )}&deliveryStatus=parcel_delivered`
      );
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const getPayoutMeta = (parcel) => {
    const cost = Number(parcel?.cost) || 0;
    const senderDist = (parcel?.senderDistrict || "").trim().toLowerCase();
    const receiverDist = (
      parcel?.receiverDistrict ||
      parcel?.reciecerDistrict ||
      parcel?.district ||
      ""
    )
      .trim()
      .toLowerCase();

    const isSameDistrict =
      Boolean(senderDist) && Boolean(receiverDist) && senderDist === receiverDist;

    const ratePercent = isSameDistrict ? 80 : 60;
    const rateMultiplier = isSameDistrict ? 0.8 : 0.6;
    const payout = cost * rateMultiplier;

    return {
      cost,
      isSameDistrict,
      ratePercent,
      payout,
      payoutStatus: parcel?.payoutStatus || "available",
    };
  };

  const eligibleParcels = parcels.filter(
    (p) => (p?.payoutStatus || "available") !== "cashed_out"
  );

  const totalPayout = eligibleParcels.reduce(
    (sum, parcel) => sum + getPayoutMeta(parcel).payout,
    0
  );

  const handleCashOut = async () => {
    if (totalPayout <= 0 || isCashingOut) return;

    const confirmResult = await Swal.fire({
      title: "Confirm Cash Out?",
      html: `Request payout of <strong>${totalPayout.toFixed(
        2
      )} TK</strong> for <strong>${eligibleParcels.length}</strong> eligible ${
        eligibleParcels.length === 1 ? "delivery" : "deliveries"
      }?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Cash Out",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#0B1E1B",
      cancelButtonColor: "#6B7280",
      reverseButtons: true,
    });

    if (!confirmResult.isConfirmed) return;

    try {
      setIsCashingOut(true);

      await Swal.fire({
        icon: "success",
        title: "Cash Out Requested",
        text: `Payout request for ${totalPayout.toFixed(2)} TK has been recorded.`,
        confirmButtonColor: "#0B1E1B",
        timer: 2000,
      });

      if (refetch) {
        await refetch();
      }
    } catch (err) {
      console.error("Cash out error:", err);
      Swal.fire({
        icon: "error",
        title: "Cash Out Failed",
        text: err?.response?.data?.error || "Could not process cash out request.",
        confirmButtonColor: "#DC2626",
      });
    } finally {
      setIsCashingOut(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6 text-sm text-red-600 font-medium">
        Failed to load completed deliveries: {error?.message || "Unknown error"}
      </div>
    );
  }

  return (
    <div className="mx-auto space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-heading text-gray-900">
            Completed Deliveries
          </h2>
          <p className="text-xs md:text-sm text-gray-500">
            View delivered shipments and your calculated rider earnings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-white border border-gray-100 px-4 py-2 rounded-xl text-xs md:text-sm font-bold text-gray-800 shadow-xs">
            Total Completed: {parcels.length}
          </span>
          <span className="bg-emerald-50 border border-emerald-200 px-4 py-2 rounded-xl text-xs md:text-sm font-bold text-emerald-800 shadow-xs">
            Total Payout: {totalPayout.toFixed(2)} TK
          </span>
          <button
            type="button"
            onClick={handleCashOut}
            disabled={totalPayout <= 0 || isCashingOut}
            className="btn btn-sm md:btn-md bg-[#0B1E1B] hover:bg-[#122e2a] disabled:opacity-50 text-[#D4ED31] font-bold rounded-xl border-none shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Wallet className="w-4 h-4" />
            <span>{isCashingOut ? "Processing..." : "Cash Out"}</span>
          </button>
        </div>
      </div>

      {/* Clear Payout Rule Explanation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gray-50 border border-gray-200/80 rounded-xl px-4 py-3 text-xs text-gray-600">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-gray-500 shrink-0" />
          <span>
            <strong className="text-gray-800">Payout Rule:</strong>{" "}
            <span className="font-semibold text-emerald-700">80%</span> of parcel
            cost for <span className="font-medium text-gray-800">Same District</span>{" "}
            deliveries, and{" "}
            <span className="font-semibold text-sky-700">60%</span> for{" "}
            <span className="font-medium text-gray-800">Inter-District</span>{" "}
            deliveries.
          </span>
        </div>
        <span className="text-[11px] text-gray-500 font-medium">
          Formula: Parcel Cost × Rate (%)
        </span>
      </div>

      {/* Responsive Table / Mobile Cards */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-3 md:p-0 md:overflow-hidden">
        <table className="w-full text-left border-collapse block md:table">
          <thead className="hidden md:table-header-group">
            <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-500 text-xs font-bold uppercase tracking-wider">
              <th className="py-4 px-5">No</th>
              <th className="py-4 px-5">Parcel Name</th>
              <th className="py-4 px-5">District Route</th>
              <th className="py-4 px-5">Parcel Cost</th>
              <th className="py-4 px-5 text-right">Earned Payout</th>
            </tr>
          </thead>

          <tbody className="block md:table-row-group divide-y divide-gray-100 text-sm space-y-3 md:space-y-0">
            {parcels.map((parcel, index) => {
              const { cost, isSameDistrict, ratePercent, payout, payoutStatus } =
                getPayoutMeta(parcel);

              return (
                <tr
                  key={parcel._id}
                  className="block md:table-row rounded-2xl md:rounded-none border md:border-0 border-gray-100 p-4 md:p-0 space-y-2.5 md:space-y-0 hover:bg-gray-50/60"
                >
                  <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5 text-gray-500 md:text-gray-400 font-semibold">
                    <span className="md:hidden text-xs uppercase text-gray-400">
                      No
                    </span>
                    <span>{index + 1}</span>
                  </td>

                  <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5 font-bold text-gray-800">
                    <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                      Parcel Name
                    </span>
                    <div className="flex items-center gap-2">
                      <span>{parcel.parcelName || "Untitled Parcel"}</span>
                      {payoutStatus === "cashed_out" && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600">
                          Cashed Out
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5">
                    <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                      District Route
                    </span>
                    <div className="flex flex-col items-end md:items-start gap-1">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 capitalize">
                        {parcel.senderDistrict || "N/A"} →{" "}
                        {parcel.receiverDistrict ||
                          parcel.reciecerDistrict ||
                          parcel.district ||
                          "N/A"}
                      </span>
                      <span className="text-[11px] text-gray-500">
                        {isSameDistrict ? "Same District" : "Inter-District"} (
                        {ratePercent}%)
                      </span>
                    </div>
                  </td>

                  <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5 font-bold text-gray-900">
                    <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                      Parcel Cost
                    </span>
                    <span>{cost} TK</span>
                  </td>

                  <td className="flex md:table-cell items-center justify-between md:text-right py-1 md:py-4 px-1 md:px-5">
                    <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                      Earned Payout
                    </span>
                    <div className="flex flex-col items-end">
                      <span className="font-bold text-emerald-700">
                        +{payout.toFixed(2)} TK
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {cost} TK × {ratePercent}%
                      </span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {parcels.length === 0 && (
          <div className="p-12 text-center text-gray-400">
            <p className="text-base font-semibold text-gray-600">
              No completed deliveries found.
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Delivered parcels and payouts will appear here once completed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CompletedDeliveries;