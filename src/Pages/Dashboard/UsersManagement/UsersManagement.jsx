import { useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { FaUser, FaUserShield, FaUserTimes } from 'react-icons/fa';
import { Link } from 'react-router';
import Swal from 'sweetalert2';
import useAxiosSecure from '../../../Hooks/userAxiosSecure';

const UserAvatar = ({ photoURL, displayName }) => {
    const [imgError, setImgError] = useState(false);

    if (!photoURL || imgError) {
        return (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 border border-gray-200">
                <FaUser className="h-4 w-4" />
            </div>
        );
    }

    return (
        <img
            src={photoURL}
            alt={displayName || 'User avatar'}
            className="h-10 w-10 shrink-0 rounded-full object-cover border border-gray-200"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
        />
    );
};

const UsersManagement = () => {
    const axiosSecure = useAxiosSecure();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const limit = 8;

    const { data, isLoading, isError, error, refetch } = useQuery({
        queryKey: ['users', search, page, limit],
        queryFn: async () => {
            const res = await axiosSecure.get('/users', {
                params: { search, page, limit },
            });
            return res.data;
        },
        placeholderData: keepPreviousData,
    });

    const users = Array.isArray(data) ? data : data?.users || [];
    const totalUsers = Array.isArray(data) ? users.length : data?.totalUsers || users.length;
    const totalPages = Array.isArray(data)
        ? 1
        : Math.max(data?.totalPages || Math.ceil(totalUsers / limit) || 1, 1);

    const updateRole = (user, role, confirmText, successText) => {
        const userName = user.displayName || user.email || 'this user';

        Swal.fire({
            title: 'Are you sure?',
            text: confirmText.replace('{name}', userName),
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: role === 'admin' ? '#CAEB66' : '#dc2626',
            cancelButtonColor: '#0B1E1B',
            confirmButtonText: role === 'admin' ? 'Yes, make admin!' : 'Yes, remove admin!',
        }).then((result) => {
            if (!result.isConfirmed) return;

            axiosSecure
                .patch(`/users/${user._id}/role`, { role })
                .then((res) => {
                    if (res.data.modifiedCount || res.data.matchedCount) {
                        refetch();
                        Swal.fire({
                            title: 'Updated!',
                            text: successText.replace('{name}', userName),
                            icon: 'success',
                            confirmButtonColor: '#CAEB66',
                        });
                    }
                })
                .catch((err) => {
                    Swal.fire({
                        title: 'Error!',
                        text: err?.response?.data?.message || 'Something went wrong.',
                        icon: 'error',
                    });
                });
        });
    };

    const handleMakeAdmin = (user) =>
        updateRole(user, 'admin', 'Do you want to make {name} an admin?', '{name} is now an admin.');

    const handleRemoveAdmin = (user) =>
        updateRole(user, 'user', 'Do you want to remove admin access from {name}?', 'Admin access removed from {name}.');

    const formatDate = (dateValue) =>
        dateValue
            ? new Date(dateValue).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
              })
            : 'N/A';

    const formatTime = (dateValue) =>
        dateValue
            ? new Date(dateValue).toLocaleTimeString('en-GB', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true,
              })
            : '';

    const renderActionButton = (user) => {
        const isAdmin = (user.role || 'user').toLowerCase() === 'admin';

        return isAdmin ? (
            <button
                type="button"
                onClick={() => handleRemoveAdmin(user)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-all cursor-pointer"
            >
                <FaUserTimes className="w-3.5 h-3.5" />
                <span>Remove Admin</span>
            </button>
        ) : (
            <button
                type="button"
                onClick={() => handleMakeAdmin(user)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-primary hover:bg-primary/80 text-[var(--color-dark-text)] transition-all cursor-pointer"
            >
                <FaUserShield className="w-3.5 h-3.5" />
                <span>Make Admin</span>
            </button>
        );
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
            <div className="p-6 text-red-600">
                Error: {error?.response?.data?.message || error.message}
            </div>
        );
    }

    return (
        <div className="mx-auto overflow-hidden space-y-5">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold font-heading text-gray-900">
                        Users Management
                    </h2>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                        Click a user name to inspect profile details, parcels, and payment history.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
                    <label className="input shadow-xs rounded-xl w-full sm:w-64 md:w-72">
                        <input
                            type="search"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            className="grow min-w-0"
                            placeholder="Search name or email..."
                        />
                    </label>

                    <span className="border border-primary whitespace-nowrap px-4 py-2 rounded-xl text-xs md:text-sm font-bold shadow-xs">
                        Total Users: {totalUsers}
                    </span>
                </div>
            </div>

            {/* Desktop Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/80 border-b border-gray-100 text-gray-500 text-xs font-bold uppercase tracking-wider">
                                <th className="py-4 px-5">#</th>
                                <th className="py-4 px-5">User</th>
                                <th className="py-4 px-5">Email</th>
                                <th className="py-4 px-5">Role</th>
                                <th className="py-4 px-5">Joined Date & Time</th>
                                <th className="py-4 px-5 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-sm">
                            {users.map((user, index) => (
                                <tr key={user._id || user.email || index} className="hover:bg-gray-50/60 transition-colors">
                                    <td className="py-4 px-5 text-gray-400 font-semibold">
                                        {(page - 1) * limit + index + 1}
                                    </td>
                                    <td className="py-4 px-5">
                                        <Link
                                            to="/profile"
                                            state={{ targetUser: user }}
                                            className="flex items-center gap-3 group"
                                        >
                                            <UserAvatar photoURL={user.photoURL} displayName={user.displayName} />
                                            <span className="font-bold text-gray-800 group-hover:text-[#0B1E1B] group-hover:underline">
                                                {user.displayName || 'Unnamed User'}
                                            </span>
                                        </Link>
                                    </td>
                                    <td className="py-4 px-5 font-medium text-gray-600">{user.email}</td>
                                    <td className="py-4 px-5">
                                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 capitalize">
                                            {user.role || 'user'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-5 text-xs whitespace-nowrap">
                                        <div className="flex flex-col">
                                            <span className="font-semibold text-gray-700">{formatDate(user.createdAt)}</span>
                                            <span className="text-[11px] text-gray-400 font-medium">{formatTime(user.createdAt)}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-5 text-center">{renderActionButton(user)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-2xl border border-gray-100 px-5 py-3.5 text-xs sm:text-sm">
                <p className="text-gray-500">
                    Page <strong className="text-gray-900">{page}</strong> of{' '}
                    <strong className="text-gray-900">{totalPages}</strong>
                </p>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(p - 1, 1))}
                        className="btn btn-sm rounded-xl disabled:opacity-50"
                    >
                        Prev
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                        <button
                            key={pageNum}
                            type="button"
                            onClick={() => setPage(pageNum)}
                            className={`btn btn-sm rounded-xl ${
                                pageNum === page
                                    ? 'bg-[#0B1E1B] text-[#D4ED31] border-none'
                                    : 'bg-gray-100 text-gray-700 border-none'
                            }`}
                        >
                            {pageNum}
                        </button>
                    ))}
                    <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                        className="btn btn-sm rounded-xl disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UsersManagement;
