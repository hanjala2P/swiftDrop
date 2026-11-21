import axios from "axios";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import useAuth from "./useAuth";

const axiosSecure = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
    withCredentials: true,
});

const useAxiosSecure = () => {
    const { user, logOut } = useAuth();
    const navigate = useNavigate();
    const isRedirectingRef = useRef(false);

    useEffect(() => {
        const reqInterceptor = axiosSecure.interceptors.request.use(
            async (config) => {
                if (user) {
                    try {
                        const token = await user.getIdToken();
                        config.headers.Authorization = `Bearer ${token}`;
                    } catch (error) {
                        console.error("Error getting Firebase token:", error);
                    }
                }
                return config;
            },
            (error) => Promise.reject(error)
        );

        const resInterceptor = axiosSecure.interceptors.response.use(
            (response) => response,
            async (error) => {
                const statusCode = error.response?.status;

                if ((statusCode === 401 || statusCode === 403) && !isRedirectingRef.current) {
                    isRedirectingRef.current = true;
                    try {
                        await logOut();
                        navigate("/login", { replace: true });
                    } catch (err) {
                        console.error("Logout error during interceptor:", err);
                    } finally {
                        setTimeout(() => {
                            isRedirectingRef.current = false;
                        }, 1000);
                    }
                }

                return Promise.reject(error);
            }
        );

        return () => {
            axiosSecure.interceptors.request.eject(reqInterceptor);
            axiosSecure.interceptors.response.eject(resInterceptor);
        };
    }, [user, logOut, navigate]);

    return axiosSecure;
};

export default useAxiosSecure;