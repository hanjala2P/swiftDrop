import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { Menu, ChevronLeft, ChevronRight } from "lucide-react";
import { FaMotorcycle, FaSwift, FaTasks, FaUser } from "react-icons/fa";
import { MdDashboard, MdDeliveryDining, MdSpaceDashboard } from "react-icons/md";
import { FiPackage, FiCreditCard, FiSettings } from "react-icons/fi";
import { SiGoogletasks } from "react-icons/si";
import useAuth from "../Hooks/useAuth";
import useRole from "../Hooks/useRole";

const navLinkClass = (isExpanded, isMobileOpen) => ({ isActive }) =>
  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
    !isExpanded && !isMobileOpen ? "lg:justify-center lg:px-2" : ""
  } ${
    isActive
      ? "bg-[#0B1E1B] text-[#D4ED31] font-semibold shadow-sm"
      : "text-gray-600 hover:bg-primary/15 hover:text-[#0B1E1B]"
  }`;

const DashboardLayout = () => {
  const { user } = useAuth();
  const { role } = useRole();

  const [isPinned, setIsPinned] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isExpanded = isPinned || isHovered;
  const closeMobile = () => setIsMobileOpen(false);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay Backdrop */}
      {isMobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar Section */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-gray-200 text-gray-700 shadow-sm transition-all duration-300 ease-in-out ${
          isMobileOpen ? "translate-x-0 w-64" : "-translate-x-full lg:translate-x-0"
        } ${isExpanded ? "lg:w-64" : "lg:w-20"}`}
      >
        {/* Sidebar Brand/Logo Header */}
        <Link
          to="/"
          onClick={closeMobile}
          className={`p-5 flex items-center gap-3 border-b border-gray-100 h-20 ${
            !isExpanded && !isMobileOpen ? "lg:justify-center lg:px-2" : ""
          }`}
        >
          <FaSwift className="text-primary text-4xl lg:text-5xl shrink-0" />
          {(isExpanded || isMobileOpen) && (
            <div className="overflow-hidden transition-all duration-200">
              <h3 className="text-lg lg:text-xl font-bold tracking-tight text-gray-900 truncate">
                Swift <span className="text-primary">Drop</span>
              </h3>
              <p className="text-xs text-gray-400 truncate">
                {user?.displayName || "User"}
              </p>
            </div>
          )}
        </Link>

        {/* Navigation Menu Items */}
        <ul className="menu p-3 w-full grow space-y-1.5 font-medium text-sm overflow-y-auto">
          <li>
            <NavLink
              to="/dashboard/overviewDashboard"
              onClick={closeMobile}
              className={navLinkClass(isExpanded, isMobileOpen)}
              title="Overview"
            >
              <MdSpaceDashboard className="text-lg shrink-0" />
              {(isExpanded || isMobileOpen) && (
                <span className="truncate">Overview</span>
              )}
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/dashboard/my-parcels"
              onClick={closeMobile}
              className={navLinkClass(isExpanded, isMobileOpen)}
              title="My Parcels"
            >
              <FiPackage className="text-lg shrink-0" />
              {(isExpanded || isMobileOpen) && (
                <span className="truncate">My Parcels</span>
              )}
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/dashboard/payment-history"
              onClick={closeMobile}
              className={navLinkClass(isExpanded, isMobileOpen)}
              title="Payment History"
            >
              <FiCreditCard className="text-lg shrink-0" />
              {(isExpanded || isMobileOpen) && (
                <span className="truncate">Payment History</span>
              )}
            </NavLink>
          </li>

          {role === "admin" && (
            <>
              <li>
                <NavLink
                  to="/dashboard/approve-riders"
                  onClick={closeMobile}
                  className={navLinkClass(isExpanded, isMobileOpen)}
                  title="Approve Riders"
                >
                  <FaMotorcycle className="text-lg shrink-0" />
                  {(isExpanded || isMobileOpen) && (
                    <span className="truncate">Approve riders</span>
                  )}
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/assign-riders"
                  onClick={closeMobile}
                  className={navLinkClass(isExpanded, isMobileOpen)}
                  title="Assign Riders"
                >
                  <MdDeliveryDining className="text-lg shrink-0" />
                  {(isExpanded || isMobileOpen) && (
                    <span className="truncate">Assign riders</span>
                  )}
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/usersManagement"
                  onClick={closeMobile}
                  className={navLinkClass(isExpanded, isMobileOpen)}
                  title="Users Management"
                >
                  <FaUser className="text-lg shrink-0" />
                  {(isExpanded || isMobileOpen) && (
                    <span className="truncate">Users management</span>
                  )}
                </NavLink>
              </li>
            </>
          )}

          {role === "rider" && (
            <>
              <li>
                <NavLink
                  to="/dashboard/assigned-delivery"
                  onClick={closeMobile}
                  className={navLinkClass(isExpanded, isMobileOpen)}
                  title="Assigned Delivery"
                >
                  <FaTasks className="text-lg shrink-0" />
                  {(isExpanded || isMobileOpen) && (
                    <span className="truncate">Assigned delivery</span>
                  )}
                </NavLink>
              </li>

              <li>
                <NavLink
                  to="/dashboard/completed-delivery"
                  onClick={closeMobile}
                  className={navLinkClass(isExpanded, isMobileOpen)}
                  title="Completed Delivery"
                >
                  <SiGoogletasks className="text-lg shrink-0" />
                  {(isExpanded || isMobileOpen) && (
                    <span className="truncate">Completed delivery</span>
                  )}
                </NavLink>
              </li>
            </>
          )}

          <li>
            <NavLink
              to="/profile"
              onClick={closeMobile}
              className={navLinkClass(isExpanded, isMobileOpen)}
              title="My Profile"
            >
              <FaUser className="text-lg shrink-0" />
              {(isExpanded || isMobileOpen) && (
                <span className="truncate">Profile</span>
              )}
            </NavLink>
          </li>

     <li>
  <NavLink
    to="/dashboard/settings"
    onClick={closeMobile}
    className={navLinkClass(isExpanded, isMobileOpen)}
    title="Settings"
  >
    <FiSettings className="text-lg shrink-0" />
    {(isExpanded || isMobileOpen) && (
      <span className="truncate">Settings</span>
    )}
  </NavLink>
</li>

        </ul>

        {/* Sidebar Footer Info */}
        <div className="p-4 border-t border-gray-100 text-xs text-gray-400 text-center truncate">
          {!isExpanded && !isMobileOpen ? "v1" : "SwiftDrop v1.0.0"}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Navbar */}
        <nav className="navbar w-full bg-white/80 backdrop-blur-md border-b border-gray-200 px-4 h-20 shadow-xs sticky top-0 z-30">
          <div className="flex items-center gap-2">
            {/* Mobile Toggle Button */}
            <button
              type="button"
              onClick={() => setIsMobileOpen(!isMobileOpen)}
              className="btn btn-square btn-ghost lg:hidden cursor-pointer"
              aria-label="Toggle sidebar"
            >
              <Menu className="w-5 h-5 text-gray-700" />
            </button>

            {/* Desktop Pin/Unpin Toggle Button */}
            <button
              type="button"
              onClick={() => setIsPinned(!isPinned)}
              className="hidden lg:flex btn btn-square btn-ghost text-gray-700 hover:bg-primary/15 hover:text-[#0B1E1B] rounded-xl cursor-pointer transition-transform duration-200"
              title={isPinned ? "Unpin Sidebar" : "Pin Sidebar Expanded"}
            >
              {isPinned ? (
                <ChevronLeft className="w-5 h-5 transition-transform duration-300" />
              ) : (
                <ChevronRight className="w-5 h-5 transition-transform duration-300" />
              )}
            </button>
          </div>

          {/* Dashboard Title Header */}
          <div className="flex-1 px-4 flex items-center gap-3 min-w-0">
            <div className="p-2 bg-primary/15 rounded-xl shrink-0">
              <MdDashboard className="text-2xl lg:text-3xl text-primary" />
            </div>
            <div className="min-w-0">
              <div className="font-heading font-bold text-lg text-[#0B1E1B] flex items-center gap-2">
                <span className="text-base lg:text-xl font-extrabold tracking-tight text-gray-900 truncate">
                  SwiftDrop
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/15 text-[#0B1E1B] uppercase tracking-wider shrink-0">
                  {role || "Workspace"}
                </span>
              </div>
              <p className="text-xs text-gray-500 hidden sm:block truncate">
                Manage your shipments and delivery operations seamlessly.
              </p>
            </div>
          </div>

          {/* Quick Profile Link */}
          <Link
            to="/profile"
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-gray-100 transition-colors shrink-0"
            title="View Profile"
          >
            <img
              src={user?.photoURL || "https://i.ibb.co/4pDNDk1/avatar.png"}
              alt={user?.displayName || "Profile"}
              className="w-9 h-9 rounded-full object-cover border border-gray-200"
              referrerPolicy="no-referrer"
            />
            <span className="hidden md:inline text-sm font-semibold text-gray-800 max-w-[120px] truncate">
              {user?.displayName || "Profile"}
            </span>
          </Link>
        </nav>

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-gray-50">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
