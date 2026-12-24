import React, { useMemo } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Package,
  Clock,
  Bike,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import useAxiosSecure from "../../../Hooks/userAxiosSecure";
import DashboardCharts from "./DashboardCharts";

const AdminOverview = ({ user }) => {
  const axiosSecure = useAxiosSecure();

  const { data: parcels = [], isLoading: loadingParcels } = useQuery({
    queryKey: ["admin-overview-parcels"],
    queryFn: async () => {
      const res = await axiosSecure.get("/parcels");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { data: riders = [] } = useQuery({
    queryKey: ["admin-overview-riders"],
    queryFn: async () => {
      const res = await axiosSecure.get("/riders");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["admin-overview-payments"],
    queryFn: async () => {
      const res = await axiosSecure.get("/payments");
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const stats = useMemo(() => {
    const unassigned = parcels.filter(
      (p) => !p.riderId && p.deliveryStatus !== "parcel_delivered"
    ).length;
    const delivered = parcels.filter(
      (p) => p.deliveryStatus === "parcel_delivered"
    ).length;
    const approvedRiders = riders.filter((r) => r.status === "approved").length;
    const pendingRiders = riders.filter((r) => r.status === "pending").length;

    return {
      totalParcels: parcels.length,
      unassigned,
      delivered,
      approvedRiders,
      pendingRiders,
    };
  }, [parcels, riders]);

  return (
    <div className="mx-auto space-y-6">
      {/* Hero */}
      <div className="bg-[#0B1E1B] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#D4ED31] mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin Control Panel
          </span>
          <h1 className="text-2xl font-bold">
            Welcome, {user?.displayName || "Admin"}
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 mt-1">
            Monitor all shipments, approve riders, and assign pickups.
          </p>
        </div>
        <Link
          to="/dashboard/assign-riders"
          className="btn bg-[#D4ED31] hover:bg-[#c5dc26] text-[#0B1E1B] font-bold border-none rounded-xl shrink-0"
        >
          <Bike className="w-4 h-4" />
          <span>Assign Riders</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Total Parcels
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {loadingParcels ? "..." : stats.totalParcels}
            </p>
          </div>
          <Package className="w-8 h-8 text-gray-700" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Needs Rider
            </p>
            <p className="text-2xl font-black text-amber-600 mt-1">
              {loadingParcels ? "..." : stats.unassigned}
            </p>
          </div>
          <Clock className="w-8 h-8 text-amber-500" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Approved Riders
            </p>
            <p className="text-2xl font-black text-emerald-600 mt-1">
              {stats.approvedRiders}
            </p>
            <p className="text-[11px] text-gray-400">
              {stats.pendingRiders} pending
            </p>
          </div>
          <Bike className="w-8 h-8 text-emerald-500" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Delivered
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {loadingParcels ? "..." : stats.delivered}
            </p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-[#0B1E1B]" />
        </div>
      </div>

      {/* Single Area Chart */}
      <DashboardCharts
        role="admin"
        parcels={parcels}
        payments={payments}
      />

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to="/dashboard/assign-riders"
          className="bg-white rounded-2xl border border-gray-100 p-5 hover:bg-gray-50 flex items-center justify-between"
        >
          <span className="font-bold text-gray-800">
            Assign Riders to Parcels
          </span>
          <ArrowRight className="w-4 h-4 text-gray-500" />
        </Link>
        <Link
          to="/dashboard/approve-riders"
          className="bg-white rounded-2xl border border-gray-100 p-5 hover:bg-gray-50 flex items-center justify-between"
        >
          <span className="font-bold text-gray-800">
            Approve Pending Riders
          </span>
          <ArrowRight className="w-4 h-4 text-gray-500" />
        </Link>
      </div>
    </div>
  );
};

export default AdminOverview;
