import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import useAxiosSecure from "../../../Hooks/userAxiosSecure";
import {
  FaBan,
  FaCheck,
  FaClock,
  FaEnvelope,
  FaEye,
  FaFileAlt,
  FaIdCard,
  FaMapMarkerAlt,
  FaMotorcycle,
  FaPhone,
  FaTimes,
  FaUnlock,
  FaUser,
} from "react-icons/fa";
import Swal from "sweetalert2";

const ApproveRiders = () => {
  const axiosSecure = useAxiosSecure();
  const queryClient = useQueryClient();
  const [viewedRider, setViewedRider] = useState(null);

  const {
    data: riders = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["riders"],
    queryFn: async () => {
      const res = await axiosSecure.get("/riders");
      return res.data;
    },
  });

  useEffect(() => {
    if (!viewedRider) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setViewedRider(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [viewedRider]);

  const updateRiderStatus = (rider, status) => {
    const updateInfo = { status, email: rider.email };
    axiosSecure
      .patch(`/riders/${rider._id}`, updateInfo)
      .then((res) => {
        if (res.data?.modifiedCount || res.data?.success) {
          refetch();
          queryClient.invalidateQueries({ queryKey: ["riders"] });
          Swal.fire({
            icon: "success",
            title: `Rider status updated to ${status}.`,
            showConfirmButton: false,
            timer: 1500,
          });
        }
      })
      .catch((err) => {
        console.error(err);
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Something went wrong!",
        });
      });
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatTime = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "N/A";
    return `${formatDate(date)} • ${formatTime(date)}`;
  };

  const getStatusClass = (status) => {
    const classes = {
      approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      rejected: "bg-red-50 text-red-700 border-red-200",
      blocked: "bg-rose-50 text-rose-700 border-rose-200",
    };
    return classes[status] || "bg-gray-50 text-gray-600 border-gray-200";
  };

  const getWorkStatusClass = (workStatus) => {
    const normalized = (workStatus || "").toLowerCase();
    const classes = {
      available: "bg-indigo-50 text-indigo-700 border-indigo-200",
      "on-delivery": "bg-sky-50 text-sky-700 border-sky-200",
      in_delivery: "bg-sky-50 text-sky-700 border-sky-200",
      assigned: "bg-violet-50 text-violet-700 border-violet-200",
      busy: "bg-amber-50 text-amber-700 border-amber-200",
      offline: "bg-slate-100 text-slate-600 border-slate-200",
    };
    return (
      classes[normalized] || "bg-purple-50 text-purple-700 border-purple-200"
    );
  };

  const handleApprove = async (rider) => {
    const isReAccept = rider.status === "rejected";
    const result = await Swal.fire({
      title: isReAccept ? "Accept Rider?" : "Approve Rider?",
      text: isReAccept
        ? `Mark ${rider.name || "this rider"} as approved?`
        : "Do you want to approve this rider?",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#03373D",
      cancelButtonColor: "#64748B",
      confirmButtonText: isReAccept ? "Yes, accept" : "Yes, approve",
    });

    if (result.isConfirmed) {
      updateRiderStatus(rider, "approved");
    }
  };

  const handleReject = async (rider) => {
    const result = await Swal.fire({
      title: "Reject Rider?",
      text: "This rider application will be marked as rejected.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#DC2626",
      cancelButtonColor: "#03373D",
      confirmButtonText: "Yes, reject",
    });

    if (result.isConfirmed) {
      updateRiderStatus(rider, "rejected");
    }
  };

  const handleBlock = async (rider) => {
    const result = await Swal.fire({
      title: "Block Rider?",
      text: `${rider.name || "This rider"} will be blocked and won't receive new assignments.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#BE123C",
      cancelButtonColor: "#03373D",
      confirmButtonText: "Yes, block",
    });

    if (result.isConfirmed) {
      updateRiderStatus(rider, "blocked");
    }
  };

  const handleUnblock = async (rider) => {
    const result = await Swal.fire({
      title: "Unblock Rider?",
      text: `${rider.name || "This rider"} will be unblocked and set back to approved.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#03373D",
      cancelButtonColor: "#64748B",
      confirmButtonText: "Yes, unblock",
    });

    if (result.isConfirmed) {
      updateRiderStatus(rider, "approved");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="loading loading-spinner loading-lg text-tertiary2"></span>
          <p className="text-gray-500 font-medium text-sm">
            Loading riders...
          </p>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="text-center">
          <p className="text-red-500 font-semibold">Failed to load riders.</p>
          <p className="text-sm text-gray-500 mt-1">
            {error?.message || "Something went wrong."}
          </p>
        </div>
      </div>
    );
  }

  const renderActionBar = (rider) => {
    return (
      <div className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <button
          type="button"
          onClick={() => setViewedRider(rider)}
          className="btn btn-xs h-7 px-2.5 rounded-lg bg-[#03373D] hover:bg-[#02282d] border-none text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
        >
          <FaEye className="w-3 h-3" />
          View
        </button>

        {rider.status === "pending" && (
          <>
            <button
              type="button"
              onClick={() => handleApprove(rider)}
              className="btn btn-xs h-7 px-2.5 rounded-lg bg-[#03373D] hover:bg-[#02282d] border-none text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <FaCheck className="w-3 h-3" />
              Approve
            </button>
            <button
              type="button"
              onClick={() => handleReject(rider)}
              className="btn btn-xs h-7 px-2.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <FaTimes className="w-3 h-3" />
              Reject
            </button>
          </>
        )}

        {rider.status === "approved" && (
          <>
            <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
              <FaCheck className="w-3 h-3" />
              Approved
            </span>
            <button
              type="button"
              onClick={() => handleBlock(rider)}
              className="btn btn-xs h-7 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <FaBan className="w-3 h-3" />
              Block
            </button>
          </>
        )}

        {rider.status === "blocked" && (
          <>
            <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              <FaBan className="w-3 h-3" />
              Blocked
            </span>
            <button
              type="button"
              onClick={() => handleUnblock(rider)}
              className="btn btn-xs h-7 px-2.5 rounded-lg bg-[#03373D] hover:bg-[#02282d] border-none text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <FaUnlock className="w-3 h-3" />
              Unblock
            </button>
          </>
        )}

        {rider.status === "rejected" && (
          <button
            type="button"
            onClick={() => handleApprove(rider)}
            className="btn btn-xs h-7 px-2.5 rounded-lg bg-[#03373D] hover:bg-[#02282d] border-none text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <FaCheck className="w-3 h-3" />
            Accept
          </button>
        )}
      </div>
    );
  };

  const detailRows = viewedRider
    ? [
        { label: "Full Name", value: viewedRider.name || "N/A", Icon: FaUser },
        { label: "Email", value: viewedRider.email || "N/A", Icon: FaEnvelope },
        { label: "Phone", value: viewedRider.phone || "N/A", Icon: FaPhone },
        {
          label: "Work Status",
          value: (viewedRider.workStatus || "N/A").replace(/_/g, " "),
          Icon: FaMotorcycle,
          capitalize: true,
        },
        {
          label: "Region",
          value: viewedRider.region || "N/A",
          Icon: FaMapMarkerAlt,
        },
        {
          label: "District",
          value: viewedRider.district || "N/A",
          Icon: FaMapMarkerAlt,
        },
        {
          label: "NID Number",
          value: viewedRider.nid || "N/A",
          Icon: FaIdCard,
        },
        {
          label: "Driving License",
          value: viewedRider.drivingLicense || "N/A",
          Icon: FaIdCard,
        },
        {
          label: "Bike Info",
          value: viewedRider.bikeInfo || "N/A",
          Icon: FaMotorcycle,
        },
        {
          label: "Bike Registration",
          value: viewedRider.bikeRegistration || "N/A",
          Icon: FaMotorcycle,
        },
        {
          label: "Applied At",
          value: formatDateTime(viewedRider.appliedAt || viewedRider.createdAt),
          Icon: FaClock,
        },
      ]
    : [];

  return (
    <div className="p-3 sm:p-6 w-full max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-heading text-gray-900">
            Approve Riders
          </h2>
          <p className="text-xs md:text-sm text-gray-500 mt-0.5">
            Manage rider requests and applications seamlessly.
          </p>
        </div>
        <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-4 py-2 rounded-xl text-xs md:text-sm font-bold">
          Total Riders: {riders.length}
        </span>
      </div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {riders.map((rider, index) => (
          <div
            key={rider._id}
            className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3"
          >
            <div className="flex justify-between items-start gap-2">
              <div>
                <span className="text-xs text-gray-400 font-medium">
                  #{index + 1}
                </span>
                <h3 className="font-bold text-gray-900 text-base">
                  {rider.name || "N/A"}
                </h3>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase border ${getStatusClass(
                  rider.status
                )}`}
              >
                {rider.status}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 text-xs text-gray-600 bg-gray-50/80 p-3 rounded-xl">
              <div>
                <span className="text-gray-400 block font-medium">Email</span>
                <span className="font-semibold text-gray-800 break-all">
                  {rider.email}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block font-medium">Phone</span>
                <span className="font-bold text-gray-900">
                  {rider.phone || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-gray-400 block font-medium">
                  Work Status
                </span>
                <span
                  className={`mt-0.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${getWorkStatusClass(
                    rider.workStatus
                  )}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                  {(rider.workStatus || "N/A").replace(/_/g, " ")}
                </span>
              </div>
              <div className="mt-1 pt-1 border-t border-gray-200/60">
                <span className="text-gray-400 block font-medium">
                  Applied Date
                </span>
                <p className="font-semibold text-gray-700">
                  {formatDate(rider.createdAt)}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 overflow-x-auto">
              {renderActionBar(rider)}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-xs w-full overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-500 text-xs font-bold uppercase tracking-wider">
                <th className="py-3 px-4 w-12">#</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Phone</th>
                <th className="py-3 px-4">Application Status</th>
                <th className="py-3 px-4">Work Status</th>
                <th className="py-3 px-4">Applied Date</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 text-sm">
              {riders.map((rider, index) => (
                <tr
                  key={rider._id}
                  className="hover:bg-gray-50/60 transition-colors"
                >
                  <td className="py-3.5 px-4 text-gray-400 font-semibold">
                    {index + 1}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-gray-800">
                    {rider.name || "N/A"}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-gray-600">
                    {rider.email}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-gray-600">
                    {rider.phone || "N/A"}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border ${getStatusClass(
                        rider.status
                      )}`}
                    >
                      {rider.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${getWorkStatusClass(
                        rider.workStatus
                      )}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                      {(rider.workStatus || "N/A").replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                    {rider.createdAt ? (
                      <div className="flex flex-col">
                        <span className="font-semibold text-gray-700">
                          {formatDate(rider.createdAt)}
                        </span>
                        <span className="text-[11px] text-gray-400 font-medium">
                          {formatTime(rider.createdAt)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-gray-400">N/A</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    {renderActionBar(rider)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Empty State */}
      {riders.length === 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400 mt-4 shadow-xs">
          <p className="text-base font-semibold text-gray-600">
            No riders found.
          </p>
          <p className="text-xs text-gray-400 mt-1">
            There are no riders available yet.
          </p>
        </div>
      )}

      {/* Clean React View Modal */}
      {viewedRider && (
        <div
          onClick={() => setViewedRider(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-3xl border border-gray-100 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="bg-[#03373D] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-primary text-secondary font-heading font-extrabold flex items-center justify-center shrink-0">
                  <FaUser className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-heading font-bold text-base sm:text-lg truncate">
                    {viewedRider.name || "Rider Details"}
                  </h3>
                  <p className="text-xs text-white/75 truncate">
                    {viewedRider.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase border ${getStatusClass(
                    viewedRider.status
                  )}`}
                >
                  {viewedRider.status}
                </span>
                <button
                  type="button"
                  onClick={() => setViewedRider(null)}
                  aria-label="Close modal"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
                >
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 overflow-y-auto space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detailRows.map(({ label, value, Icon, capitalize }) => (
                  <div
                    key={label}
                    className="flex items-start gap-3 p-3 rounded-2xl bg-custom-gray/80 border border-gray-200/70"
                  >
                    <div className="w-8 h-8 rounded-xl bg-white border border-gray-200/80 text-tertiary2 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                        {label}
                      </p>
                      <p
                        className={`text-sm font-bold text-secondary break-words ${
                          capitalize ? "capitalize" : ""
                        }`}
                      >
                        {value}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* About Section */}
              <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-custom-gray/80 border border-gray-200/70">
                <div className="w-8 h-8 rounded-xl bg-white border border-gray-200/80 text-tertiary2 flex items-center justify-center shrink-0 mt-0.5">
                  <FaFileAlt className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
                    About
                  </p>
                  <p className="text-sm font-medium text-gray-800 break-words mt-0.5">
                    {viewedRider.about || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-gray-50/80 border-t border-gray-100 flex justify-end">
              <button
                type="button"
                onClick={() => setViewedRider(null)}
                className="btn btn-sm h-9 px-5 rounded-xl bg-[#03373D] hover:bg-[#02282d] border-none text-white font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export class ApproveRidersContainer {}

export default ApproveRiders;