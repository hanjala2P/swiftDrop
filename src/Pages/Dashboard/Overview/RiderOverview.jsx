import React, { useMemo } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Truck, CheckCircle2, Wallet, ArrowRight, Bike } from "lucide-react";
import useAxiosSecure from "../../../Hooks/userAxiosSecure";
import DashboardCharts from "./DashboardCharts";

const getRiderEarnings = (parcel) => {
  if (parcel?.deliveryStatus !== "parcel_delivered") return 0;
  const cost = Number(parcel?.cost) || 0;
  const fromDist = (parcel?.senderDistrict || parcel?.pickupDistrict || "")
    .trim()
    .toLowerCase();
  const toDist = (
    parcel?.receiverDistrict ||
    parcel?.reciecerDistrict ||
    parcel?.district ||
    ""
  )
    .trim()
    .toLowerCase();
  const rate = fromDist && toDist && fromDist === toDist ? 0.8 : 0.6;
  return cost * rate;
};

const RiderOverview = ({ user }) => {
  const axiosSecure = useAxiosSecure();

  const { data: parcels = [], isLoading } = useQuery({
    queryKey: ["rider-overview-parcels", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/parcels/riders?riderEmail=${encodeURIComponent(user.email)}`
      );
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const stats = useMemo(() => {
    const active = parcels.filter(
      (p) =>
        p.deliveryStatus !== "parcel_delivered" &&
        p.deliveryStatus !== "rider_rejected"
    ).length;

    const deliveredParcels = parcels.filter(
      (p) => p.deliveryStatus === "parcel_delivered"
    );

    const earnings = deliveredParcels.reduce(
      (sum, p) => sum + getRiderEarnings(p),
      0
    );

    return {
      active,
      completed: deliveredParcels.length,
      earnings,
    };
  }, [parcels]);

  return (
    <div className="mx-auto space-y-6">
      {/* Hero */}
      <div className="bg-[#0B1E1B] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#D4ED31] mb-2">
            Rider Dashboard
          </span>
          <h1 className="text-2xl font-bold">
            Welcome, {user?.displayName || "Rider"}
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 mt-1">
            Manage assigned pickups, update statuses, and track your earnings.
          </p>
        </div>
        <Link
          to="/dashboard/assigned-delivery"
          className="btn bg-[#D4ED31] hover:bg-[#c5dc26] text-[#0B1E1B] font-bold border-none rounded-xl shrink-0"
        >
          <Bike className="w-4 h-4" />
          <span>Assigned Deliveries</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Active Deliveries
            </p>
            <p className="text-2xl font-black text-amber-600 mt-1">
              {isLoading ? "..." : stats.active}
            </p>
          </div>
          <Truck className="w-8 h-8 text-amber-500" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Completed
            </p>
            <p className="text-2xl font-black text-emerald-600 mt-1">
              {isLoading ? "..." : stats.completed}
            </p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Total Earnings
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {stats.earnings.toFixed(2)} TK
            </p>
          </div>
          <Wallet className="w-8 h-8 text-[#0B1E1B]" />
        </div>
      </div>

      {/* Single Area Chart */}
      <DashboardCharts role="rider" deliveries={parcels} />

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to="/dashboard/assigned-delivery"
          className="bg-white rounded-2xl border border-gray-100 p-5 hover:bg-gray-50 flex items-center justify-between"
        >
          <span className="font-bold text-gray-800">
            Go to Assigned Deliveries
          </span>
          <ArrowRight className="w-4 h-4 text-gray-500" />
        </Link>
        <Link
          to="/dashboard/completed-delivery"
          className="bg-white rounded-2xl border border-gray-100 p-5 hover:bg-gray-50 flex items-center justify-between"
        >
          <span className="font-bold text-gray-800">
            Completed Deliveries & Cash Out
          </span>
          <ArrowRight className="w-4 h-4 text-gray-500" />
        </Link>
      </div>
    </div>
  );
};

export default RiderOverview;
