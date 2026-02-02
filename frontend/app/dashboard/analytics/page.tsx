"use client";
import { useEffect, useState } from "react";
import api from "@/services/api";

type Stats = {
  total_conversations: number;
  total_messages: number;
  leads_captured: number;
};

type TimeSeries = {
  labels: string[];
  messages_per_day: number[];
  conversations_per_day: number[];
};

export default function AnalyticsPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [timeseries, setTimeseries] = useState<TimeSeries | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/analytics/overview"),
      api.get("/analytics/timeseries?days=7"),
    ])
      .then(([overviewRes, tsRes]) => {
        setStats(overviewRes.data);
        setTimeseries(tsRes.data);
      })
      .catch(() => {
        // Fallback defaults
        setStats({
          total_conversations: 0,
          total_messages: 0,
          leads_captured: 0,
        });
        setTimeseries({
          labels: [],
          messages_per_day: [],
          conversations_per_day: [],
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600 dark:border-purple-400"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Analytics</h1>
        <p className="text-gray-600 dark:text-gray-400">Track your chatbot performance and insights</p>
      </div>

      {/* High-level metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          title="Conversations" 
          value={stats?.total_conversations || 0}
          icon="💬"
          gradient="from-blue-500 to-cyan-500"
        />
        <MetricCard 
          title="Messages" 
          value={stats?.total_messages || 0}
          icon="📨"
          gradient="from-purple-500 to-pink-500"
        />
        <MetricCard 
          title="Leads Captured" 
          value={stats?.leads_captured || 0}
          icon="🎯"
          gradient="from-green-500 to-emerald-500"
        />
      </div>

      {/* Trends section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Messages over time</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Last 7 days</p>
            </div>
          </div>
          <MiniBarChart
            labels={timeseries?.labels || []}
            values={timeseries?.messages_per_day || []}
            colorClass="bg-gradient-to-t from-purple-500 to-indigo-500"
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Conversations over time</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Last 7 days</p>
            </div>
          </div>
          <MiniBarChart
            labels={timeseries?.labels || []}
            values={timeseries?.conversations_per_day || []}
            colorClass="bg-gradient-to-t from-blue-500 to-cyan-500"
          />
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, gradient }: { title: string; value: number; icon: string; gradient: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 border border-gray-100 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${gradient} flex items-center justify-center text-2xl shadow-lg`}>
          {icon}
        </div>
      </div>
      <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-2">{title}</p>
      <p className={`text-4xl font-bold bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function MiniBarChart({
  labels,
  values,
  colorClass,
}: {
  labels: string[];
  values: number[];
  colorClass: string;
}) {
  const max = values.length ? Math.max(...values, 1) : 1;

  if (!values.length) {
    return (
      <div className="h-40 flex items-center justify-center text-sm text-gray-400 dark:text-gray-500">
        No data yet. Start chatting with your bots to see analytics.
      </div>
    );
  }

  return (
    <div className="h-40 flex items-end gap-2">
      {values.map((v, i) => {
        const heightPercent = (v / max) * 100;
        const label = labels[i]?.slice(5); // show MM-DD
        return (
          <div key={i} className="flex-1 h-full flex flex-col items-center gap-1">
            <div className="w-full flex-1 rounded-t-md overflow-hidden bg-gray-100 dark:bg-gray-900 flex items-end">
              <div
                className={`${colorClass} w-full transition-all`}
                style={{ height: `${heightPercent || 4}%` }}
                title={`${labels[i]}: ${v}`}
              />
            </div>
            <span className="text-[10px] text-gray-500 dark:text-gray-400">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
