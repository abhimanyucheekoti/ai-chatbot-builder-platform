"use client";
import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/services/api";

const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English", flag: "🇬🇧" },
  { code: "es", name: "Spanish", flag: "🇪🇸" },
  { code: "fr", name: "French", flag: "🇫🇷" },
  { code: "de", name: "German", flag: "🇩🇪" },
  { code: "it", name: "Italian", flag: "🇮🇹" },
  { code: "pt", name: "Portuguese", flag: "🇵🇹" },
  { code: "ru", name: "Russian", flag: "🇷🇺" },
  { code: "ja", name: "Japanese", flag: "🇯🇵" },
  { code: "ko", name: "Korean", flag: "🇰🇷" },
  { code: "zh", name: "Chinese", flag: "🇨🇳" },
  { code: "ar", name: "Arabic", flag: "🇸🇦" },
  { code: "hi", name: "Hindi", flag: "🇮🇳" },
];

export default function EditBotPage() {
  const router = useRouter();
  const params = useParams();
  const botId = params.botId as string;

  const [name, setName] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [brandPrimary, setBrandPrimary] = useState("#667eea");
  const [brandSecondary, setBrandSecondary] = useState("#764ba2");
  const [brandAccent, setBrandAccent] = useState("#22c55e");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBot = async () => {
      try {
        const res = await api.get(`/bots/${botId}`);
        setName(res.data.name || "");
        setSystemPrompt(res.data.system_prompt || "");
        setLanguages(res.data.languages && res.data.languages.length > 0 ? res.data.languages : ["en"]);
        setAvatarUrl(res.data.avatar_url || "");
        setBrandPrimary(res.data.brand?.primaryColor || "#667eea");
        setBrandSecondary(res.data.brand?.secondaryColor || "#764ba2");
        setBrandAccent(res.data.brand?.accentColor || "#22c55e");
      } catch (err: any) {
        setError(err.response?.data?.detail || "Failed to load bot");
      } finally {
        setLoading(false);
      }
    };

    fetchBot();
  }, [botId]);

  const handleLanguageToggle = (langCode: string) => {
    setLanguages((prev) =>
      prev.includes(langCode) ? prev.filter((l) => l !== langCode) : [...prev, langCode]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError("Bot name is required");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload: any = {
        name,
        languages: languages.length > 0 ? languages : ["en"],
        system_prompt: systemPrompt,
        avatar_url: avatarUrl.trim() || null,
        brand: {
          primaryColor: brandPrimary,
          secondaryColor: brandSecondary,
          accentColor: brandAccent,
        },
      };

      await api.put(`/bots/${botId}`, payload);
      router.push("/dashboard/bots");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to update bot");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600 dark:border-purple-400"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading bot...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Edit Bot</h1>
        <p className="text-gray-600 dark:text-gray-400">Update your bot&apos;s name, behavior, and supported languages</p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Branding</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                Avatar URL
              </label>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 flex items-center justify-center">
                  {avatarUrl.trim() ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={avatarUrl} alt="Bot avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-gray-400 text-sm">🤖</span>
                  )}
                </div>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="flex-1 border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-900 dark:text-white transition-all"
                  placeholder="https://.../avatar.png"
                  disabled={saving}
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                Tip: use a square image (e.g. 256×256). This is used in dashboard + chat header.
              </p>
            </div>

            <BrandColorPicker label="Primary" value={brandPrimary} onChange={setBrandPrimary} disabled={saving} />
            <BrandColorPicker label="Secondary" value={brandSecondary} onChange={setBrandSecondary} disabled={saving} />
            <BrandColorPicker label="Accent" value={brandAccent} onChange={setBrandAccent} disabled={saving} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            Bot Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-900 dark:text-white transition-all"
            placeholder="e.g., Customer Support Bot"
            required
            disabled={saving}
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
            System Prompt
          </label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            className="w-full border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-900 dark:text-white transition-all resize-none"
            placeholder="Update how your bot should behave and respond..."
            rows={6}
            disabled={saving}
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
            This controls your bot&apos;s behavior. Changes apply immediately for new conversations.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-4">
            Supported Languages
          </label>
          <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50 dark:bg-gray-900">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <label
                  key={lang.code}
                  className={`flex items-center space-x-2 cursor-pointer p-3 rounded-lg transition-all ${
                    languages.includes(lang.code)
                      ? "bg-gradient-to-r from-purple-100 to-indigo-100 dark:from-purple-900/40 dark:to-indigo-900/40 border-2 border-purple-300 dark:border-purple-600"
                      : "bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-500"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={languages.includes(lang.code)}
                    onChange={() => handleLanguageToggle(lang.code)}
                    disabled={saving}
                    className="rounded w-4 h-4 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-lg">{lang.flag}</span>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{lang.name}</span>
                </label>
              ))}
            </div>
            {languages.length === 0 && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 text-center">
                No languages selected. English will be used by default.
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            disabled={saving}
            className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 transition-all font-semibold"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

function BrandColorPicker({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
}) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
        {label} Color
      </label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-12 h-12 rounded-lg border border-gray-200 dark:border-gray-600 bg-transparent cursor-pointer"
          disabled={disabled}
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 border-2 border-gray-200 dark:border-gray-600 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-900 dark:text-white transition-all"
          placeholder="#667eea"
          disabled={disabled}
        />
      </div>
    </div>
  );
}
