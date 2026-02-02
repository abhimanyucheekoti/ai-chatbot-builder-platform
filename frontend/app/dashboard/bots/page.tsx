"use client";
import { useEffect, useState } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";
import Link from "next/link";

const LANGUAGE_NAMES: { [key: string]: string } = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
  pt: "Portuguese",
  ru: "Russian",
  ja: "Japanese",
  ko: "Korean",
  zh: "Chinese",
  ar: "Arabic",
  hi: "Hindi",
};

export default function BotsPage() {
  const [bots, setBots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cloning, setCloning] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const router = useRouter();

  const getBotAvatar = (bot: any) => {
    const url = bot.avatar_url || bot.avatarUrl;
    if (typeof url === "string" && url.trim()) return url.trim();
    return null;
  };

  useEffect(() => {
    const fetchBots = async () => {
      try {
        const res = await api.get("/bots");
        setBots(res.data);
      } catch (err: any) {
        setError(err.response?.data?.detail || "Failed to load bots");
        if (err.response?.status === 401) {
          router.push("/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBots();
  }, [router]);

  const handleClone = async (botId: string) => {
    if (!confirm("Clone this bot? All knowledge base entries will be copied.")) return;
    
    setCloning(botId);
    try {
      await api.post(`/bots/${botId}/clone`);
      // Refresh the bots list
      const res = await api.get("/bots");
      setBots(res.data);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to clone bot");
    } finally {
      setCloning(null);
    }
  };

  const handleDelete = async (botId: string, botName: string) => {
    if (!confirm(`Are you sure you want to delete "${botName}"? This action cannot be undone. All knowledge base entries and chat history will be permanently deleted.`)) return;
    
    setDeleting(botId);
    try {
      await api.delete(`/bots/${botId}`);
      // Refresh the bots list
      const res = await api.get("/bots");
      setBots(res.data);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to delete bot");
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600 dark:border-purple-400"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading your bots...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-6 py-4 rounded-xl">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Your Bots</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage and interact with your AI chatbots</p>
        </div>
        <Link
          href="/dashboard/bots/new"
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
        >
          + Create Bot
        </Link>
      </div>
      
      {bots.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-block p-6 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-2xl mb-4">
            <svg className="w-16 h-16 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No bots yet</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Create your first bot to get started!</p>
          <Link
            href="/dashboard/bots/new"
            className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg font-semibold"
          >
            Create Your First Bot
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bots.map((bot: any) => (
            <div
              key={bot.id || bot._id}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1 border border-gray-100 dark:border-gray-700"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center shrink-0">
                      {getBotAvatar(bot) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={getBotAvatar(bot)!} alt="Bot avatar" className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-gray-400">🤖</span>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">{bot.name}</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
                    {bot.system_prompt?.substring(0, 120) || "No description"}
                    {bot.system_prompt && bot.system_prompt.length > 120 && "..."}
                  </p>
                </div>
                <div className="ml-4 p-2 bg-gradient-to-br from-purple-100 to-indigo-100 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-lg">
                  <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
              </div>
              
              {bot.languages && bot.languages.length > 0 && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {bot.languages.slice(0, 3).map((lang: string) => (
                      <span
                        key={lang}
                        className="text-xs bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/30 dark:to-indigo-900/30 text-purple-700 dark:text-purple-300 px-3 py-1 rounded-full font-medium border border-purple-100 dark:border-purple-800"
                      >
                        {LANGUAGE_NAMES[lang] || lang}
                      </span>
                    ))}
                    {bot.languages.length > 3 && (
                      <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-3 py-1 rounded-full">
                        +{bot.languages.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              )}
              
              <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-100 dark:border-gray-700">
                <Link
                  href={`/dashboard/bots/${bot.id || bot._id}/chat`}
                  className="flex-1 min-w-[90px] px-3 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all text-sm font-semibold text-center shadow-md hover:shadow-lg"
                >
                  Chat
                </Link>
                <Link
                  href={`/dashboard/bots/${bot.id || bot._id}/knowledge`}
                  className="flex-1 min-w-[90px] px-3 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all text-sm font-semibold text-center"
                >
                  Knowledge
                </Link>
                <Link
                  href={`/dashboard/bots/${bot.id || bot._id}/edit`}
                  className="px-3 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-sm font-semibold flex items-center justify-center gap-1"
                  title="Edit Bot"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Edit
                </Link>
                <Link
                  href={`/dashboard/bots/${bot.id || bot._id}/integrations`}
                  className="px-3 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all text-sm font-semibold flex items-center justify-center"
                  title="CRM Integrations"
                >
                  🔗
                </Link>
                <button
                  onClick={() => handleClone(bot.id || bot._id)}
                  disabled={cloning === (bot.id || bot._id) || deleting === (bot.id || bot._id)}
                  className="px-3 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm font-semibold"
                  title="Clone Bot"
                >
                  {cloning === (bot.id || bot._id) ? (
                    <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  )}
                </button>
                <button
                  onClick={() => handleDelete(bot.id || bot._id, bot.name)}
                  disabled={cloning === (bot.id || bot._id) || deleting === (bot.id || bot._id)}
                  className="px-3 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm font-semibold"
                  title="Delete Bot"
                >
                  {deleting === (bot.id || bot._id) ? (
                    <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
