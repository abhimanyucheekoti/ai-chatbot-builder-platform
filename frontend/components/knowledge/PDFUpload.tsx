"use client";
import api from "@/services/api";
import { useState } from "react";

export default function PDFUpload({ botId, onUpload }: { botId: string; onUpload?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const upload = async (file: File) => {
    setLoading(true);
    setSuccess(false);
    try {
      const form = new FormData();
      form.append("file", file);
      await api.post(`/knowledge/pdf/${botId}`, form);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      if (onUpload) onUpload();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to upload PDF");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-100">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-center text-2xl shadow-lg">
          📄
        </div>
        <h3 className="font-bold text-lg text-gray-900">Upload PDF</h3>
      </div>

      <div className="space-y-4">
        <label className="block">
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-purple-400 transition-colors cursor-pointer bg-gray-50 hover:bg-purple-50">
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
              className="hidden"
              disabled={loading}
            />
            <svg className="w-12 h-12 mx-auto text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            <p className="text-sm text-gray-600 font-medium">
              {loading ? "Uploading..." : "Click to upload PDF"}
            </p>
            <p className="text-xs text-gray-400 mt-1">PDF files only</p>
          </div>
        </label>

        {loading && (
          <div className="flex items-center gap-2 text-purple-600">
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span className="text-sm font-medium">Processing PDF...</span>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl text-sm">
            ✓ PDF ingestion started successfully!
          </div>
        )}
      </div>
    </div>
  );
}
