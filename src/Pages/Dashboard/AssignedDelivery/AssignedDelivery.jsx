import React, { useState } from "react";
import useAuth from "../../../Hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../../Hooks/userAxiosSecure";
import Swal from "sweetalert2";

const statusBadgeMap = {
  rider_assigned: {
    label: "Rider Assigned",
    className: "bg-amber-100 text-amber-800",
  },
  rider_arriving: {
    label: "Accepted / Arriving",
    className: "bg-emerald-100 text-emerald-800",
  },
  parcel_picked_up: {
    label: "Picked Up",
    className: "bg-sky-100 text-sky-800",
  },
};

const AssignedDelivery = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const [updatingId, setUpdatingId] = useState(null);

  const {
    data: parcels = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["parcels", user?.email, "active-deliveries"],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/parcels/riders?riderEmail=${encodeURIComponent(user.email)}`
      );
      const list = Array.isArray(res.data) ? res.data : [];
      return list.filter(
        (p) =>
          p.deliveryStatus !== "parcel_delivered" &&
          p.deliveryStatus !== "rider_rejected"
      );
    },
  });

  const handleStatusUpdate = async (parcel, status) => {
    if (!parcel?._id || updatingId) return;

    const statusInfo = {
      deliveryStatus: status,
      riderId: parcel.riderId,
      trackingId: parcel.trackingId,
    };

    const readableStatus = status.split("_").join(" ");

    try {
      setUpdatingId(parcel._id);
      const res = await axiosSecure.patch(
        `/parcels/${parcel._id}/status`,
        statusInfo
      );

      if (res.data?.modifiedCount > 0) {
        await refetch();
        Swal.fire({
          icon: "success",
          title: `Parcel status is updated with ${readableStatus}`,
          showConfirmButton: false,
          timer: 1500,
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Status Update Failed",
        text: err?.response?.data?.error || "Could not update parcel status.",
      });
    } finally {
      setUpdatingId(null);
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
        Failed to load assigned deliveries: {error?.message || "Unknown error"}
      </div>
    );
  }

  return (
    <div className="mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-heading text-gray-900">
            Assigned Deliveries
          </h2>
          <p className="text-xs md:text-sm text-gray-500">
            Accept pickups, update delivery progress, and complete shipments.
          </p>
        </div>
        <span className="bg-white border border-gray-100 px-4 py-2 rounded-xl text-xs md:text-sm font-bold text-gray-800 shadow-xs">
          Active Deliveries: {parcels.length}
        </span>
      </div>

      {/* Responsive Table / Mobile Cards */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-3 md:p-0 md:overflow-hidden">
        <table className="w-full text-left border-collapse block md:table">
          <thead className="hidden md:table-header-group">
            <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-500 text-xs font-bold uppercase tracking-wider">
              <th className="py-4 px-5">No</th>
              <th className="py-4 px-5">Parcel Name</th>
              <th className="py-4 px-5">Route & Cost</th>
              <th className="py-4 px-5">Status</th>
              <th className="py-4 px-5">Confirmation</th>
              <th className="py-4 px-5 text-center">Delivery Actions</th>
            </tr>
          </thead>

          <tbody className="block md:table-row-group divide-y divide-gray-100 text-sm space-y-3 md:space-y-0">
            {parcels.map((parcel, index) => {
              const status = parcel.deliveryStatus || "rider_assigned";
              const badge = statusBadgeMap[status] || {
                label: status.split("_").join(" "),
                className: "bg-gray-100 text-gray-700",
              };
              const isBusy = updatingId === parcel._id;
              const isAssigned = status === "rider_assigned";
              const isPickedUp = status === "parcel_picked_up";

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
                    <span>{parcel.parcelName || "Untitled Parcel"}</span>
                  </td>

                  <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5">
                    <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                      Route & Cost
                    </span>
                    <div className="text-right md:text-left">
                      <div className="font-bold text-gray-900">
                        {parcel.cost || 0} TK
                      </div>
                      <div className="text-xs text-gray-500 capitalize">
                        {parcel.senderDistrict || parcel.pickupDistrict || "N/A"} →{" "}
                        {parcel.receiverDistrict ||
                          parcel.reciecerDistrict ||
                          parcel.district ||
                          "N/A"}
                      </div>
                    </div>
                  </td>

                  <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5">
                    <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                      Status
                    </span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </td>

                  <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5">
                    <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                      Confirmation
                    </span>
                    {isAssigned ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusUpdate(parcel, "rider_arriving")
                          }
                          className="btn btn-sm bg-primary hover:bg-primary/80 border-none text-secondary font-bold rounded-xl cursor-pointer"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusUpdate(parcel, "rider_rejected")
                          }
                          className="btn btn-sm bg-red-500 hover:bg-red-600 border-none text-white font-bold rounded-xl cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white">
                        Accepted
                      </span>
                    )}
                  </td>

                  <td className="flex md:table-cell items-center justify-between md:justify-center pt-2 md:py-4 px-1 md:px-5 border-t md:border-0 border-gray-100 text-center">
                    <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                      Delivery Actions
                    </span>
                    <div className="flex flex-wrap items-center justify-end md:justify-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy || isAssigned || isPickedUp}
                        onClick={() =>
                          handleStatusUpdate(parcel, "parcel_picked_up")
                        }
                        className="btn btn-sm bg-tertiary hover:bg-tertiary/90 border-none text-white font-bold rounded-xl disabled:opacity-50 cursor-pointer"
                      >
                        Mark as picked up
                      </button>
                      <button
                        type="button"
                        disabled={isBusy || !isPickedUp}
                        onClick={() =>
                          handleStatusUpdate(parcel, "parcel_delivered")
                        }
                        className="btn btn-sm bg-primary hover:bg-primary/80 border-none text-secondary font-bold rounded-xl disabled:opacity-50 cursor-pointer"
                      >
                        Mark as delivered
                      </button>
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
              No assigned deliveries found.
            </p>
            <p className="text-xs text-gray-400 mt-1">
              New rider assignments will appear here automatically.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignedDelivery;