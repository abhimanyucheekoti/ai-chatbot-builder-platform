/**
 * AI Chatbot Widget - Embeddable Chatbot Script
 * Usage: Add this script to your website and initialize with your bot_id
 */

(function() {
  'use strict';

  // Configuration
  const API_BASE_URL = 'http://localhost:8000';
  const WIDGET_VERSION = '1.0.0';

  // Generate unique session ID
  function generateSessionId() {
    return 'session_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  // Size configurations
  const SIZE_CONFIG = {
    small: { width: '320px', height: '500px' },
    medium: { width: '380px', height: '600px' },
    large: { width: '450px', height: '700px' }
  };

  // Chatbot Widget Class
  class ChatbotWidget {
    constructor(botId, options = {}) {
      this.botId = botId;
      this.sessionId = this.getOrCreateSessionId();
      this.apiUrl = options.apiUrl || API_BASE_URL;
      this.position = options.position || 'bottom-right';
      this.primaryColor = options.primaryColor || '#667eea';
      this.secondaryColor = options.secondaryColor || '#764ba2';
      this.headerTitle = options.headerTitle || 'Chat Assistant';
      this.headerSubtitle = options.headerSubtitle || 'Online';
      this.placeholder = options.placeholder || 'Type your message...';
      this.buttonText = options.buttonText || 'Send';
      this.widgetSize = options.widgetSize || 'medium';
      this.messages = [];
      this.isOpen = false;
      this.isLoading = false;
      
      this.init();
    }

    getOrCreateSessionId() {
      const storageKey = `chatbot_session_${this.botId}`;
      let sessionId = localStorage.getItem(storageKey);
      if (!sessionId) {
        sessionId = generateSessionId();
        localStorage.setItem(storageKey, sessionId);
      }
      return sessionId;
    }

    init() {
      this.createWidget();
      this.loadHistory();
    }

    getSizeConfig() {
      return SIZE_CONFIG[this.widgetSize] || SIZE_CONFIG.medium;
    }

    createWidget() {
      const sizeConfig = this.getSizeConfig();
      
      // Create container
      const container = document.createElement('div');
      container.id = 'ai-chatbot-widget';
      container.innerHTML = `
        <div class="chatbot-toggle" style="
          position: fixed;
          ${this.position.includes('right') ? 'right: 20px;' : 'left: 20px;'}
          ${this.position.includes('bottom') ? 'bottom: 20px;' : 'top: 20px;'}
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, ${this.primaryColor}, ${this.secondaryColor});
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10000;
          transition: transform 0.2s;
        ">
          <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
          </svg>
        </div>
        <div class="chatbot-window" style="
          position: fixed;
          ${this.position.includes('right') ? 'right: 20px;' : 'left: 20px;'}
          ${this.position.includes('bottom') ? 'bottom: 90px;' : 'top: 90px;'}
          width: ${sizeConfig.width};
          height: ${sizeConfig.height};
          background: white;
          border-radius: 16px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.2);
          display: none;
          flex-direction: column;
          z-index: 10001;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        ">
          <div class="chatbot-header" style="
            background: linear-gradient(135deg, ${this.primaryColor}, ${this.secondaryColor});
            color: white;
            padding: 16px 20px;
            border-radius: 16px 16px 0 0;
            display: flex;
            justify-content: space-between;
            align-items: center;
          ">
            <div>
              <h3 style="margin: 0; font-size: 18px; font-weight: 600;">${this.headerTitle}</h3>
              <p style="margin: 4px 0 0 0; font-size: 12px; opacity: 0.9;">${this.headerSubtitle}</p>
            </div>
            <button class="chatbot-close" style="
              background: rgba(255,255,255,0.2);
              border: none;
              color: white;
              width: 32px;
              height: 32px;
              border-radius: 50%;
              cursor: pointer;
              font-size: 20px;
              display: flex;
              align-items: center;
              justify-content: center;
            ">×</button>
          </div>
          <div class="chatbot-messages" style="
            flex: 1;
            overflow-y: auto;
            padding: 20px;
            background: #f9fafb;
          "></div>
          <div class="chatbot-input-container" style="
            padding: 16px;
            border-top: 1px solid #e5e7eb;
            background: white;
            border-radius: 0 0 16px 16px;
          ">
            <div style="display: flex; gap: 8px;">
              <input type="text" class="chatbot-input" placeholder="${this.placeholder}" style="
                flex: 1;
                padding: 12px 16px;
                border: 2px solid #e5e7eb;
                border-radius: 24px;
                outline: none;
                font-size: 14px;
              ">
              <button class="chatbot-send" style="
                width: 44px;
                height: 44px;
                background: linear-gradient(135deg, ${this.primaryColor}, ${this.secondaryColor});
                border: none;
                border-radius: 50%;
                color: white;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: 600;
              ">${this.buttonText}</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(container);

      // Event listeners
      const toggle = container.querySelector('.chatbot-toggle');
      const closeBtn = container.querySelector('.chatbot-close');
      const sendBtn = container.querySelector('.chatbot-send');
      const input = container.querySelector('.chatbot-input');
      const window = container.querySelector('.chatbot-window');

      toggle.addEventListener('click', () => this.toggle());
      closeBtn.addEventListener('click', () => this.toggle());
      sendBtn.addEventListener('click', () => this.sendMessage());
      input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });

      this.container = container;
      this.window = window;
      this.messagesContainer = container.querySelector('.chatbot-messages');
      this.input = input;
    }

    toggle() {
      this.isOpen = !this.isOpen;
      if (this.window) {
        this.window.style.display = this.isOpen ? 'flex' : 'none';
      }
      if (this.isOpen && this.input) {
        this.input.focus();
      }
    }

    async sendMessage() {
      const message = this.input.value.trim();
      if (!message || this.isLoading) return;

      // Add user message
      this.addMessage('user', message);
      this.input.value = '';
      this.isLoading = true;

      try {
        const response = await fetch(`${this.apiUrl}/public/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            bot_id: this.botId,
            message: message,
            session_id: this.sessionId
          })
        });

        if (!response.ok) {
          throw new Error('Failed to get response');
        }

        const data = await response.json();
        this.addMessage('assistant', data.reply);
      } catch (error) {
        this.addMessage('assistant', 'Sorry, I encountered an error. Please try again.');
        console.error('Chatbot error:', error);
      } finally {
        this.isLoading = false;
      }
    }

    addMessage(role, content) {
      const messageDiv = document.createElement('div');
      messageDiv.style.cssText = `
        margin-bottom: 16px;
        display: flex;
        ${role === 'user' ? 'justify-content: flex-end;' : 'justify-content: flex-start;'}
      `;

      const bubble = document.createElement('div');
      bubble.style.cssText = `
        max-width: 75%;
        padding: 12px 16px;
        border-radius: 18px;
        font-size: 14px;
        line-height: 1.5;
        ${role === 'user' 
          ? `background: linear-gradient(135deg, ${this.primaryColor}, ${this.secondaryColor}); color: white; border-bottom-right-radius: 4px;`
          : 'background: white; color: #1f2937; border-bottom-left-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,0.1);'
        }
      `;
      bubble.textContent = content;

      messageDiv.appendChild(bubble);
      this.messagesContainer.appendChild(messageDiv);
      this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;

      // Save to history
      this.messages.push({ role, content });
      this.saveHistory();
    }

    async loadHistory() {
      // Load chat history from API if needed
      // For now, start fresh each session
    }

    saveHistory() {
      const storageKey = `chatbot_history_${this.botId}_${this.sessionId}`;
      localStorage.setItem(storageKey, JSON.stringify(this.messages));
    }
  }

  // Initialize widget when script loads
  window.initChatbot = function(botId, options) {
    return new ChatbotWidget(botId, options);
  };

  // Auto-initialize if data attributes are present
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      const script = document.querySelector('script[data-bot-id]');
      if (script) {
        const botId = script.getAttribute('data-bot-id');
        const sizeConfig = SIZE_CONFIG[script.getAttribute('data-size') || 'medium'] || SIZE_CONFIG.medium;
        const options = {
          position: script.getAttribute('data-position') || 'bottom-right',
          primaryColor: script.getAttribute('data-color') || '#667eea',
          secondaryColor: script.getAttribute('data-secondary-color') || '#764ba2',
          headerTitle: script.getAttribute('data-header-title') || 'Chat Assistant',
          headerSubtitle: script.getAttribute('data-header-subtitle') || 'Online',
          placeholder: script.getAttribute('data-placeholder') || 'Type your message...',
          buttonText: script.getAttribute('data-button-text') || 'Send',
          widgetSize: script.getAttribute('data-size') || 'medium',
          apiUrl: script.getAttribute('data-api-url') || API_BASE_URL
        };
        window.chatbot = new ChatbotWidget(botId, options);
      }
    });
  } else {
    const script = document.querySelector('script[data-bot-id]');
    if (script) {
      const botId = script.getAttribute('data-bot-id');
      const options = {
        position: script.getAttribute('data-position') || 'bottom-right',
        primaryColor: script.getAttribute('data-color') || '#667eea',
        secondaryColor: script.getAttribute('data-secondary-color') || '#764ba2',
        headerTitle: script.getAttribute('data-header-title') || 'Chat Assistant',
        headerSubtitle: script.getAttribute('data-header-subtitle') || 'Online',
        placeholder: script.getAttribute('data-placeholder') || 'Type your message...',
        buttonText: script.getAttribute('data-button-text') || 'Send',
        widgetSize: script.getAttribute('data-size') || 'medium',
        apiUrl: script.getAttribute('data-api-url') || API_BASE_URL
      };
      window.chatbot = new ChatbotWidget(botId, options);
    }
  }
})();
