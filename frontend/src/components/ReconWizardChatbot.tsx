import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';

// Interface for chatbot messages
interface ChatMessage {
  id: number;
  text: string;
  isUser: boolean;
  timestamp: string;
}

// Interface for API response
interface ChatResponse {
  status: 'success' | 'error';
  data?: {
    response?: string;
    model?: string;
  };
  message?: string;
}

// Props for the chatbot component
interface ReconWizardChatbotProps {
  apiEndpoint?: string;
  className?: string;
}

const ReconWizardChatbot: React.FC<ReconWizardChatbotProps> = ({
  apiEndpoint = 'http://localhost:3001/api/chat',
  className = '',
}) => {
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 0,
      text: "👋 Hello! I'm ReconWizard AI Assistant. Ask me anything about OSINT reconnaissance, vulnerability scanning, or security best practices!",
      isUser: false,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const handleChatSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!chatInput.trim() || loading) return;

    const newUserMessage: ChatMessage = {
      id: Date.now(),
      text: chatInput,
      isUser: true,
      timestamp: new Date().toLocaleTimeString(),
    };

    setChatMessages((prev) => [...prev, newUserMessage]);
    setChatInput('');
    setLoading(true);

    try {
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: chatInput }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data: ChatResponse = await response.json();
      
      if (data.status === 'success' && data.data?.response) {
        const botResponse: ChatMessage = {
          id: Date.now() + 1,
          text: data.data.response,
          isUser: false,
          timestamp: new Date().toLocaleTimeString(),
        };
        setChatMessages((prev) => [...prev, botResponse]);
      } else {
        throw new Error(data.message || 'Failed to get a response');
      }
    } catch (error) {
      console.error('Chat request error:', error);
      const errorResponse: ChatMessage = {
        id: Date.now() + 1,
        text: `⚠️ ${error instanceof Error ? error.message : 'Network error. Please check if the backend is running.'}`,
        isUser: false,
        timestamp: new Date().toLocaleTimeString(),
      };
      setChatMessages((prev) => [...prev, errorResponse]);
    } finally {
      setLoading(false);
    }
  };

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);

  return (
    <div className={`w-full ${className}`}>
      <div className="bg-black/40 border border-primary/20 rounded-lg shadow-2xl shadow-primary/10 backdrop-blur-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary/20 to-primary/10 border-b border-primary/20 p-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/20 rounded-lg border border-primary/30">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-white font-bold text-xl">ReconWizard AI Assistant</h3>
              <p className="text-sm text-gray-400">Your intelligent security companion</p>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div
          ref={chatScrollRef}
          className="h-[500px] overflow-y-auto p-6 space-y-4 bg-black/20"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#00ff41 transparent',
          }}
        >
          {chatMessages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'} animate-fade-in-up`}
            >
              <div className={`flex items-start space-x-2 max-w-[85%]`}>
                {!message.isUser && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-primary" />
                  </div>
                )}
                <div
                  className={`rounded-lg p-3 ${
                    message.isUser
                      ? 'bg-primary/20 text-white border border-primary/30'
                      : 'bg-gray-800/50 text-gray-200 border border-gray-700/50'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
                  <span className="text-xs text-gray-500 mt-1 block">
                    {message.timestamp}
                  </span>
                </div>
                {message.isUser && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                )}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start animate-fade-in-up">
              <div className="flex items-start space-x-2 max-w-[85%]">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-gray-800/50 border border-gray-700/50 rounded-lg p-3">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suggested Questions (only show when chat is empty or has just welcome message) */}
        {chatMessages.length <= 1 && (
          <div className="px-6 pb-4 space-y-3">
            <p className="text-xs text-gray-400 uppercase tracking-wider">Quick Questions:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <button
                onClick={() => setChatInput("What is OSINT?")}
                className="text-left px-4 py-2 bg-primary/10 border border-primary/20 rounded-lg text-sm text-gray-300 hover:bg-primary/20 hover:border-primary/30 transition-all"
              >
                💡 What is OSINT?
              </button>
              <button
                onClick={() => setChatInput("How do I use Shodan?")}
                className="text-left px-4 py-2 bg-primary/10 border border-primary/20 rounded-lg text-sm text-gray-300 hover:bg-primary/20 hover:border-primary/30 transition-all"
              >
                🛰️ How do I use Shodan?
              </button>
              <button
                onClick={() => setChatInput("What are security best practices?")}
                className="text-left px-4 py-2 bg-primary/10 border border-primary/20 rounded-lg text-sm text-gray-300 hover:bg-primary/20 hover:border-primary/30 transition-all"
              >
                ✅ Security best practices
              </button>
              <button
                onClick={() => setChatInput("How do I get started?")}
                className="text-left px-4 py-2 bg-primary/10 border border-primary/20 rounded-lg text-sm text-gray-300 hover:bg-primary/20 hover:border-primary/30 transition-all"
              >
                🚀 How do I get started?
              </button>
            </div>
          </div>
        )}

        {/* Input Form */}
        <div className="border-t border-primary/20 p-6 bg-black/40">
          <form onSubmit={handleChatSubmit} className="flex space-x-3">
            <input
              type="text"
              placeholder="Ask about OSINT, scans, or security..."
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              disabled={loading}
              className="flex-1 px-4 py-3 bg-gray-900/50 border border-primary/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !chatInput.trim()}
              className="px-6 py-3 bg-primary text-black font-bold rounded-lg hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary/30 hover:shadow-primary/50 flex items-center space-x-2"
            >
              <Send className="w-5 h-5" />
              <span>{loading ? 'Sending...' : 'Send'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ReconWizardChatbot;
