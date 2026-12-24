import React, { useEffect, useState } from "react";
import { Save, Bell, Shield, UserCheck } from "lucide-react";
import Swal from "sweetalert2";
import useAuth from "../../../Hooks/useAuth";

const PREF_KEY = "swiftdrop_settings_prefs";

const Settings = () => {
  const { user, updateUserProfile, resetPassword } = useAuth();

  const [displayName, setDisplayName] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [prefs, setPrefs] = useState({
    trackingAlerts: true,
    emailReceipts: true,
    compactTables: false,
  });

  useEffect(() => {
    setDisplayName(user?.displayName || "");
    setPhotoURL(user?.photoURL || "");
  }, [user]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREF_KEY) || "null");
      if (saved && typeof saved === "object") {
        setPrefs((prev) => ({ ...prev, ...saved }));
      }
    } catch {
      // ignore invalid storage
    }
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) {
      Swal.fire({ icon: "warning", title: "Name is required" });
      return;
    }

    if (typeof updateUserProfile !== "function") {
      Swal.fire({
        icon: "info",
        title: "Profile updater not wired",
        text: "Expose updateUserProfile in AuthProvider to save changes.",
      });
      return;
    }

    try {
      setSavingProfile(true);
      await updateUserProfile(displayName.trim(), photoURL.trim());
      Swal.fire({
        icon: "success",
        title: "Profile updated",
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Update failed",
        text: err?.message || "Could not update profile.",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const togglePref = (key) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      localStorage.setItem(PREF_KEY, JSON.stringify(next));
      return next;
    });
  };

  const handleResetPassword = async () => {
    if (!user?.email) return;
    if (typeof resetPassword !== "function") {
      Swal.fire({
        icon: "info",
        title: "Reset unavailable",
        text: "Add resetPassword in AuthProvider to enable email reset.",
      });
      return;
    }

    try {
      await resetPassword(user.email);
      Swal.fire({
        icon: "success",
        title: "Reset email sent",
        text: `Check ${user.email} for instructions.`,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Failed to send email",
        text: err?.message || "Try again later.",
      });
    }
  };

  return (
    <div className="mx-auto space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold text-gray-900">
          Settings
        </h2>
        <p className="text-xs md:text-sm text-gray-500 mt-0.5">
          Manage your profile details, notifications, and account security.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Form */}
        <form
          onSubmit={handleProfileSave}
          className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <UserCheck className="w-5 h-5 text-[#0B1E1B]" />
            <h3 className="font-bold text-gray-900">Account Profile</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="input input-bordered w-full rounded-xl"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="input input-bordered w-full rounded-xl bg-gray-50 text-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1.5">
              Photo URL
            </label>
            <input
              type="url"
              value={photoURL}
              onChange={(e) => setPhotoURL(e.target.value)}
              className="input input-bordered w-full rounded-xl"
              placeholder="https://..."
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="btn bg-[#0B1E1B] hover:bg-[#153630] text-[#D4ED31] border-none rounded-xl px-5 font-bold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{savingProfile ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>

        {/* Preferences + Security */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
              <Bell className="w-5 h-5 text-[#0B1E1B]" />
              <h3 className="font-bold text-gray-900">Preferences</h3>
            </div>

            <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
              <span className="text-gray-700 font-medium">Tracking alerts</span>
              <input
                type="checkbox"
                checked={prefs.trackingAlerts}
                onChange={() => togglePref("trackingAlerts")}
                className="toggle toggle-sm"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
              <span className="text-gray-700 font-medium">Payment receipts</span>
              <input
                type="checkbox"
                checked={prefs.emailReceipts}
                onChange={() => togglePref("emailReceipts")}
                className="toggle toggle-sm"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-sm cursor-pointer">
              <span className="text-gray-700 font-medium">Compact tables</span>
              <input
                type="checkbox"
                checked={prefs.compactTables}
                onChange={() => togglePref("compactTables")}
                className="toggle toggle-sm"
              />
            </label>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
              <Shield className="w-5 h-5 text-[#0B1E1B]" />
              <h3 className="font-bold text-gray-900">Security</h3>
            </div>
            <p className="text-xs text-gray-500">
              Need a fresh password? Send a reset link to your registered email.
            </p>
            <button
              type="button"
              onClick={handleResetPassword}
              className="btn btn-sm w-full rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 border-none font-semibold cursor-pointer"
            >
              Send Password Reset Email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
