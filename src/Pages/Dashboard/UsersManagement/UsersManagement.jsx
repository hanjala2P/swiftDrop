import { useState } from 'react';
import { useQuery,keepPreviousData } from '@tanstack/react-query';
import { FaUser, FaUserShield, FaUserTimes } from 'react-icons/fa';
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
    const [search,setSearch]=useState('')
    const { data: users = [], isLoading, isError, error, refetch } = useQuery({
        queryKey: ['users',search],
        queryFn: async () => {
            const res = await axiosSecure.get('/users',{
                params:{search}
            });
            return res.data;
        },
        placeholderData: keepPreviousData,
    });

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
        updateRole(
            user,
            'admin',
            'Do you want to make {name} an admin?',
            '{name} is now an admin.'
        );

    const handleRemoveAdmin = (user) =>
        updateRole(
            user,
            'user',
            'Do you want to remove admin access from {name}?',
            'Admin access removed from {name}.'
        );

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
        <div className="mx-auto overflow-hidden">
            <style>{`
                @keyframes slideInFromLeft {
                    0% { opacity: 0; transform: translateX(-50px); }
                    100% { opacity: 1; transform: translateX(0); }
                }
                .animate-slide-in { animation: slideInFromLeft 0.5s ease-out forwards; }
            `}</style>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold font-heading text-gray-900">
                        Users Management
                    </h2>
                    <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                        View and manage registered accounts seamlessly.
                    </p>
                </div>
<div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6 lg:gap-10 w-full sm:w-auto">
  <label className="input shadow-xs rounded-xl w-full sm:w-64 md:w-72">
    <svg className="h-[1em] opacity-50 shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <g
        strokeLinejoin="round"
        strokeLinecap="round"
        strokeWidth="2.5"
        fill="none"
        stroke="currentColor"
      >
        <circle cx="11" cy="11" r="8"></circle>
        <path d="m21 21-4.3-4.3"></path>
      </g>
    </svg>
    <input type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
     className="grow min-w-0" placeholder="Search" />
    <kbd className="kbd kbd-sm hidden sm:inline-flex">⌘</kbd>
    <kbd className="kbd kbd-sm hidden sm:inline-flex">K</kbd>
  </label>
  <p>search text: {search}</p>

  <span className="border border-primary whitespace-nowrap self-start sm:self-auto px-4 py-2 rounded-xl text-xs md:text-sm font-bold shadow-xs">
    Total Users: {users.length}
  </span>
</div>
               
            </div>

            {/* Mobile Cards */}
            <div className="grid grid-cols-1 gap-4 md:hidden">
                {users.map((user, index) => (
                    <div
                        key={user._id || user.email || index}
                        className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3 animate-slide-in opacity-0"
                        style={{ animationDelay: `${index * 0.1}s` }}
                    >
                        <div className="flex justify-between items-start gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <UserAvatar photoURL={user.photoURL} displayName={user.displayName} />
                                <div className="min-w-0">
                                    <span className="text-xs text-gray-400 font-medium">#{index + 1}</span>
                                    <h3 className="font-bold text-gray-900 text-base truncate">
                                        {user.displayName || 'Unnamed User'}
                                    </h3>
                                </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 capitalize shrink-0">
                                {user.role || 'user'}
                            </span>
                        </div>

                        <div className="space-y-2 text-xs text-gray-600 bg-gray-50/80 p-3 rounded-xl">
                            <div>
                                <span className="text-gray-400 block font-medium">Email</span>
                                <span className="font-semibold text-gray-800 break-all">{user.email}</span>
                            </div>
                            <div className="pt-1 border-t border-gray-200/60">
                                <span className="text-gray-400 block font-medium">Joined Date & Time</span>
                                <p className="font-semibold text-gray-700">{formatDate(user.createdAt)}</p>
                                <p className="text-[10px] text-gray-400">{formatTime(user.createdAt)}</p>
                            </div>
                        </div>

                        <div className="pt-2 border-t border-gray-100 flex justify-end">
                            {renderActionButton(user)}
                        </div>
                    </div>
                ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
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
                                <tr
                                    key={user._id || user.email || index}
                                    className="hover:bg-gray-50/60 transition-colors animate-slide-in opacity-0"
                                    style={{ animationDelay: `${index * 0.08}s` }}
                                >
                                    <td className="py-4 px-5 text-gray-400 font-semibold">{index + 1}</td>
                                    <td className="py-4 px-5">
                                        <div className="flex items-center gap-3">
                                            <UserAvatar photoURL={user.photoURL} displayName={user.displayName} />
                                            <span className="font-bold text-gray-800">
                                                {user.displayName || 'Unnamed User'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-5 font-medium text-gray-600">{user.email}</td>
                                    <td className="py-4 px-5">
                                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 capitalize">
                                            {user.role || 'user'}
                                        </span>
                                    </td>
                                    <td className="py-4 px-5 text-xs whitespace-nowrap">
                                        {user.createdAt ? (
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-gray-700">
                                                    {formatDate(user.createdAt)}
                                                </span>
                                                <span className="text-[11px] text-gray-400 font-medium">
                                                    {formatTime(user.createdAt)}
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">N/A</span>
                                        )}
                                    </td>
                                    <td className="py-4 px-5 text-center">{renderActionButton(user)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {users.length === 0 && (
                <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400 mt-4 shadow-xs">
                    <p className="text-base font-semibold text-gray-600">No users found.</p>
                    <p className="text-xs text-gray-400 mt-1">There are no registered users in the database yet.</p>
                </div>
            )}
        </div>
    );
};

export default UsersManagement;