import { createBrowserRouter } from "react-router";
import Home from "../Home/Home";
import Layout from "../Layout/Layout";
import BeARider from "../Pages/Shared/Navbar/Navdata/BeARider";
import PricingCalculator from "../Pages/Shared/Navbar/Navdata/PricingCalculator";
import AboutUs from "../Pages/Shared/Navbar/Navdata/AboutUs";
import Coverage from "../Pages/Shared/Navbar/Navdata/Coverage";
import Login from "../Pages/Auth/Login/Login";
import Register from "../Pages/Auth/Regsiter/Register";
import Loading from "../Components/Loading/Loading";
import PrivateRoute from "./PrivateRoute";

import SendAParcel from "../Pages/Shared/Send a percel/SendAParcel";
import DashboardLayout from "../Layout/DashboardLayout";
import MyParcels from "../Pages/Dashboard/My-parcels/MyParcels";
import Payment from "../Pages/Dashboard/My-parcels/Paymnet/Payment";
import PaymentSuccess from "../Pages/Dashboard/My-parcels/Paymnet/PaymentSuccess";
import PaymentCancel from "../Pages/Dashboard/My-parcels/Paymnet/paymentCancel";
import PaymentHistory from "../Pages/Dashboard/My-parcels/Paymnet/PaymentHistory";
import ApproveRiders from "../Pages/Dashboard/ApproveRiders/ApproveRiders";
import UsersManagement from "../Pages/Dashboard/UsersManagement/UsersManagement";
import AdminRoute from "./AdminRoute";
import AssignRiders from "../Pages/Dashboard/AssignRiders/AssignRiders";
import AssignedDelivery from "../Pages/Dashboard/AssignedDelivery/AssignedDelivery";
import RiderRoute from "./RiderRoutes";
import CompletedDeliveries from "../Pages/Dashboard/CompletedDeliveries/CompletedDeliveries";
import ParcelTracking from "../Pages/ParcelTracking/ParcelTracking";
import OverviewDashboard from "../Pages/Dashboard/Overview/OverviewDashboard";
import UserProfile from "../Pages/UserProfile/UserProfile";
import Settings from "../Pages/Dashboard/Settings/Settings";

const fetchServicesCenter = () =>
    fetch("/src/Pages/Shared/Navbar/Navdata/servicesCenter.json").then((res) => {
        if (!res.ok) {
            throw new Error("Failed to load service centers");
        }
        return res.json();
    });

const router = createBrowserRouter([
    {
        path: "/",
        element: <Layout />,
        children: [
            {
                index: true,
                element: <Home />,
            },
            {
                path: "/be-a-rider",
                element: (
                    <PrivateRoute>
                        <BeARider />
                    </PrivateRoute>
                ),
                loader: fetchServicesCenter,
            },
            {
                path: "/pricing",
                element: <PricingCalculator />,
            },
            {
                path: "/services",
                element: (
                    <div className="mt-12 space-y-4">
                        <h2 className="text-2xl font-bold text-gray-700 text-center">
                            This site is now under development
                        </h2>
                        <Loading
                            variant="compact"
                            label="Preparing services page..."
                        />
                    </div>
                ),
            },
            {
                path: "/about",
                element: <AboutUs />,
            },
            {
                path: "/coverage",
                element: <Coverage />,
                loader: fetchServicesCenter,
            },
            {
                path: "/login",
                element: <Login />,
            },
            {
                path: "/register",
                element: <Register />,
            },
            {
                path: "/profile",
                element: (
                    <PrivateRoute>
                        <UserProfile />
                    </PrivateRoute>
                ),
            },
            {
                path: "/test",
                element: <Loading variant="full" label="Testing SwiftDrop loader..." />,
            },
            {
                path: "/parcelTrack/:trackingId",
                element: <ParcelTracking />,
            },
            {
                path: "/sendParcel",
                element: (
                    <PrivateRoute>
                        <SendAParcel />
                    </PrivateRoute>
                ),
                loader: fetchServicesCenter,
            },
        ],
    },
    {
        path: "/dashboard",
        element: (
            <PrivateRoute>
                <DashboardLayout />
            </PrivateRoute>
        ),
        children: [
            {
                index: true,
                element: <OverviewDashboard />,
            },
            {
                path: "overviewDashboard",
                element: <OverviewDashboard />,
            },
            {
                path: "settings",
                element: <Settings />,
            },
            {
                path: "my-parcels",
                element: <MyParcels />,
            },
            {
                path: "payment-history",
                element: <PaymentHistory />,
            },
            {
                path: "payment/:parcelId",
                element: <Payment />,
            },
            {
                path: "payment-success",
                element: <PaymentSuccess />,
            },
            {
                path: "payment-cancelled",
                element: <PaymentCancel />,
            },
            // admin only routes
            {
                path: "approve-riders",
                element: (
                    <AdminRoute>
                        <ApproveRiders />
                    </AdminRoute>
                ),
            },
            {
                path: "assign-riders",
                element: (
                    <AdminRoute>
                        <AssignRiders />
                    </AdminRoute>
                ),
            },
            {
                path: "usersManagement",
                element: (
                    <AdminRoute>
                        <UsersManagement />
                    </AdminRoute>
                ),
            },
            // rider only routes
            {
                path: "assigned-delivery",
                element: (
                    <RiderRoute>
                        <AssignedDelivery />
                    </RiderRoute>
                ),
            },
            {
                path: "completed-delivery",
                element: (
                    <RiderRoute>
                        <CompletedDeliveries />
                    </RiderRoute>
                ),
            },
        ],
    },
]);

export default router;
