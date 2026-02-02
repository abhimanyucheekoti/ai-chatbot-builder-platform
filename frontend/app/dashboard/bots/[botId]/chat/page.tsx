"use client";
import ChatPreview from "@/components/chat/ChatPreview";

export default function ChatPage({ params }: { params: { botId: string } }) {
  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-4rem)]">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Chat with Bot</h1>
        <p className="text-gray-600 dark:text-gray-400">Have a conversation with your AI assistant</p>
      </div>
      <div className="h-[calc(100%-8rem)]">
        <ChatPreview botId={params.botId} />
      </div>
    </div>
  );
}
