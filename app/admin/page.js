'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatINR } from '@/lib/utils';
import { IndianRupee, ShoppingCart, Package, AlertTriangle } from 'lucide-react';

// Stitch & Fold Boutique Studio Palette
const INK = '#3A2A24';
const INK_SOFT = '#76605F';
const ACCENT = '#B86F66';
const OLIVE = '#7D8669';
const GOLD = '#B58A63';
const LINE = '#E3D4D9';
const SURFACE = '#FCF9FC';
const BLUSH = '#ECE0EC';
const RUST = '#9A564E';

function StatCell({ icon: Icon, label, value, sub, iconBg = BLUSH, iconColor = ACCENT }) {
  return (
    <div
      className="p-5 sm:p-6 rounded-[22px] border shadow-soft transition-all hover:border-[#D59E96]"
      style={{ background: SURFACE, borderColor: LINE }}
    >
      <div className="flex items-center gap-2.5 mb-3">
        <span
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 border"
          style={{ background: iconBg, color: iconColor, borderColor: LINE }}
        >
          <Icon size={15} strokeWidth={1.7} />
        </span>
        <p className="text-xs font-medium tracking-wide" style={{ color: INK_SOFT }}>{label}</p>
      </div>
      <p className="font-display font-semibold text-2xl sm:text-[30px] leading-none" style={{ color: INK }}>
        {value}
      </p>
      {sub && <p className="text-xs mt-2" style={{ color: INK_SOFT }}>{sub}</p>}
    </div>
  );
}

function Panel({ title, icon: Icon, children }) {
  return (
    <section
      className="p-5 sm:p-6 rounded-[24px] border shadow-soft"
      style={{ background: SURFACE, borderColor: LINE }}
    >
      <h2
        className="font-display font-semibold flex items-center gap-2 text-lg sm:text-xl pb-3.5 mb-4 border-b border-dashed"
        style={{ color: INK, borderColor: LINE }}
      >
        {Icon && <Icon size={17} strokeWidth={1.7} style={{ color: ACCENT }} />}
        {title}
      </h2>
      {children}
    </section>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/admin/dashboard')
      .then(async (r) => {
        if (!r.ok) {
          const body = await r.json().catch(() => ({}));
          throw new Error(body.error || `Request failed with status ${r.status}`);
        }
        return r.json();
      })
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Failed to load dashboard');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return <p className="text-sm" style={{ color: INK_SOFT }}>Loading dashboard…</p>;
  }

  if (error) {
    return (
      <div
        className="p-5 rounded-[22px] border"
        style={{ background: SURFACE, borderColor: '#D59E96' }}
      >
        <p className="text-sm font-semibold mb-1" style={{ color: RUST }}>Failed to load dashboard</p>
        <p className="text-sm" style={{ color: INK }}>{error}</p>
        <p className="text-xs mt-2" style={{ color: INK_SOFT }}>
          If this says &ldquo;Unauthorized&rdquo;, your admin session may have expired — try logging in again.
        </p>
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm" style={{ color: INK_SOFT }}>No dashboard data available.</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="font-script text-2xl leading-none mb-0.5" style={{ color: ACCENT }}>
          Studio Overview
        </p>
        <h1 className="font-display font-semibold text-3xl sm:text-4xl" style={{ color: INK }}>
          Dashboard
        </h1>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCell
          icon={IndianRupee}
          label="Today's sales"
          value={formatINR(data.today?.sales ?? 0)}
          sub={`${data.today?.orders ?? 0} orders`}
          iconBg={BLUSH}
          iconColor={ACCENT}
        />
        <StatCell
          icon={IndianRupee}
          label="Weekly sales"
          value={formatINR(data.week?.sales ?? 0)}
          sub={`${data.week?.orders ?? 0} orders`}
          iconBg="#E6E9DF"
          iconColor={OLIVE}
        />
        <StatCell
          icon={IndianRupee}
          label="Monthly sales"
          value={formatINR(data.month?.sales ?? 0)}
          sub={`${data.month?.orders ?? 0} orders`}
          iconBg="#F5EBD8"
          iconColor={GOLD}
        />
        <StatCell
          icon={ShoppingCart}
          label="Pending orders"
          value={data.pendingOrders ?? 0}
          sub="Need action"
          iconBg={BLUSH}
          iconColor={RUST}
        />
      </div>

      {/* Sales Trend Chart */}
      <Panel title="Sales trend (last 14 days)">
        {data.trend?.length ? (
          <ResponsiveContainer width="100%" height={270}>
            <LineChart data={data.trend} margin={{ top: 6, right: 10, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="4 4" stroke={LINE} vertical={false} />
              <XAxis
                dataKey="date"
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: LINE }}
                tick={{ fill: INK_SOFT }}
              />
              <YAxis
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tick={{ fill: INK_SOFT }}
              />
              <Tooltip
                formatter={(v) => formatINR(v)}
                contentStyle={{
                  background: SURFACE,
                  border: `1px solid ${LINE}`,
                  borderRadius: 14,
                  fontSize: 12,
                  color: INK,
                  boxShadow: '0 8px 20px rgba(70,41,35,0.1)',
                }}
                labelStyle={{ color: INK_SOFT }}
                cursor={{ stroke: '#D59E96' }}
              />
              <Line
                type="monotone"
                dataKey="sales"
                stroke={ACCENT}
                strokeWidth={2.5}
                dot={{ r: 3, fill: SURFACE, stroke: ACCENT, strokeWidth: 2 }}
                activeDot={{ r: 5, fill: OLIVE, stroke: SURFACE, strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm" style={{ color: INK_SOFT }}>No trend data available.</p>
        )}
      </Panel>

      {/* Bottom Panels */}
      <div className="grid sm:grid-cols-2 gap-5 sm:gap-6">
        <Panel title="Top selling products" icon={Package}>
          {data.topProducts?.length ? (
            <ul>
              {data.topProducts.map((p, i) => (
                <li
                  key={p._id}
                  className="flex justify-between items-center gap-3 py-3 text-sm"
                  style={{ borderTop: i === 0 ? 'none' : `1px dashed ${LINE}` }}
                >
                  <span style={{ color: INK }}>{p.name}</span>
                  <span
                    className="shrink-0 text-xs font-semibold px-2.5 py-0.5 rounded-full"
                    style={{ background: '#E6E9DF', color: OLIVE }}
                  >
                    {p.soldCount} sold
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm" style={{ color: INK_SOFT }}>No product data yet.</p>
          )}
        </Panel>

        <Panel title="Low stock alert" icon={AlertTriangle}>
          {!data.lowStock || data.lowStock.length === 0 ? (
            <p className="text-sm" style={{ color: OLIVE }}>All good — no low stock items.</p>
          ) : (
            <ul>
              {data.lowStock.map((p, i) => (
                <li
                  key={p._id}
                  className="py-3 text-sm flex items-center justify-between gap-2"
                  style={{ color: INK, borderTop: i === 0 ? 'none' : `1px dashed ${LINE}` }}
                >
                  <span>{p.name}</span>
                  <span
                    className="text-[11px] font-medium px-2.5 py-0.5 rounded-full shrink-0"
                    style={{ background: BLUSH, color: RUST }}
                  >
                    Low
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
