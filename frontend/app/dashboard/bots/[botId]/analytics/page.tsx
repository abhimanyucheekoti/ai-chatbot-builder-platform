"use client";
import { useEffect, useState } from "react";
import api from "@/services/api";

export default function BotAnalytics({ params }: { params: { botId: string } }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/analytics/bot/${params.botId}`)
      .then((res) => {
        setData(res.data);
      })
      .catch(() => {
        // Set default stats if endpoint doesn't exist
        setData({
          conversations: 0,
          messages: 0,
          leads: 0,
        });
      })
      .finally(() => {
        setLoading(false);
      });
  }, [params.botId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Bot Analytics</h1>
        <p className="text-gray-600">Performance metrics for this bot</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard 
          title="Conversations" 
          value={data?.conversations || 0}
          icon="💬"
          gradient="from-blue-500 to-cyan-500"
        />
        <MetricCard 
          title="Messages" 
          value={data?.messages || 0}
          icon="📨"
          gradient="from-purple-500 to-pink-500"
        />
        <MetricCard 
          title="Leads" 
          value={data?.leads || 0}
          icon="🎯"
          gradient="from-green-500 to-emerald-500"
        />
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon, gradient }: { title: string; value: number; icon: string; gradient: string }) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${gradient} flex items-center justify-center text-2xl shadow-lg`}>
          {icon}
        </div>
      </div>
      <p className="text-gray-500 text-sm font-medium mb-2">{title}</p>
      <p className={`text-4xl font-bold bg-gradient-to-r ${gradient} bg-clip-text text-transparent`}>
        {value.toLocaleString()}
      </p>
    </div>
  );
}
