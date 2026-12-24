import React, { useMemo, useState } from "react";
import { useLocation, Link, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Mail,
  ShieldCheck,
  Calendar,
  Package,
  CreditCard,
  ArrowLeft,
  Bike,
  Wallet,
  CheckCircle2,
} from "lucide-react";
import useAuth from "../../Hooks/useAuth";
import useAxiosSecure from "../../Hooks/userAxiosSecure";

const ITEMS_PER_PAGE = 5;

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-gray-100 bg-gray-50/40 text-xs sm:text-sm">
      <p className="text-gray-500">
        Page <strong className="text-gray-900">{currentPage}</strong> of{" "}
        <strong className="text-gray-900">{totalPages}</strong>
      </p>
      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(currentPage - 1, 1))}
          className="btn btn-xs sm:btn-sm rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
        >
          Prev
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
          <button
            key={pageNum}
            type="button"
            onClick={() => onPageChange(pageNum)}
            className={`btn btn-xs sm:btn-sm rounded-xl border-none cursor-pointer ${
              pageNum === currentPage
                ? "bg-[#0B1E1B] text-[#D4ED31]"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {pageNum}
          </button>
        ))}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(currentPage + 1, totalPages))}
          className="btn btn-xs sm:btn-sm rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
        >
          Next
        </button>
      </div>
    </div>
  );
};

const statusBadgeMap = {
  "pending-pickup": "bg-amber-50 text-amber-700 border-amber-200",
  parcel_paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rider_assigned: "bg-amber-100 text-amber-800 border-amber-200",
  rider_arriving: "bg-emerald-100 text-emerald-800 border-emerald-200",
  parcel_picked_up: "bg-sky-50 text-sky-700 border-sky-200",
  parcel_delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rider_rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

const normalizeRoleValue = (value) => {
  if (typeof value === "string" && value.trim()) {
    return value.trim().toLowerCase();
  }
  if (value && typeof value === "object" && typeof value.role === "string") {
    return value.role.trim().toLowerCase();
  }
  return "user";
};

const UserProfile = () => {
  const { user: authUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const axiosSecure = useAxiosSecure();

  const profileUser = location.state?.targetUser || authUser;
  const targetEmail = profileUser?.email;

  const { data: authRoleData } = useQuery({
    queryKey: ["user-role-normalized", authUser?.email],
    enabled: !!authUser?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/users/${encodeURIComponent(authUser.email)}/role`
      );
      return normalizeRoleValue(res.data?.role ?? res.data);
    },
  });

  const { data: targetRoleData } = useQuery({
    queryKey: ["user-role-normalized", targetEmail],
    enabled: !!targetEmail && !profileUser?.role,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/users/${encodeURIComponent(targetEmail)}/role`
      );
      return normalizeRoleValue(res.data?.role ?? res.data);
    },
  });

  const authRole = normalizeRoleValue(authRoleData);
  const isAdmin = authRole === "admin";
  const isOwnProfile = targetEmail === authUser?.email;
  const canViewPayments = isOwnProfile || isAdmin;
  const profileRole = normalizeRoleValue(profileUser?.role || targetRoleData);
  const isRiderProfile = profileRole === "rider";

  const [activeTab, setActiveTab] = useState(
    isRiderProfile ? "deliveries" : "parcels"
  );
  const [parcelPage, setParcelPage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const [deliveryPage, setDeliveryPage] = useState(1);

  const { data: parcels = [], isLoading: loadingParcels } = useQuery({
    queryKey: ["profile-parcels", targetEmail],
    enabled: !!targetEmail,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/parcels?email=${encodeURIComponent(targetEmail)}`
      );
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { data: payments = [], isLoading: loadingPayments } = useQuery({
    queryKey: ["profile-payments", targetEmail],
    enabled: !!targetEmail && canViewPayments,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/payments?email=${encodeURIComponent(targetEmail)}`
      );
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const { data: deliveries = [], isLoading: loadingDeliveries } = useQuery({
    queryKey: ["profile-rider-deliveries", targetEmail],
    enabled: !!targetEmail && isRiderProfile,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/parcels/riders?riderEmail=${encodeURIComponent(targetEmail)}`
      );
      return Array.isArray(res.data) ? res.data : [];
    },
  });

  const stats = useMemo(() => {
    const totalSpent = payments.reduce(
      (sum, item) => sum + (Number(item?.amount) || 0),
      0
    );

    const completedDeliveries = deliveries.filter(
      (d) => d.deliveryStatus === "parcel_delivered"
    );

    const riderEarnings = completedDeliveries.reduce((sum, d) => {
      const cost = Number(d?.cost) || 0;
      const fromDist = (d?.senderDistrict || d?.pickupDistrict || "")
        .trim()
        .toLowerCase();
      const toDist = (
        d?.receiverDistrict ||
        d?.reciecerDistrict ||
        d?.district ||
        ""
      )
        .trim()
        .toLowerCase();
      const rate = fromDist && toDist && fromDist === toDist ? 0.8 : 0.6;
      return sum + cost * rate;
    }, 0);

    return {
      totalSpent,
      completedCount: completedDeliveries.length,
      riderEarnings,
    };
  }, [payments, deliveries]);

  const parcelTotalPages = Math.max(
    Math.ceil(parcels.length / ITEMS_PER_PAGE),
    1
  );
  const paginatedParcels = parcels.slice(
    (parcelPage - 1) * ITEMS_PER_PAGE,
    parcelPage * ITEMS_PER_PAGE
  );

  const paymentTotalPages = Math.max(
    Math.ceil(payments.length / ITEMS_PER_PAGE),
    1
  );
  const paginatedPayments = payments.slice(
    (paymentPage - 1) * ITEMS_PER_PAGE,
    paymentPage * ITEMS_PER_PAGE
  );

  const deliveryTotalPages = Math.max(
    Math.ceil(deliveries.length / ITEMS_PER_PAGE),
    1
  );
  const paginatedDeliveries = deliveries.slice(
    (deliveryPage - 1) * ITEMS_PER_PAGE,
    deliveryPage * ITEMS_PER_PAGE
  );

  const formatDate = (dateValue) => {
    if (!dateValue) return "N/A";
    const d = new Date(dateValue);
    if (Number.isNaN(d.getTime())) return "N/A";
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/dashboard", { replace: true });
    }
  };

  return (
    <div className="mx-auto space-y-5">
      {/* Top Bar (1-step back only) */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={handleGoBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-100 shadow-xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
      </div>

      {/* Profile Header Card */}
      <div className="bg-[#0B1E1B] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={
              profileUser?.photoURL || "https://i.ibb.co/4pDNDk1/avatar.png"
            }
            alt={profileUser?.displayName || "User"}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border border-white/20 shrink-0"
            referrerPolicy="no-referrer"
          />
          <div className="space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/10 text-[#D4ED31] capitalize">
              <ShieldCheck className="w-3.5 h-3.5" />
              {profileRole}
            </span>
            <h1 className="text-lg sm:text-2xl font-bold truncate">
              {profileUser?.displayName || "Unnamed User"}
            </h1>
            <p className="text-xs sm:text-sm text-gray-300 flex items-center gap-1.5 truncate">
              <Mail className="w-4 h-4 text-gray-400 shrink-0" />
              <span className="truncate">{targetEmail || "N/A"}</span>
            </p>
          </div>
        </div>

        <div className="text-xs text-gray-300 flex items-center gap-2 shrink-0">
          <Calendar className="w-4 h-4 text-[#D4ED31]" />
          <span>Joined: {formatDate(profileUser?.createdAt)}</span>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {isRiderProfile ? (
          <>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 sm:p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-semibold text-gray-400">
                  Total Deliveries
                </p>
                <p className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                  {loadingDeliveries ? "..." : deliveries.length}
                </p>
              </div>
              <Bike className="w-7 h-7 text-gray-700" />
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 sm:p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-semibold text-gray-400">
                  Completed
                </p>
                <p className="text-xl sm:text-2xl font-black text-emerald-700 mt-1">
                  {loadingDeliveries ? "..." : stats.completedCount}
                </p>
              </div>
              <CheckCircle2 className="w-7 h-7 text-emerald-500" />
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 sm:p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-semibold text-gray-400">
                  Est. Earnings
                </p>
                <p className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                  {stats.riderEarnings.toFixed(0)} TK
                </p>
              </div>
              <Wallet className="w-7 h-7 text-[#0B1E1B]" />
            </div>
          </>
        ) : (
          <>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 sm:p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-semibold text-gray-400">
                  Total Parcels
                </p>
                <p className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                  {loadingParcels ? "..." : parcels.length}
                </p>
              </div>
              <Package className="w-7 h-7 text-gray-700" />
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 sm:p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-semibold text-gray-400">
                  Transactions
                </p>
                <p className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
                  {canViewPayments
                    ? loadingPayments
                      ? "..."
                      : payments.length
                    : "Private"}
                </p>
              </div>
              <CreditCard className="w-7 h-7 text-gray-700" />
            </div>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-4 sm:p-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-semibold text-gray-400">
                  Total Paid
                </p>
                <p className="text-xl sm:text-2xl font-black text-emerald-700 mt-1">
                  {canViewPayments ? `${stats.totalSpent.toFixed(0)} TK` : "Private"}
                </p>
              </div>
              <Wallet className="w-7 h-7 text-[#0B1E1B]" />
            </div>
          </>
        )}
      </div>

      {/* Tabs + Paginated Lists */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 px-4 sm:px-5 py-3.5 border-b border-gray-100 bg-gray-50/60">
          {isRiderProfile && (
            <button
              type="button"
              onClick={() => setActiveTab("deliveries")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "deliveries"
                  ? "bg-[#0B1E1B] text-[#D4ED31]"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
              }`}
            >
              <Bike className="w-4 h-4" />
              <span>Delivery History ({deliveries.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab("parcels")}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "parcels"
                ? "bg-[#0B1E1B] text-[#D4ED31]"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Parcel History ({parcels.length})</span>
          </button>

          {canViewPayments && (
            <button
              type="button"
              onClick={() => setActiveTab("payments")}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeTab === "payments"
                  ? "bg-[#0B1E1B] text-[#D4ED31]"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
              }`}
            >
              <CreditCard className="w-4 h-4" />
              <span>Payment History ({payments.length})</span>
            </button>
          )}
        </div>

        {activeTab === "deliveries" && isRiderProfile && (
          <>
            {loadingDeliveries ? (
              <div className="p-10 flex justify-center">
                <span className="loading loading-spinner loading-md text-primary"></span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-gray-50/80 text-gray-500 text-xs font-bold uppercase">
                      <th className="py-3.5 px-5">Parcel</th>
                      <th className="py-3.5 px-5">Route</th>
                      <th className="py-3.5 px-5">Cost</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedDeliveries.map((d) => {
                      const rawStatus = d?.deliveryStatus || "rider_assigned";
                      const badge =
                        statusBadgeMap[rawStatus] ||
                        "bg-gray-100 text-gray-700 border-gray-200";
                      return (
                        <tr key={d._id} className="hover:bg-gray-50/60">
                          <td className="py-3.5 px-5 font-bold text-gray-800">
                            {d.parcelName || "Untitled Parcel"}
                          </td>
                          <td className="py-3.5 px-5 text-xs text-gray-600 capitalize">
                            {d.senderDistrict || d.pickupDistrict || "N/A"} →{" "}
                            {d.receiverDistrict ||
                              d.reciecerDistrict ||
                              d.district ||
                              "N/A"}
                          </td>
                          <td className="py-3.5 px-5 font-bold text-gray-900">
                            {d.cost || 0} TK
                          </td>
                          <td className="py-3.5 px-5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${badge}`}
                            >
                              {rawStatus.replace(/[-_]/g, " ")}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-xs text-gray-500 whitespace-nowrap">
                            {formatDate(d.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                    {deliveries.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-gray-400"
                        >
                          No delivery history found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination
              currentPage={deliveryPage}
              totalPages={deliveryTotalPages}
              onPageChange={setDeliveryPage}
            />
          </>
        )}

        {activeTab === "parcels" && (
          <>
            {loadingParcels ? (
              <div className="p-10 flex justify-center">
                <span className="loading loading-spinner loading-md text-primary"></span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-gray-50/80 text-gray-500 text-xs font-bold uppercase">
                      <th className="py-3.5 px-5">Parcel</th>
                      <th className="py-3.5 px-5">Tracking ID</th>
                      <th className="py-3.5 px-5">Cost</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedParcels.map((p) => {
                      const rawStatus = p?.deliveryStatus || "pending-pickup";
                      const badge =
                        statusBadgeMap[rawStatus] ||
                        "bg-gray-100 text-gray-700 border-gray-200";
                      return (
                        <tr key={p._id} className="hover:bg-gray-50/60">
                          <td className="py-3.5 px-5 font-bold text-gray-800">
                            {p.parcelName || "Untitled Parcel"}
                          </td>
                          <td className="py-3.5 px-5 font-mono text-xs">
                            {p.trackingId ? (
                              <Link
                                to={`/parcelTrack/${p.trackingId}`}
                                className="px-2.5 py-1 rounded-full bg-gray-100 text-emerald-700 hover:bg-gray-200"
                              >
                                {p.trackingId}
                              </Link>
                            ) : (
                              <span className="text-gray-400">N/A</span>
                            )}
                          </td>
                          <td className="py-3.5 px-5 font-bold text-gray-900">
                            {p.cost || 0} TK
                          </td>
                          <td className="py-3.5 px-5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${badge}`}
                            >
                              {rawStatus.replace(/[-_]/g, " ")}
                            </span>
                          </td>
                          <td className="py-3.5 px-5 text-xs text-gray-500 whitespace-nowrap">
                            {formatDate(p.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                    {parcels.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-gray-400"
                        >
                          No parcel history found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination
              currentPage={parcelPage}
              totalPages={parcelTotalPages}
              onPageChange={setParcelPage}
            />
          </>
        )}

        {activeTab === "payments" && canViewPayments && (
          <>
            {loadingPayments ? (
              <div className="p-10 flex justify-center">
                <span className="loading loading-spinner loading-md text-primary"></span>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-gray-50/80 text-gray-500 text-xs font-bold uppercase">
                      <th className="py-3.5 px-5">Parcel</th>
                      <th className="py-3.5 px-5">Transaction ID</th>
                      <th className="py-3.5 px-5">Amount</th>
                      <th className="py-3.5 px-5">Status</th>
                      <th className="py-3.5 px-5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {paginatedPayments.map((pay) => (
                      <tr key={pay._id} className="hover:bg-gray-50/60">
                        <td className="py-3.5 px-5 font-bold text-gray-800">
                          {pay.parcelName || "N/A"}
                        </td>
                        <td className="py-3.5 px-5 font-mono text-xs text-gray-600">
                          {pay.transectionId || "N/A"}
                        </td>
                        <td className="py-3.5 px-5 font-bold text-gray-900">
                          ৳ {pay.amount || 0}
                        </td>
                        <td className="py-3.5 px-5">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 capitalize">
                            {pay.paymentStatus || "paid"}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-xs text-gray-500 whitespace-nowrap">
                          {formatDate(pay.paidAt || pay.payedAt)}
                        </td>
                      </tr>
                    ))}
                    {payments.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-gray-400"
                        >
                          No payment history found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination
              currentPage={paymentPage}
              totalPages={paymentTotalPages}
              onPageChange={setPaymentPage}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
