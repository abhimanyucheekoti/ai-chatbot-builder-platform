"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import api from "@/services/api";

type WidgetTheme = {
  position: string;
  primaryColor: string;
  secondaryColor: string;
  headerTitle: string;
  headerSubtitle: string;
  placeholder: string;
  buttonText: string;
  widgetSize: string;
};

const PRESET_THEMES = [
  {
    name: "Purple Gradient",
    primaryColor: "#667eea",
    secondaryColor: "#764ba2",
  },
  {
    name: "Blue Ocean",
    primaryColor: "#4facfe",
    secondaryColor: "#00f2fe",
  },
  {
    name: "Green Nature",
    primaryColor: "#43e97b",
    secondaryColor: "#38f9d7",
  },
  {
    name: "Pink Sunset",
    primaryColor: "#fa709a",
    secondaryColor: "#fee140",
  },
  {
    name: "Orange Fire",
    primaryColor: "#ff6b6b",
    secondaryColor: "#ffa500",
  },
  {
    name: "Dark Professional",
    primaryColor: "#2d3748",
    secondaryColor: "#4a5568",
  },
];

export default function ThemePage() {
  const params = useParams();
  const botId = params.botId as string;
  const [botInfo, setBotInfo] = useState<any>(null);
  const [theme, setTheme] = useState<WidgetTheme>({
    position: "bottom-right",
    primaryColor: "#667eea",
    secondaryColor: "#764ba2",
    headerTitle: "Chat Assistant",
    headerSubtitle: "Online",
    placeholder: "Type your message...",
    buttonText: "Send",
    widgetSize: "medium",
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchBotInfo();
  }, [botId]);

  const fetchBotInfo = async () => {
    try {
      const res = await api.get(`/bots/${botId}`);
      setBotInfo(res.data);
      if (res.data.widget_theme) {
        setTheme({ ...theme, ...res.data.widget_theme });
      }
    } catch (err) {
      console.error("Failed to load bot info:", err);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await api.put(`/bots/${botId}`, { widget_theme: theme });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to save theme");
    } finally {
      setSaving(false);
    }
  };

  const applyPreset = (preset: typeof PRESET_THEMES[0]) => {
    setTheme({
      ...theme,
      primaryColor: preset.primaryColor,
      secondaryColor: preset.secondaryColor,
    });
  };

  const generateEmbedCode = () => {
    return `<script 
  src="http://localhost:3000/widget.js" 
  data-bot-id="${botId}"
  data-position="${theme.position}"
  data-color="${theme.primaryColor}"
  data-secondary-color="${theme.secondaryColor}"
  data-header-title="${theme.headerTitle}"
  data-header-subtitle="${theme.headerSubtitle}"
  data-placeholder="${theme.placeholder}"
  data-button-text="${theme.buttonText}"
  data-size="${theme.widgetSize}"
  data-api-url="http://localhost:8000"
></script>`;
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Widget Theme</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Customize the appearance of your chatbot widget
        </p>
      </div>

      {botInfo && (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-xl p-6 border border-purple-100 dark:border-purple-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{botInfo.name}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Bot ID: <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded">{botId}</code></p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Theme Customization */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 space-y-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Customize Theme</h2>

          {/* Position */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Position
            </label>
            <div className="grid grid-cols-2 gap-2">
              {["bottom-right", "bottom-left", "top-right", "top-left"].map((pos) => (
                <button
                  key={pos}
                  onClick={() => setTheme({ ...theme, position: pos })}
                  className={`px-4 py-2 rounded-lg border-2 transition-all ${
                    theme.position === pos
                      ? "border-purple-500 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
                      : "border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300"
                  }`}
                >
                  {pos.replace("-", " ")}
                </button>
              ))}
            </div>
          </div>

          {/* Preset Themes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Preset Themes
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PRESET_THEMES.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => applyPreset(preset)}
                  className="p-3 rounded-lg border-2 border-gray-200 dark:border-gray-600 hover:border-purple-500 transition-all"
                  title={preset.name}
                >
                  <div
                    className="w-full h-8 rounded"
                    style={{
                      background: `linear-gradient(135deg, ${preset.primaryColor}, ${preset.secondaryColor})`,
                    }}
                  />
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{preset.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Primary Color
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={theme.primaryColor}
                  onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                  className="w-16 h-10 rounded-lg border-2 border-gray-200 dark:border-gray-600 cursor-pointer"
                />
                <input
                  type="text"
                  value={theme.primaryColor}
                  onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                  className="flex-1 px-3 py-2 border-2 border-gray-200 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="#667eea"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Secondary Color
              </label>
              <div className="flex gap-2">
                <input
                  type="color"
                  value={theme.secondaryColor}
                  onChange={(e) => setTheme({ ...theme, secondaryColor: e.target.value })}
                  className="w-16 h-10 rounded-lg border-2 border-gray-200 dark:border-gray-600 cursor-pointer"
                />
                <input
                  type="text"
                  value={theme.secondaryColor}
                  onChange={(e) => setTheme({ ...theme, secondaryColor: e.target.value })}
                  className="flex-1 px-3 py-2 border-2 border-gray-200 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="#764ba2"
                />
              </div>
            </div>
          </div>

          {/* Widget Size */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Widget Size
            </label>
            <div className="grid grid-cols-3 gap-2">
              {["small", "medium", "large"].map((size) => (
                <button
                  key={size}
                  onClick={() => setTheme({ ...theme, widgetSize: size })}
                  className={`px-4 py-2 rounded-lg border-2 transition-all capitalize ${
                    theme.widgetSize === size
                      ? "border-purple-500 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
                      : "border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-gray-300"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Text Customization */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Header Title
              </label>
              <input
                type="text"
                value={theme.headerTitle}
                onChange={(e) => setTheme({ ...theme, headerTitle: e.target.value })}
                className="w-full px-3 py-2 border-2 border-gray-200 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Chat Assistant"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Header Subtitle
              </label>
              <input
                type="text"
                value={theme.headerSubtitle}
                onChange={(e) => setTheme({ ...theme, headerSubtitle: e.target.value })}
                className="w-full px-3 py-2 border-2 border-gray-200 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Online"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Input Placeholder
              </label>
              <input
                type="text"
                value={theme.placeholder}
                onChange={(e) => setTheme({ ...theme, placeholder: e.target.value })}
                className="w-full px-3 py-2 border-2 border-gray-200 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Type your message..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Send Button Text
              </label>
              <input
                type="text"
                value={theme.buttonText}
                onChange={(e) => setTheme({ ...theme, buttonText: e.target.value })}
                className="w-full px-3 py-2 border-2 border-gray-200 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Send"
              />
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl font-semibold"
          >
            {saving ? "Saving..." : saved ? "✓ Saved!" : "Save Theme"}
          </button>
        </div>

        {/* Preview & Embed Code */}
        <div className="space-y-6">
          {/* Live Preview */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Live Preview</h2>
            <div className="relative bg-gray-50 dark:bg-gray-900 rounded-lg p-8 h-96 overflow-hidden">
              <div
                className="absolute bottom-4 right-4 w-16 h-16 rounded-full shadow-lg flex items-center justify-center cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
                }}
              >
                <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
                  <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                </svg>
              </div>
              <div
                className="absolute bottom-24 right-4 w-80 h-96 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                style={{
                  background: "white",
                  display: theme.widgetSize === "small" ? "none" : "flex",
                }}
              >
                <div
                  className="p-4 text-white"
                  style={{
                    background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
                  }}
                >
                  <h3 className="font-semibold">{theme.headerTitle}</h3>
                  <p className="text-xs opacity-90">{theme.headerSubtitle}</p>
                </div>
                <div className="flex-1 bg-gray-50 p-4">
                  <div className="space-y-2">
                    <div className="bg-white rounded-lg p-2 text-sm">Bot message preview</div>
                    <div className="bg-white rounded-lg p-2 text-sm">User message preview</div>
                  </div>
                </div>
                <div className="p-4 border-t border-gray-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={theme.placeholder}
                      className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm"
                      disabled
                    />
                    <button
                      className="px-4 py-2 rounded-lg text-sm text-white"
                      style={{
                        background: `linear-gradient(135deg, ${theme.primaryColor}, ${theme.secondaryColor})`,
                      }}
                      disabled
                    >
                      {theme.buttonText}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Embed Code */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Embed Code</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Copy this code and paste it before the closing <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">&lt;/body&gt;</code> tag
            </p>
            <div className="relative">
              <pre className="bg-gray-900 dark:bg-gray-950 text-gray-100 p-4 rounded-lg overflow-x-auto text-xs">
                <code>{generateEmbedCode()}</code>
              </pre>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(generateEmbedCode());
                  alert("Embed code copied!");
                }}
                className="absolute top-2 right-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-semibold"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
