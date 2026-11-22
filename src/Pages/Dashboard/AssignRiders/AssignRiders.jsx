import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import useAxiosSecure from "../../../Hooks/userAxiosSecure";
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import Swal from "sweetalert2";

const AssignRiders = () => {
  const axiosSecure = useAxiosSecure();
  const riderModalRef = useRef(null);
  const [selectedParcel, setSelectedParcel] = useState(null);

  const {
    data: parcels = [],
    isLoading,
    refetch: refetchParcels,
  } = useQuery({
    queryKey: ["parcels", "pending-pickup"],
    queryFn: async () => {
      const res = await axiosSecure.get(
        "/parcels?deliveryStatus=pending-pickup"
      );
      return res.data;
    },
  });

  const district =
    selectedParcel?.senderDistrict || selectedParcel?.pickupDistrict || "";

  const { data: riders = [] } = useQuery({
    queryKey: ["riders", district, "available"],
    enabled: !!district,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/riders?status=approved&district=${encodeURIComponent(
          district
        )}&workStatus=available`
      );
      return res.data;
    },
  });

  const openAssignRider = (parcel) => {
    setSelectedParcel(parcel);
    riderModalRef.current?.showModal();
  };

  const handleAssignRider = async (rider) => {
    if (!selectedParcel?._id || !rider?._id) return;

    riderModalRef.current?.close();

    const confirmResult = await Swal.fire({
      title: "Assign Rider?",
      html: `Assign <strong>${rider.name || rider.email}</strong> to parcel <strong>${
        selectedParcel.parcelName || "Untitled Parcel"
      }</strong>?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Assign",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#03373D",
      cancelButtonColor: "#6B7280",
      reverseButtons: true,
    });

    if (!confirmResult.isConfirmed) {
      riderModalRef.current?.showModal();
      return;
    }

    const riderAssignInfo = {
      riderId: rider._id,
      riderEmail: rider.email,
      riderName: rider.name,
      riderPhone: rider.phone,
      parcelId: selectedParcel._id,
    };

    try {
      const res = await axiosSecure.patch(
        `/parcels/${selectedParcel._id}`,
        riderAssignInfo
      );

      if (res.data?.modifiedCount || res.data?.success) {
        refetchParcels();
        setSelectedParcel(null);
        await Swal.fire({
          title: "Rider Assigned!",
          text: `${rider.name || "Rider"} has been assigned successfully.`,
          icon: "success",
          confirmButtonText: "OK",
          confirmButtonColor: "#03373D",
          timer: 2000,
        });
      } else {
        await Swal.fire({
          title: "Not Updated",
          text: "No changes were saved. Please try again.",
          icon: "info",
          confirmButtonText: "OK",
          confirmButtonColor: "#03373D",
        });
      }
    } catch (err) {
      console.error(err);
      await Swal.fire({
        title: "Assign Failed",
        text: err?.response?.data?.message || "Could not assign rider.",
        icon: "error",
        confirmButtonText: "OK",
        confirmButtonColor: "#DC2626",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <div className="mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-heading text-gray-900">
            Assign Riders
          </h2>
          <p className="text-xs md:text-sm text-gray-500">
            Assign available riders to pending pickup shipments.
          </p>
        </div>
        <span className="bg-white border border-gray-100 px-4 py-2 rounded-xl text-xs md:text-sm font-bold text-gray-800 shadow-xs">
          Pending Parcels: {parcels.length}
        </span>
      </div>

      {/* Single Table that Breaks Down Vertically on Small Screens */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-3 md:p-0 md:overflow-hidden">
        <table className="w-full text-left border-collapse block md:table">
          <thead className="hidden md:table-header-group">
            <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-500 text-xs font-bold uppercase tracking-wider">
              <th className="py-4 px-5">No</th>
              <th className="py-4 px-5">Name</th>
              <th className="py-4 px-5">Cost</th>
              <th className="py-4 px-5">CreatedAt</th>
              <th className="py-4 px-5">Pickup District</th>
              <th className="py-4 px-5 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="block md:table-row-group divide-y divide-gray-100 text-sm space-y-3 md:space-y-0">
            {parcels.map((parcel, index) => (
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
                    Name
                  </span>
                  <span>{parcel.parcelName || "Untitled Parcel"}</span>
                </td>

                <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5 font-bold text-gray-900">
                  <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                    Cost
                  </span>
                  <span>{parcel.cost || 0} TK</span>
                </td>

                <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5 text-xs">
                  <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                    CreatedAt
                  </span>
                  {parcel.createdAt ? (
                    <div className="flex flex-col text-right md:text-left">
                      <span className="font-semibold text-gray-700">
                        {new Date(parcel.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {new Date(parcel.createdAt).toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: true,
                        })}
                      </span>
                    </div>
                  ) : (
                    <span className="text-gray-400">N/A</span>
                  )}
                </td>

                <td className="flex md:table-cell items-center justify-between py-1 md:py-4 px-1 md:px-5">
                  <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                    Pickup District
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 capitalize">
                    {parcel.pickupDistrict || parcel.senderDistrict || "N/A"}
                  </span>
                </td>

                <td className="flex md:table-cell items-center justify-between md:justify-center pt-2 md:py-4 px-1 md:px-5 border-t md:border-0 border-gray-100 text-center">
                  <span className="md:hidden text-xs uppercase font-semibold text-gray-400">
                    Action
                  </span>
                  <button
                    type="button"
                    onClick={() => openAssignRider(parcel)}
                    className="btn btn-sm bg-primary hover:bg-primary/80 border-none text-secondary font-bold px-4 rounded-xl cursor-pointer"
                  >
                    Find Rider
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {parcels.length === 0 && (
          <div className="p-12 text-center text-gray-400">
            <p className="text-base font-semibold text-gray-600">
              No pending parcels found.
            </p>
            <p className="text-xs text-gray-400 mt-1">
              All pickup requests have been handled.
            </p>
          </div>
        )}
      </div>

      {/* Modal Outside Table */}
      <dialog
        ref={riderModalRef}
        className="modal modal-bottom sm:modal-middle"
      >
        <div className="modal-box rounded-2xl bg-white">
          <h3 className="font-bold text-lg text-secondary">
            Available Riders ({riders.length})
          </h3>
          <p className="py-3 text-sm text-gray-600">
            Parcel:{" "}
            <span className="font-bold text-gray-900">
              {selectedParcel?.parcelName || "N/A"}
            </span>{" "}
            — District:{" "}
            <span className="font-semibold capitalize">
              {selectedParcel?.pickupDistrict ||
                selectedParcel?.senderDistrict ||
                "N/A"}
            </span>
          </p>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {riders.length > 0 ? (
              riders.map((rider, i) => (
                <div
                  key={rider._id}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 border border-gray-200 text-sm"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-bold text-gray-900 text-base">
                      {i + 1}. {rider.name}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-gray-500 truncate">
                      <FiMail className="text-sm shrink-0" /> {rider.email}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-gray-500 truncate">
                      <FiPhone className="text-sm shrink-0" /> {rider.phone}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-gray-500 truncate">
                      <FiMapPin className="text-sm shrink-0" /> {rider.district}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAssignRider(rider)}
                    className="btn btn-sm bg-primary hover:bg-primary/80 border-none text-secondary font-bold rounded-xl shrink-0 cursor-pointer"
                  >
                    Assign
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-400 py-2">
                No available riders found for this district.
              </p>
            )}
          </div>

          <div className="modal-action">
            <form method="dialog">
              <button className="btn border-none bg-tertiary2 text-white btn-sm rounded-xl">
                Close
              </button>
            </form>
          </div>
        </div>
      </dialog>
    </div>
  );
};

export default AssignRiders;