"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import api from "@/services/api";

export default function EmbedPage() {
  const params = useParams();
  const botId = params.botId as string;
  const [botInfo, setBotInfo] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchBotInfo();
  }, [botId]);

  const fetchBotInfo = async () => {
    try {
      const res = await api.get(`/bots/${botId}`);
      setBotInfo(res.data);
    } catch (err) {
      console.error("Failed to load bot info:", err);
    }
  };

  const embedCode = `<script 
  src="http://localhost:3000/widget.js" 
  data-bot-id="${botId}"
  data-position="bottom-right"
  data-color="#667eea"
  data-api-url="http://localhost:8000"
></script>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Embed Chatbot</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Add this chatbot to your website and integrate with HubSpot
        </p>
      </div>

      {/* Bot Info */}
      {botInfo && (
        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/30 dark:to-indigo-900/30 rounded-xl p-6 border border-purple-100 dark:border-purple-800">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{botInfo.name}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">Bot ID: <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded">{botId}</code></p>
        </div>
      )}

      {/* Integration Steps */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Integration Steps</h2>
        
        <div className="space-y-6">
          <div className="border-l-4 border-purple-500 pl-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Step 1: Connect HubSpot</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
              Go to <a href={`/dashboard/bots/${botId}/integrations`} className="text-purple-600 dark:text-purple-400 hover:underline">Integrations</a> and connect your HubSpot account.
            </p>
            <p className="text-gray-500 dark:text-gray-500 text-xs">
              The chatbot will automatically sync leads to HubSpot when users provide their email.
            </p>
          </div>

          <div className="border-l-4 border-blue-500 pl-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Step 2: Customize Theme</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
              Go to <a href={`/dashboard/bots/${botId}/theme`} className="text-blue-600 dark:text-blue-400 hover:underline">Theme Customization</a> to personalize your widget appearance.
            </p>
          </div>

          <div className="border-l-4 border-green-500 pl-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Step 3: Copy Embed Code</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-3">
              Copy the code below and paste it before the closing <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">&lt;/body&gt;</code> tag of your HTML.
            </p>
            
            <div className="relative">
              <pre className="bg-gray-900 dark:bg-gray-950 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{embedCode}</code>
              </pre>
              <button
                onClick={copyToClipboard}
                className="absolute top-2 right-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-semibold"
              >
                {copied ? "✓ Copied!" : "Copy Code"}
              </button>
            </div>
          </div>

          <div className="border-l-4 border-yellow-500 pl-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Step 4: Production Setup</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-2">
              For production, update the URLs in the embed code:
            </p>
            <pre className="bg-gray-900 dark:bg-gray-950 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm mt-2">
              <code>{`<script 
  src="https://your-domain.com/widget.js" 
  data-bot-id="${botId}"
  data-api-url="https://api.your-domain.com"
></script>`}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">How It Works</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="p-4 bg-purple-50 dark:bg-purple-900/30 rounded-lg">
            <h3 className="font-semibold text-purple-900 dark:text-purple-300 mb-2">🤖 Chatbot Widget</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Visitors can chat with your AI assistant directly on your website. The widget appears as a floating button.
            </p>
          </div>
          <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
            <h3 className="font-semibold text-blue-900 dark:text-blue-300 mb-2">📊 HubSpot Sync</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              When users provide their email or show interest, contacts are automatically created in HubSpot.
            </p>
          </div>
          <div className="p-4 bg-green-50 dark:bg-green-900/30 rounded-lg">
            <h3 className="font-semibold text-green-900 dark:text-green-300 mb-2">📚 Knowledge Base</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              The bot uses your uploaded knowledge (PDFs, URLs, text) to answer questions accurately.
            </p>
          </div>
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg">
            <h3 className="font-semibold text-yellow-900 dark:text-yellow-300 mb-2">🎯 Lead Detection</h3>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Automatically detects emails, phone numbers, and sales keywords to capture leads.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="flex flex-wrap gap-4">
        <a
          href={`/dashboard/bots/${botId}/theme`}
          className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-colors font-semibold shadow-lg"
        >
          🎨 Customize Theme →
        </a>
        <a
          href={`/dashboard/bots/${botId}/integrations`}
          className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-semibold"
        >
          Configure HubSpot →
        </a>
        <a
          href={`/dashboard/bots/${botId}/knowledge`}
          className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-semibold"
        >
          Manage Knowledge →
        </a>
        <a
          href={`/dashboard/bots/${botId}/chat`}
          className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-semibold"
        >
          Test Chat →
        </a>
      </div>
    </div>
  );
}
