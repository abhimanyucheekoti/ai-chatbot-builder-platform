"use client";
import { useEffect, useState } from "react";
import api from "@/services/api";
import PDFUpload from "@/components/knowledge/PDFUpload";
import URLUpload from "@/components/knowledge/URLUpload";
import TextUpload from "@/components/knowledge/TextUpload";

type KnowledgeEntry = {
  id: string;
  source_type: string;
  source_name: string;
  content_preview: string;
  content_length: number;
  created_at: string;
};

export default function KnowledgePage({ params }: { params: { botId: string } }) {
  const [knowledge, setKnowledge] = useState<KnowledgeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total_entries: 0, total_content_length: 0 });
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchKnowledge();
  }, [params.botId]);

  const fetchKnowledge = async () => {
    try {
      const res = await api.get(`/knowledge/bot/${params.botId}`);
      setKnowledge(res.data.entries || []);
      setStats({
        total_entries: res.data.total_entries || 0,
        total_content_length: res.data.total_content_length || 0,
      });
    } catch (err: any) {
      console.error("Failed to load knowledge:", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredKnowledge = knowledge.filter((entry) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (entry.source_name && entry.source_name.toLowerCase().includes(q)) ||
      entry.source_type.toLowerCase().includes(q) ||
      entry.content_preview.toLowerCase().includes(q)
    );
  });

  const handleDelete = async (knowledgeId: string) => {
    if (!confirm("Are you sure you want to delete this knowledge entry?")) return;
    
    try {
      await api.delete(`/knowledge/${knowledgeId}`);
      fetchKnowledge(); // Refresh list
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to delete knowledge entry");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Knowledge Base</h1>
        <p className="text-gray-600">
          Add documents, websites, or text to train your bot
        </p>
      </div>

      {/* Stats */}
      {stats.total_entries > 0 && (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Knowledge Entries</p>
              <p className="text-3xl font-bold text-purple-600">{stats.total_entries}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Total Content</p>
              <p className="text-3xl font-bold text-indigo-600">
                {Math.round(stats.total_content_length / 1000)}K chars
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Upload Components */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-1">Add Knowledge</h2>
            <p className="text-sm text-gray-500">
              Upload new sources or search within existing knowledge
            </p>
          </div>
          <div className="w-full md:w-72">
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-gray-400 pointer-events-none">
                🔍
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search knowledge..."
                className="w-full pl-9 pr-3 py-2.5 border-2 border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>
            {search.trim() && (
              <p className="mt-1 text-xs text-gray-500">
                Showing {filteredKnowledge.length} of {knowledge.length} entries
              </p>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <PDFUpload botId={params.botId} onUpload={fetchKnowledge} />
          <URLUpload botId={params.botId} onUpload={fetchKnowledge} />
          <TextUpload botId={params.botId} onUpload={fetchKnowledge} />
        </div>
      </div>

      {/* Knowledge List */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Stored Knowledge</h2>
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-600">Loading knowledge...</p>
          </div>
        ) : knowledge.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
            <p className="text-gray-500 mb-2">No knowledge entries yet</p>
            <p className="text-sm text-gray-400">Upload PDFs, URLs, or add text to get started</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredKnowledge.length === 0 && search.trim() && (
              <div className="text-center py-8 bg-gray-50 rounded-xl border border-gray-200">
                <p className="text-gray-500 mb-1">
                  No entries match <span className="font-semibold">"{search}"</span>
                </p>
                <p className="text-xs text-gray-400">
                  Try a different keyword or clear the search.
                </p>
              </div>
            )}
            {filteredKnowledge.map((entry) => (
              <div
                key={entry.id}
                className="bg-white rounded-xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">
                        {entry.source_type === "pdf" && "📄"}
                        {entry.source_type === "url" && "🔗"}
                        {entry.source_type === "text" && "📝"}
                      </span>
                      <div>
                        <h3 className="font-semibold text-gray-900">{entry.source_name}</h3>
                        <p className="text-xs text-gray-500">
                          {entry.source_type.toUpperCase()} • {entry.content_length.toLocaleString()} characters
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                      {entry.content_preview}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      Added: {new Date(entry.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="ml-4 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-all text-sm font-semibold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
