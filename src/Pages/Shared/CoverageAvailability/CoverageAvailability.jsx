import React, { useMemo, useState } from "react";
import { FiSearch, FiMapPin, FiCheckCircle, FiXCircle } from "react-icons/fi";

const ALL_DISTRICTS = [
  "Bagerhat", "Bandarban", "Barguna", "Barisal", "Bhola", "Bogra", "Brahmanbaria", "Chandpur",
  "Chapainawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur", "Faridpur",
  "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Joypurhat", "Jamalpur", "Jashore",
  "Jhalokathi", "Jhenaidah", "Khagrachari", "Khulna", "Kishoreganj", "Kurigram", "Kushtia", "Lakshmipur",
  "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur", "Moulvibazar", "Munshiganj", "Mymensingh",
  "Naogaon", "Narail", "Narayanganj", "Narsingdi", "Natore", "Netrokona", "Nilphamari", "Noakhali",
  "Pabna", "Panchagarh", "Patuakhali", "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur",
  "Satkhira", "Shariatpur", "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail", "Thakurgaon",
];

const MapCard = ({ src, label }) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className="bg-gray-50 rounded-2xl overflow-hidden border border-gray-100 h-64 flex items-center justify-center relative">
      {!failed ? (
        <img
          src={src}
          alt={label}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="w-full h-full bg-[#0B1E1B]/[0.03] flex flex-col items-center justify-center text-gray-500 p-5 text-center gap-2">
          <FiMapPin className="w-6 h-6 text-[#0B1E1B]" />
          <span className="text-sm font-bold text-[#0B1E1B]">{label}</span>
          <span className="text-xs text-gray-400">
            64-district hub network active
          </span>
        </div>
      )}
    </div>
  );
};

const CoverageAvailability = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const matches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return ALL_DISTRICTS.filter((d) => d.toLowerCase().includes(q));
  }, [searchTerm]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSubmittedQuery(searchTerm.trim());
  };

  const activeQuery = submittedQuery || searchTerm.trim();
  const isAvailable =
    activeQuery.length > 0 &&
    ALL_DISTRICTS.some((d) => d.toLowerCase() === activeQuery.toLowerCase());

  return (
    <section className="max-w-7xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl p-6 sm:p-10 lg:p-16 shadow-sm border border-gray-100">
        {/* Header Title */}
        <div className="mb-8">
          <h2 className="text-3xl sm:text-4xl font-extrabold font-heading text-[#0B1E1B] mb-6">
            We are available in {ALL_DISTRICTS.length} districts
          </h2>

          {/* Search Bar Form */}
          <form onSubmit={handleSearch} className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[260px] max-w-md">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
                <FiSearch className="text-lg" />
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setSubmittedQuery("");
                }}
                placeholder="Search district (e.g. Dhaka, Bogra, Sylhet)"
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-gray-50 border border-gray-200 focus:border-[#0B1E1B] focus:outline-none text-sm text-gray-700"
              />
            </div>
            <button
              type="submit"
              className="px-8 py-3.5 bg-[#D4ED31] hover:bg-[#c3db26] text-[#0B1E1B] font-heading font-semibold rounded-2xl transition-all shadow-sm cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Instant Suggestions */}
          {searchTerm.trim() && matches.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {matches.slice(0, 6).map((district) => (
                <button
                  key={district}
                  type="button"
                  onClick={() => {
                    setSearchTerm(district);
                    setSubmittedQuery(district);
                  }}
                  className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 hover:bg-[#0B1E1B] hover:text-[#D4ED31] text-gray-700 transition-colors cursor-pointer"
                >
                  {district}
                </button>
              ))}
            </div>
          )}

          {/* Search Result Feedback */}
          {activeQuery && (
            <div className="mt-3 inline-flex items-center gap-2 text-sm font-medium">
              {isAvailable || matches.length > 0 ? (
                <>
                  <FiCheckCircle className="text-emerald-600 shrink-0" />
                  <span className="text-gray-700">
                    Coverage available for{" "}
                    <strong className="text-[#0B1E1B]">
                      {isAvailable ? activeQuery : matches.join(", ")}
                    </strong>
                  </span>
                </>
              ) : (
                <>
                  <FiXCircle className="text-rose-500 shrink-0" />
                  <span className="text-rose-600">
                    No matching district found for &ldquo;{activeQuery}&rdquo;
                  </span>
                </>
              )}
            </div>
          )}

          <div className="w-full border-t border-gray-200 mt-8" />
        </div>

        {/* Subtitle */}
        <div className="mb-6">
          <h3 className="text-xl sm:text-2xl font-bold font-heading text-[#0B1E1B]">
            We deliver almost all over Bangladesh
          </h3>
        </div>

        {/* Map Display Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <MapCard src="/images/coverage-north.png" label="North & Rajshahi Zone" />
          <MapCard src="/images/coverage-central.png" label="Dhaka & Central Hub" />
          <MapCard src="/images/coverage-south.png" label="Chattogram & Sylhet Zone" />
        </div>
      </div>
    </section>
  );
};

export default CoverageAvailability;
