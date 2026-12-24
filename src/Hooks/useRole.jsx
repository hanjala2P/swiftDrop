import { useQuery } from '@tanstack/react-query';
import useAuth from './useAuth';
import useAxiosSecure from './userAxiosSecure';

const normalizeRole = (value) => {
    if (typeof value === 'string' && value.trim()) {
        return value.trim().toLowerCase();
    }
    if (value && typeof value === 'object' && typeof value.role === 'string') {
        return value.role.trim().toLowerCase();
    }
    return 'user';
};

const useRole = () => {
    const { user, loading } = useAuth();
    const axiosSecure = useAxiosSecure();

    const { isLoading: isRoleFetching, data } = useQuery({
        queryKey: ['user-role-normalized', user?.email],
        enabled: !loading && !!user?.email,
        queryFn: async () => {
            const res = await axiosSecure.get(
                `/users/${encodeURIComponent(user.email)}/role`
            );
            return normalizeRole(res.data?.role ?? res.data);
        },
    });

    const role = normalizeRole(data);
    const roleLoading = loading || isRoleFetching;

    return {
        role,
        roleLoading,
        isLoading: roleLoading,
    };
};

export default useRole;
