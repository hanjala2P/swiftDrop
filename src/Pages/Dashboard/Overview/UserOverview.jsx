import React, { useMemo } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Package,
  Clock,
  CheckCircle2,
  Wallet,
  ArrowRight,
  CreditCard,
} from "lucide-react";
import useAxiosSecure from "../../../Hooks/userAxiosSecure";
import DashboardCharts from "./DashboardCharts";

const UserOverview = ({ user }) => {
  const axiosSecure = useAxiosSecure();

  const { data: parcels = [], isLoading } = useQuery({
    queryKey: ["user-overview-parcels", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/parcels?email=${encodeURIComponent(user.email)}`
      );
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["user-overview-payments", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/payments?email=${encodeURIComponent(user.email)}`
      );
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const stats = useMemo(() => {
    const unpaid = parcels.filter((p) => p.paymentStatus !== "paid").length;
    const delivered = parcels.filter(
      (p) => p.deliveryStatus === "parcel_delivered"
    ).length;
    const totalPaid = payments.reduce(
      (sum, item) => sum + (Number(item?.amount) || 0),
      0
    );
    return { total: parcels.length, unpaid, delivered, totalPaid };
  }, [parcels, payments]);

  return (
    <div className="mx-auto space-y-6">
      {/* Hero */}
      <div className="bg-[#0B1E1B] text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#D4ED31] mb-2">
            Customer Dashboard
          </span>
          <h1 className="text-2xl font-bold">
            Welcome, {user?.displayName || "User"}
          </h1>
          <p className="text-xs sm:text-sm text-gray-300 mt-1">
            Book parcels, complete payments, and track your deliveries.
          </p>
        </div>
        <Link
          to="/sendParcel"
          className="btn bg-[#D4ED31] hover:bg-[#c5dc26] text-[#0B1E1B] font-bold border-none rounded-xl shrink-0"
        >
          <Package className="w-4 h-4" />
          <span>Send Parcel</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              My Parcels
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {isLoading ? "..." : stats.total}
            </p>
          </div>
          <Package className="w-8 h-8 text-gray-700" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Unpaid Parcels
            </p>
            <p className="text-2xl font-black text-amber-600 mt-1">
              {isLoading ? "..." : stats.unpaid}
            </p>
          </div>
          <Clock className="w-8 h-8 text-amber-500" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Delivered
            </p>
            <p className="text-2xl font-black text-emerald-600 mt-1">
              {isLoading ? "..." : stats.delivered}
            </p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase text-gray-400">
              Total Paid
            </p>
            <p className="text-2xl font-black text-gray-900 mt-1">
              {stats.totalPaid.toFixed(0)} TK
            </p>
          </div>
          <Wallet className="w-8 h-8 text-[#0B1E1B]" />
        </div>
      </div>

      {/* Single Area Chart */}
      <DashboardCharts
        role="user"
        parcels={parcels}
        payments={payments}
      />

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link
          to="/dashboard/my-parcels"
          className="bg-white rounded-2xl border border-gray-100 p-5 hover:bg-gray-50 flex items-center justify-between"
        >
          <span className="font-bold text-gray-800">
            View & Track My Parcels
          </span>
          <ArrowRight className="w-4 h-4 text-gray-500" />
        </Link>
        <Link
          to="/dashboard/payment-history"
          className="bg-white rounded-2xl border border-gray-100 p-5 hover:bg-gray-50 flex items-center justify-between"
        >
          <div className="flex items-center gap-2 font-bold text-gray-800">
            <CreditCard className="w-4 h-4" />
            <span>Payment History</span>
          </div>
          <ArrowRight className="w-4 h-4 text-gray-500" />
        </Link>
      </div>
    </div>
  );
};

export default UserOverview;
