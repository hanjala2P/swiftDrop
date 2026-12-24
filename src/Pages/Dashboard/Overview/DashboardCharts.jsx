import React, { useId, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const toArray = (value) => (Array.isArray(value) ? value : []);

const normalizeRole = (role) => {
  if (typeof role === "string" && role.trim()) {
    return role.trim().toLowerCase();
  }
  if (role && typeof role === "object" && typeof role.role === "string") {
    return role.role.trim().toLowerCase();
  }
  return "user";
};

const toMonthMeta = (dateInput) => {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;

  const sortKey = d.getFullYear() * 100 + (d.getMonth() + 1);
  const label = d.toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });

  return { sortKey, label };
};

const getRiderEarnings = (item) => {
  if (item?.deliveryStatus !== "parcel_delivered") return 0;
  const cost = Number(item?.cost) || 0;
  const fromDist = (item?.senderDistrict || item?.pickupDistrict || "")
    .trim()
    .toLowerCase();
  const toDist = (
    item?.receiverDistrict ||
    item?.reciecerDistrict ||
    item?.district ||
    ""
  )
    .trim()
    .toLowerCase();

  const rate = fromDist && toDist && fromDist === toDist ? 0.8 : 0.6;
  return Math.round(cost * rate);
};

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-[#0B1E1B] text-white px-3.5 py-2.5 rounded-xl shadow-lg border border-white/10 text-xs space-y-1">
      {label && <p className="font-bold text-[#D4ED31]">{label}</p>}
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="flex items-center justify-between gap-4"
        >
          <span className="text-gray-300">{entry.name}:</span>
          <span className="font-semibold">
            {Number(entry.value || 0).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
};

const DashboardCharts = ({
  role = "user",
  parcels = [],
  payments = [],
  deliveries = [],
}) => {
  const uid = useId().replace(/:/g, "");
  const countGradId = `swift-count-grad-${uid}`;
  const amountGradId = `swift-amount-grad-${uid}`;

  const normalizedRole = normalizeRole(role);
  const isRider = normalizedRole === "rider";
  const isAdmin = normalizedRole === "admin";

  const chartData = useMemo(() => {
    const parcelList = toArray(parcels);
    const paymentList = toArray(payments);
    const deliveryList = toArray(deliveries);

    const buckets = new Map();

    const getBucket = (meta) => {
      const key = meta ? `${meta.sortKey}-${meta.label}` : "0-Recent";
      if (!buckets.has(key)) {
        buckets.set(key, {
          sortKey: meta ? meta.sortKey : Number.MAX_SAFE_INTEGER,
          month: meta ? meta.label : "Recent",
          count: 0,
          amount: 0,
        });
      }
      return buckets.get(key);
    };

    if (isRider) {
      deliveryList.forEach((item) => {
        const meta = toMonthMeta(item?.createdAt || item?.deliveredAt);
        const bucket = getBucket(meta);
        bucket.count += 1;
        bucket.amount += getRiderEarnings(item);
      });
    } else {
      parcelList.forEach((item) => {
        const meta = toMonthMeta(item?.createdAt);
        getBucket(meta).count += 1;
      });

      paymentList.forEach((pay) => {
        const meta = toMonthMeta(pay?.paidAt || pay?.payedAt || pay?.createdAt);
        getBucket(meta).amount += Number(pay?.amount) || 0;
      });
    }

    return Array.from(buckets.values())
      .sort((a, b) => a.sortKey - b.sortKey)
      .slice(-6);
  }, [isRider, parcels, payments, deliveries]);

  const title = isRider
    ? "Monthly Deliveries & Est. Earnings"
    : isAdmin
    ? "Monthly Parcels & Revenue"
    : "Monthly Parcels & Spending";

  const countLabel = isRider ? "Deliveries" : "Parcels";
  const amountLabel = isRider ? "Est. Earnings (TK)" : "Amount (TK)";

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#0B1E1B]">
            {title}
          </h3>
          <p className="text-xs text-gray-500">
            Last 6 active months overview
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0B1E1B]" />
            {countLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#D4ED31] border border-gray-300" />
            {amountLabel}
          </span>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-sm text-gray-400 bg-gray-50/70 rounded-xl">
          No chart data available yet.
        </div>
      ) : (
        <div className="h-64 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <defs>
                <linearGradient id={countGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0B1E1B" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0B1E1B" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id={amountGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4ED31" stopOpacity={0.55} />
                  <stop offset="95%" stopColor="#D4ED31" stopOpacity={0.05} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<ChartTooltip />} />

              <Area
                type="monotone"
                dataKey="count"
                name={countLabel}
                stroke="#0B1E1B"
                strokeWidth={2.2}
                fill={`url(#${countGradId})`}
              />
              <Area
                type="monotone"
                dataKey="amount"
                name={amountLabel}
                stroke="#84a90c"
                strokeWidth={2.2}
                fill={`url(#${amountGradId})`}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default DashboardCharts;
