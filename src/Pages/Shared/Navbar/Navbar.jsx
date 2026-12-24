import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import Logo from '../../../Components/Logo/Logo';
import { FiArrowUpRight, FiChevronDown, FiLogOut, FiUser } from 'react-icons/fi';
import { MdSpaceDashboard } from 'react-icons/md';
import useAuth from '../../../Hooks/useAuth';

const UserAvatar = ({ photoURL, displayName }) => {
    const [imgError, setImgError] = useState(false);
    const initial = (displayName || 'U').trim().charAt(0).toUpperCase();

    if (!photoURL || imgError) {
        return (
            <div className="w-8 h-8 rounded-full bg-[#0B1E1B] text-[#D4ED31] font-bold text-xs flex items-center justify-center shrink-0">
                {initial}
            </div>
        );
    }

    return (
        <img
            src={photoURL}
            alt={displayName || 'User profile'}
            className="w-8 h-8 rounded-full object-cover border border-gray-200 shrink-0"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
        />
    );
};

const Navbar = () => {
    const { user, logOut } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = () => {
        logOut()
            .then(() => {
                navigate('/login');
            })
            .catch((error) => {
                console.log(error);
            });
    };

    const navLinks = (
        <>
            <li><Link to="/" className="hover:text-black font-medium transition-colors">Home</Link></li>
            <li><Link to="/coverage" className="hover:text-black font-medium transition-colors">Coverage</Link></li>
            <li><Link to="/pricing" className="hover:text-black font-medium transition-colors">Pricing</Link></li>
            <li><Link to="/sendParcel" className="hover:text-black font-medium transition-colors">Send Parcel</Link></li>

            {user && (
                <li>
                    <Link to="/dashboard/my-parcels" className="hover:text-black font-medium transition-colors">
                       Dashboard
                    </Link>
                </li>
            )}
        </>
    );

    return (
        <div className="max-w-full mx-auto pt-4">
            <div className="navbar bg-white rounded-3xl shadow-sm px-4 lg:px-8 py-3">
                {/* Left Side: Mobile Menu & Logo */}
                <div className="navbar-start">
                    <div className="dropdown">
                        <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden pl-0">
                            <svg
                                aria-label="Menu"
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M4 6h16M4 12h8m-8 6h16"
                                />
                            </svg>
                        </div>
                        <ul
                            tabIndex={0}
                            className="menu menu-sm dropdown-content bg-white rounded-2xl z-50 mt-3 w-52 p-4 shadow-lg space-y-2"
                        >
                            {navLinks}
                        </ul>
                    </div>
                    <Link to="/" className="flex items-center">
                        <Logo />
                    </Link>
                </div>

                {/* Center Side: Desktop Menu Links */}
                <div className="navbar-center hidden lg:flex">
                    <ul className="menu menu-horizontal px-1 gap-8 text-gray-600 text-base">
                        {navLinks}
                    </ul>
                </div>

                {/* Right Side: Profile Dropdown / Sign In & Be a Rider */}
                <div className="navbar-end flex items-center gap-3">
                    {user ? (
                        <div className="dropdown dropdown-end">
                            <button
                                type="button"
                                tabIndex={0}
                                className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-2xl border border-gray-200 bg-gray-50/70 hover:bg-gray-100 text-gray-800 transition-all cursor-pointer"
                            >
                                <UserAvatar photoURL={user?.photoURL} displayName={user?.displayName} />
                                <span className="hidden sm:inline text-sm font-semibold max-w-[120px] truncate">
                                    {user?.displayName || 'User'}
                                </span>
                                <FiChevronDown className="text-gray-500 text-sm shrink-0" />
                            </button>

                            <ul
                                tabIndex={0}
                                className="dropdown-content menu bg-white rounded-2xl z-50 mt-3 w-56 p-2 shadow-xl border border-gray-100 space-y-1"
                            >
                                <li className="px-3 py-2 border-b border-gray-100 pointer-events-none">
                                    <p className="text-xs font-bold text-gray-900 truncate">
                                        {user?.displayName || 'User'}
                                    </p>
                                    <p className="text-[11px] text-gray-400 truncate">
                                        {user?.email || ''}
                                    </p>
                                </li>

                                <li>
                                    <Link
                                        to="/profile"
                                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100"
                                    >
                                        <FiUser className="text-base" />
                                        <span>Profile</span>
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/dashboard"
                                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-100"
                                    >
                                        <MdSpaceDashboard className="text-base" />
                                        <span>Dashboard</span>
                                    </Link>
                                </li>

                                <li className="pt-1 border-t border-gray-100">
                                    <button
                                        type="button"
                                        onClick={handleSignOut}
                                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
                                    >
                                        <FiLogOut className="text-base" />
                                        <span>Sign Out</span>
                                    </button>
                                </li>
                            </ul>
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className="inline-flex px-4 sm:px-6 py-2.5 rounded-2xl border border-gray-200 text-gray-800 font-medium text-sm hover:border-gray-400 transition-all"
                        >
                            Sign In
                        </Link>
                    )}

                    {/* Be a Rider Button with Circular Arrow Icon */}
                    <Link
                        to="/be-a-rider"
                        className="group inline-flex items-center bg-[#D4ED31] hover:bg-[#c3db26] text-[#0B1E1B] font-heading font-semibold pl-4 sm:pl-5 pr-1.5 py-1.5 rounded-full transition-all shadow-sm"
                    >
                        <span className="text-xs sm:text-sm mr-2 sm:mr-3 font-semibold">Be a rider</span>
                        <span className="w-8 h-8 rounded-full bg-[#0B1E1B] text-white flex items-center justify-center transition-transform duration-300 group-hover:rotate-45">
                            <FiArrowUpRight className="text-lg" />
                        </span>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Navbar;
