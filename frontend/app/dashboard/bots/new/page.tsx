"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/services/api";
import { BOT_TEMPLATES } from "@/lib/botTemplates";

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

export default function NewBotPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [languages, setLanguages] = useState<string[]>([]);
  const [systemPrompt, setSystemPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatingPrompt, setGeneratingPrompt] = useState(false);
  const [error, setError] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);

  const applyTemplate = (templateId: string) => {
    const t = BOT_TEMPLATES.find((x) => x.id === templateId);
    if (!t) return;
    setSelectedTemplateId(t.id);
    setName(t.defaultName);
    setDescription(t.defaultDescription);
    setSystemPrompt(t.defaultSystemPrompt);
    setLanguages(t.defaultLanguages);
    setError("");
  };

  const generatePrompt = async () => {
    if (!description.trim()) {
      setError("Please provide a description first");
      return;
    }

    setGeneratingPrompt(true);
    setError("");

    try {
      const res = await api.post("/bots/generate-prompt", { description });
      if (res.data.prompt) {
        setSystemPrompt(res.data.prompt);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to generate prompt");
    } finally {
      setGeneratingPrompt(false);
    }
  };

  const handleLanguageToggle = (langCode: string) => {
    setLanguages((prev) =>
      prev.includes(langCode)
        ? prev.filter((l) => l !== langCode)
        : [...prev, langCode]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError("Bot name is required");
      return;
    }

    if (!systemPrompt.trim() && !description.trim()) {
      setError("Please provide either a description or system prompt");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload: any = {
        name,
        languages: languages.length > 0 ? languages : ["en"],
      };

      // If description is provided but no system prompt, generate it
      if (description.trim() && !systemPrompt.trim()) {
        try {
          const promptRes = await api.post("/bots/generate-prompt", { description });
          payload.system_prompt = promptRes.data.prompt || description;
        } catch {
          // Fallback to description if generation fails
          payload.system_prompt = description;
        }
      } else if (systemPrompt.trim()) {
        payload.system_prompt = systemPrompt;
      }

      await api.post("/bots", payload);
      router.push("/dashboard/bots");
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to create bot");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Create New Bot</h1>
        <p className="text-gray-600">Build your AI chatbot with custom prompts and multilingual support</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Templates */}
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Bot Templates</h2>
              <p className="text-sm text-gray-600">
                Pick a template to auto-fill a great starting prompt (you can edit everything).
              </p>
            </div>
            {selectedTemplateId && (
              <button
                type="button"
                onClick={() => setSelectedTemplateId(null)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all text-sm font-semibold"
                disabled={loading || generatingPrompt}
              >
                Clear
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BOT_TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => applyTemplate(t.id)}
                disabled={loading || generatingPrompt}
                className={`text-left p-4 rounded-xl border-2 transition-all hover:shadow-md ${
                  selectedTemplateId === t.id
                    ? "border-purple-500 bg-purple-50"
                    : "border-gray-200 bg-white hover:border-purple-300"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900">{t.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{t.description}</p>
                  </div>
                  {selectedTemplateId === t.id && (
                    <span className="text-xs font-semibold text-purple-700 bg-purple-100 px-2 py-1 rounded-full">
                      Selected
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>

          {selectedTemplateId && (
            <p className="text-xs text-gray-500 mt-4">
              Template applied: <span className="font-semibold">{selectedTemplateId}</span>
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Bot Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            placeholder="e.g., Customer Support Bot"
            required
            disabled={loading}
          />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
            placeholder="Describe what your bot should do, its purpose, and how it should behave..."
            rows={4}
            disabled={loading || generatingPrompt}
          />
          <button
            type="button"
            onClick={generatePrompt}
            disabled={!description.trim() || generatingPrompt || loading}
            className="mt-3 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold transition-all shadow-md"
          >
            {generatingPrompt ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generating...
              </span>
            ) : (
              "✨ Generate System Prompt"
            )}
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            System Prompt
          </label>
          <textarea
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
            placeholder="The system prompt will be auto-generated from description, or you can write your own..."
            rows={6}
            disabled={loading}
          />
          <p className="text-xs text-gray-500 mt-2">
            This defines how your bot behaves and responds to users
          </p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <label className="block text-sm font-semibold text-gray-700 mb-4">
            Supported Languages
          </label>
          <div className="border-2 border-gray-200 rounded-xl p-4 bg-gray-50">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <label
                  key={lang.code}
                  className={`flex items-center space-x-2 cursor-pointer p-3 rounded-lg transition-all ${
                    languages.includes(lang.code)
                      ? "bg-gradient-to-r from-purple-100 to-indigo-100 border-2 border-purple-300"
                      : "bg-white border-2 border-gray-200 hover:border-purple-300"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={languages.includes(lang.code)}
                    onChange={() => handleLanguageToggle(lang.code)}
                    disabled={loading}
                    className="rounded w-4 h-4 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-lg">{lang.flag}</span>
                  <span className="text-sm font-medium text-gray-700">{lang.name}</span>
                </label>
              ))}
            </div>
            {languages.length === 0 && (
              <p className="text-xs text-gray-500 mt-4 text-center">
                No languages selected. English will be used by default.
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading || generatingPrompt}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
          >
            {loading ? "Creating..." : "Create Bot"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            disabled={loading || generatingPrompt}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 disabled:opacity-50 transition-all font-semibold"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
