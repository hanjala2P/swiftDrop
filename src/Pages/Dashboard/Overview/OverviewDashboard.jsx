import React from "react";
import { useQuery } from "@tanstack/react-query";
import useAuth from "../../../Hooks/useAuth";
import useAxiosSecure from "../../../Hooks/userAxiosSecure";
import UserOverview from "./UserOverview";
import RiderOverview from "./RiderOverview";
import AdminOverview from "./AdminOverview";

const OverviewDashboard = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const { data: roleData, isLoading } = useQuery({
    queryKey: ["user-role", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(
        `/users/${encodeURIComponent(user.email)}/role`
      );
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  const rawRole = roleData?.role ?? roleData;
  const role =
    typeof rawRole === "string"
      ? rawRole.toLowerCase()
      : typeof rawRole?.role === "string"
      ? rawRole.role.toLowerCase()
      : "user";

  if (role === "admin") {
    return <AdminOverview user={user} />;
  }

  if (role === "rider") {
    return <RiderOverview user={user} />;
  }

  return <UserOverview user={user} />;
};

export default OverviewDashboard;
