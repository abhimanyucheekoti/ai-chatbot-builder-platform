"use client";
import { useEffect, useState } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";

type Integration = {
  id: string;
  bot_id: string;
  type: string;
  status: string;
  created_at: string;
};

export default function IntegrationsPage({ params }: { params: { botId: string } }) {
  const router = useRouter();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showHubSpot, setShowHubSpot] = useState(false);
  const [showSalesforce, setShowSalesforce] = useState(false);
  const [showZoho, setShowZoho] = useState(false);

  useEffect(() => {
    fetchIntegrations();
  }, [params.botId]);

  const fetchIntegrations = async () => {
    try {
      const res = await api.get(`/integrations/bot/${params.botId}`);
      setIntegrations(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || "Failed to load integrations");
    } finally {
      setLoading(false);
    }
  };

  const handleConnectHubSpot = async (accessToken: string, companyWebsite?: string) => {
    try {
      await api.post(`/integrations/hubspot/${params.botId}`, {
        access_token: accessToken,
        company_website: companyWebsite || undefined,
      });
      setShowHubSpot(false);
      fetchIntegrations();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to connect HubSpot");
    }
  };

  const handleConnectSalesforce = async (accessToken: string, instanceUrl: string) => {
    try {
      await api.post(`/integrations/salesforce/${params.botId}`, {
        access_token: accessToken,
        instance_url: instanceUrl,
      });
      setShowSalesforce(false);
      fetchIntegrations();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to connect Salesforce");
    }
  };

  const handleConnectZoho = async (accessToken: string, apiDomain: string) => {
    try {
      await api.post(`/integrations/zoho/${params.botId}`, {
        access_token: accessToken,
        api_domain: apiDomain,
      });
      setShowZoho(false);
      fetchIntegrations();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to connect Zoho");
    }
  };

  const handleDisconnect = async (integrationId: string) => {
    if (!confirm("Are you sure you want to disconnect this integration?")) return;

    try {
      await api.delete(`/integrations/${integrationId}`);
      fetchIntegrations();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to disconnect");
    }
  };

  const handleTest = async (integrationId: string) => {
    try {
      const res = await api.post(`/integrations/${integrationId}/test`);
      alert(`Connection status: ${res.data.status}`);
      fetchIntegrations();
    } catch (err: any) {
      alert(err.response?.data?.detail || "Failed to test connection");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-600"></div>
          <p className="mt-4 text-gray-600">Loading integrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">CRM Integrations</h1>
        <p className="text-gray-600 dark:text-gray-400">Connect your chatbot to CRM platforms to automatically sync leads and contacts</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* Available Integrations */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Available Integrations</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* HubSpot */}
          <IntegrationCard
            name="HubSpot"
            description="Sync contacts and deals automatically"
            icon="🟠"
            color="from-orange-500 to-red-500"
            onClick={() => setShowHubSpot(true)}
            connected={integrations.some((i) => i.type === "hubspot")}
          />

          {/* Salesforce */}
          <IntegrationCard
            name="Salesforce"
            description="Create leads and contacts in Salesforce"
            icon="🔵"
            color="from-blue-500 to-cyan-500"
            onClick={() => setShowSalesforce(true)}
            connected={integrations.some((i) => i.type === "salesforce")}
          />

          {/* Zoho */}
          <IntegrationCard
            name="Zoho CRM"
            description="Integrate with Zoho CRM platform"
            icon="🟣"
            color="from-purple-500 to-pink-500"
            onClick={() => setShowZoho(true)}
            connected={integrations.some((i) => i.type === "zoho")}
          />
        </div>
      </div>

      {/* Connected Integrations */}
      {integrations.length > 0 && (
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Connected Integrations</h2>
          <div className="space-y-4">
            {integrations.map((integration) => (
              <IntegrationItem
                key={integration.id}
                integration={integration}
                onDisconnect={handleDisconnect}
                onTest={handleTest}
              />
            ))}
          </div>
        </div>
      )}

      {/* Connection Modals */}
      {showHubSpot && (
        <HubSpotModal
          onClose={() => setShowHubSpot(false)}
          onConnect={handleConnectHubSpot}
        />
      )}

      {showSalesforce && (
        <SalesforceModal
          onClose={() => setShowSalesforce(false)}
          onConnect={handleConnectSalesforce}
        />
      )}

      {showZoho && (
        <ZohoModal
          onClose={() => setShowZoho(false)}
          onConnect={handleConnectZoho}
        />
      )}
    </div>
  );
}

function IntegrationCard({
  name,
  description,
  icon,
  color,
  onClick,
  connected,
}: {
  name: string;
  description: string;
  icon: string;
  color: string;
  onClick: () => void;
  connected: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-gray-100">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${color} flex items-center justify-center text-2xl shadow-lg`}>
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-lg text-gray-900">{name}</h3>
          {connected && (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
              Connected
            </span>
          )}
        </div>
      </div>
      <p className="text-gray-600 text-sm mb-4">{description}</p>
      <button
        onClick={onClick}
        className={`w-full px-4 py-2 rounded-xl font-semibold transition-all ${connected
            ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
            : `bg-gradient-to-r ${color} text-white hover:opacity-90`
          }`}
      >
        {connected ? "Reconnect" : "Connect"}
      </button>
    </div>
  );
}

function IntegrationItem({
  integration,
  onDisconnect,
  onTest,
}: {
  integration: Integration;
  onDisconnect: (id: string) => void;
  onTest: (id: string) => void;
}) {
  const getTypeName = (type: string) => {
    switch (type) {
      case "hubspot":
        return "HubSpot";
      case "salesforce":
        return "Salesforce";
      case "zoho":
        return "Zoho CRM";
      default:
        return type;
    }
  };

  return (
    <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-xl">
          {integration.type === "hubspot" && "🟠"}
          {integration.type === "salesforce" && "🔵"}
          {integration.type === "zoho" && "🟣"}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">{getTypeName(integration.type)}</h3>
          <p className="text-sm text-gray-500">
            Status:{" "}
            <span
              className={`font-medium ${integration.status === "connected" ? "text-green-600" : "text-red-600"
                }`}
            >
              {integration.status}
            </span>
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onTest(integration.id)}
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all text-sm font-semibold"
        >
          Test
        </button>
        <button
          onClick={() => onDisconnect(integration.id)}
          className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all text-sm font-semibold"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
}

function HubSpotModal({
  onClose,
  onConnect,
}: {
  onClose: () => void;
  onConnect: (token: string, companyWebsite?: string) => void;
}) {
  const [token, setToken] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <h3 className="text-2xl font-bold text-gray-900 mb-4">Connect HubSpot</h3>
        <p className="text-gray-600 text-sm mb-4">
          Enter your HubSpot Private App Access Token. You can create one in HubSpot Settings → Integrations → <strong>Legacy Apps</strong> (or use the new Developer Platform).
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <p className="text-xs text-blue-800">
            <strong>Note:</strong> HubSpot has moved private apps to "Legacy Apps". If you see a migration message, click "Go to Legacy Apps" or use the Developer Platform to create a new app.
          </p>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Access Token <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="HubSpot Access Token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Website <span className="text-gray-400 text-xs">(Optional)</span>
            </label>
            <input
              type="url"
              placeholder="https://yourcompany.com"
              value={companyWebsite}
              onChange={(e) => setCompanyWebsite(e.target.value)}
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Your company website URL (used when creating contacts)
            </p>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={() => onConnect(token, companyWebsite || undefined)}
            disabled={!token.trim()}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl hover:opacity-90 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Connect
          </button>
        </div>
      </div>
    </div>
  );
}

function SalesforceModal({
  onClose,
  onConnect,
}: {
  onClose: () => void;
  onConnect: (token: string, instanceUrl: string) => void;
}) {
  const [token, setToken] = useState("");
  const [instanceUrl, setInstanceUrl] = useState("");

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <h3 className="text-2xl font-bold text-gray-900 mb-4">Connect Salesforce</h3>
        <p className="text-gray-600 text-sm mb-4">
          Enter your Salesforce OAuth credentials. You can get these from your Salesforce Connected App.
        </p>
        <input
          type="text"
          placeholder="Access Token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <input
          type="text"
          placeholder="Instance URL (e.g., https://yourinstance.salesforce.com)"
          value={instanceUrl}
          onChange={(e) => setInstanceUrl(e.target.value)}
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={() => onConnect(token, instanceUrl)}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:opacity-90 font-semibold"
          >
            Connect
          </button>
        </div>
      </div>
    </div>
  );
}

function ZohoModal({
  onClose,
  onConnect,
}: {
  onClose: () => void;
  onConnect: (token: string, apiDomain: string) => void;
}) {
  const [token, setToken] = useState("");
  const [apiDomain, setApiDomain] = useState("www.zohoapis.com");

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
        <h3 className="text-2xl font-bold text-gray-900 mb-4">Connect Zoho CRM</h3>
        <p className="text-gray-600 text-sm mb-4">
          Enter your Zoho OAuth Access Token and API domain. You can get these from Zoho Developer Console.
        </p>
        <input
          type="text"
          placeholder="Access Token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <input
          type="text"
          placeholder="API Domain (default: www.zohoapis.com)"
          value={apiDomain}
          onChange={(e) => setApiDomain(e.target.value)}
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={() => onConnect(token, apiDomain)}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:opacity-90 font-semibold"
          >
            Connect
          </button>
        </div>
      </div>
    </div>
  );
}
