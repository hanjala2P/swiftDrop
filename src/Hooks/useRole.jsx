import { useQuery } from '@tanstack/react-query';
import useAuth from './useAuth';
import useAxiosSecure from './userAxiosSecure';

const useRole = () => {
    const { user, loading } = useAuth();
    const axiosSecure = useAxiosSecure();

    const { isLoading: isRoleFetching, data: role = 'user' } = useQuery({
        queryKey: ['user-role', user?.email],
        enabled: !loading && !!user?.email,
        queryFn: async () => {
            const res = await axiosSecure.get(`/users/${user.email}/role`);
            return res.data?.role || 'user';
        },
    });

    const roleLoading = loading || isRoleFetching;

    return {
        role,
        roleLoading,
        isLoading: roleLoading,
    };
};

export default useRole;