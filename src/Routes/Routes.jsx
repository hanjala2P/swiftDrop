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


const router = createBrowserRouter([
    {
        path:'/' , element:<Layout></Layout>,
        children:[
            {
                index:true,
                element:<Home></Home>
            },
            {
                path:'/be-a-rider',
                element:<PrivateRoute><BeARider></BeARider></PrivateRoute>,
                loader: () =>fetch('/src/Pages/Shared/Navbar/Navdata/servicesCenter.json').then(res => res.json())
            },
            {
                path:'/pricing',
                element:<PricingCalculator></PricingCalculator>
            },
            {
                path:'/services',
                element:<div className="mt-18">
                    <h2 className="text-2xl font-bold loading-spinner text-gray-700 text-center">this site is now under development</h2>
                    <h2 className="text-2xl font-bold text-white P-5 bg-primary text-center">this site is now under development</h2>
                    <Loading></Loading>
                </div>
            },
            {
                path:'/about',
                element:<AboutUs></AboutUs>
            },
            {
                path:'/coverage',
                element:<Coverage></Coverage>,
                loader: () =>fetch('/src/Pages/Shared/Navbar/Navdata/servicesCenter.json').then(res => res.json())
            },
            {
                path:'/login',
                element:<Login></Login>
            },
            {
                path:'/register',
                element:<Register></Register>
            },
            {
                path:'/test',
                element:<Loading></Loading>
            },
            {
                path:'/parcelTrack/:trackingId',
                element:<ParcelTracking></ParcelTracking>

            },
            {
                path:'/sendParcel',
                element:<PrivateRoute><SendAParcel></SendAParcel></PrivateRoute>,
                loader: () =>fetch('/src/Pages/Shared/Navbar/Navdata/servicesCenter.json').then(res => res.json())
            },
        ]
    },
    {
        path:'/dashboard',
        element:<PrivateRoute><DashboardLayout></DashboardLayout></PrivateRoute>,
        children:[
            {
              path:'my-parcels', 
              element:<MyParcels></MyParcels>
            },
            {
              path:'payment-history', 
              element:<PaymentHistory></PaymentHistory>
            },
            {
                path:'payment/:parcelId',
                element:<Payment></Payment> ,
            },
            {
                path:'payment-success',
                element:<PaymentSuccess></PaymentSuccess>
            },
            {
                path:'payment-cancelled',
                element:<PaymentCancel></PaymentCancel>
            },
            // admin only routes
            {
                path:'approve-riders',
                element:<AdminRoute><ApproveRiders></ApproveRiders></AdminRoute>
            },
            {
                path:'assign-riders',
                element:<AdminRoute><AssignRiders></AssignRiders></AdminRoute>
            },
            {
                path:'usersManagement',
                element:<AdminRoute><UsersManagement></UsersManagement></AdminRoute>
            },

            // rider only routes
            {
                path:'assigned-delivery',
                element:<RiderRoute><AssignedDelivery></AssignedDelivery></RiderRoute>
            },
            {
                path:'completed-delivery',
                element:<RiderRoute><CompletedDeliveries></CompletedDeliveries></RiderRoute>
            },
        ]
    }
]);

export default router;