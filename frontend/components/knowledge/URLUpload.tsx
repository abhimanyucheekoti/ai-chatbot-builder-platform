"use client";
import api from "@/services/api";
import { useState } from "react";

export default function URLUpload({ botId, onUpload }: { botId: string; onUpload?: () => void }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const submit = async () => {
    if (!url.trim()) return;
    setLoading(true);
    setSuccess(false);
    try {
      await api.post(`/knowledge/url/${botId}`, { url });
      setUrl("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      if (onUpload) onUpload();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to ingest URL");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-100">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-2xl shadow-lg">
          🔗
        </div>
        <h3 className="font-bold text-lg text-gray-900">Website URL</h3>
      </div>

      <div className="space-y-4">
        <input
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
          placeholder="https://example.com/docs"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && submit()}
          disabled={loading}
        />

        <button
          onClick={submit}
          disabled={loading || !url.trim()}
          className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg font-semibold"
        >
          {loading ? "Processing..." : "Ingest URL"}
        </button>

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
            ✓ Website ingestion started successfully!
          </div>
        )}
      </div>
    </div>
  );
}
