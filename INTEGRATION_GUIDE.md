# HubSpot Integration Guide

This guide will help you integrate your AI Chatbot with HubSpot CRM and embed it on your website.

## Table of Contents
1. [Setting Up HubSpot Integration](#setting-up-hubspot-integration)
2. [Embedding Chatbot on Your Website](#embedding-chatbot-on-your-website)
3. [How Lead Capture Works](#how-lead-capture-works)
4. [Troubleshooting](#troubleshooting)

---

## Setting Up HubSpot Integration

### Step 1: Create HubSpot Private App

1. **Log in to HubSpot**
   - Go to https://app.hubspot.com
   - Navigate to **Settings** (gear icon in top right)
   - Go to **Integrations** → **Legacy Apps** (or **Private Apps**)
   - **Note**: HubSpot has moved private apps to "Legacy Apps". If you see a migration message:
     - Click **"Go to Legacy Apps"** to access existing private apps
     - Or use the new **Developer Platform** → **Create app** for new setups

2. **Create New Private App**
   - In **Legacy Apps**: Click **"Create a private app"**
   - In **Developer Platform**: Click **"Create app"**
   - Give it a name (e.g., "Chatbot Integration")
   - Click **"Create app"** (Legacy) or **"Save"** (Developer Platform)

3. **Configure Permissions**
   - Go to the **"Scopes"** tab (Legacy) or **"Permissions"** tab (Developer Platform)
   - Enable the following scopes:
     - `crm.objects.contacts.write` - Create and update contacts
     - `crm.objects.contacts.read` - Read contact information
     - `crm.objects.deals.write` - Create deals (optional)
   - Click **"Save"**

4. **Get Access Token**
   - Go to the **"Overview"** tab
   - Click **"Show token"** under "Access token"
   - **Copy the token** (starts with `pat-na1-...` or `pat-eu1-...`)
   - **Important**: Save this token immediately - you won't be able to see it again!

### Step 2: Connect HubSpot in Chatbot Dashboard

1. **Log in to Chatbot Dashboard**
   - Go to http://localhost:3000
   - Log in with your credentials

2. **Navigate to Bot Integrations**
   - Go to **"Bots"** from the sidebar
   - Click on the bot you want to connect
   - Click the **🔗 (link icon)** button on the bot card
   - Or go to: `/dashboard/bots/YOUR_BOT_ID/integrations`

3. **Connect HubSpot**
   - Click **"Connect"** on the HubSpot card
   - Paste your HubSpot Access Token
   - Click **"Connect"**
   - You should see "HubSpot connected" message

### Step 3: Verify Connection

- Click **"Test"** button next to the HubSpot integration
- Status should show **"connected"**

---

## Embedding Chatbot on Your Website

### Method 1: Simple Script Tag (Recommended)

Add this code before the closing `</body>` tag of your HTML:

```html
<script 
  src="http://localhost:3000/widget.js" 
  data-bot-id="YOUR_BOT_ID"
  data-position="bottom-right"
  data-color="#667eea"
  data-api-url="http://localhost:8000"
></script>
```

**Replace `YOUR_BOT_ID`** with your actual bot ID (found in the dashboard URL).

### Method 2: Programmatic Initialization

```html
<script src="http://localhost:3000/widget.js"></script>
<script>
  // Initialize chatbot
  window.chatbot = window.initChatbot('YOUR_BOT_ID', {
    position: 'bottom-right',
    primaryColor: '#667eea',
    apiUrl: 'http://localhost:8000'
  });
</script>
```

### Configuration Options

| Attribute | Description | Default |
|-----------|-------------|---------|
| `data-bot-id` | Your bot's unique ID (required) | - |
| `data-position` | Widget position: `bottom-right`, `bottom-left`, `top-right`, `top-left` | `bottom-right` |
| `data-color` | Primary color (hex code) | `#667eea` |
| `data-api-url` | Backend API URL | `http://localhost:8000` |

### Production Setup

For production, update the URLs:

```html
<script 
  src="https://your-domain.com/widget.js" 
  data-bot-id="YOUR_BOT_ID"
  data-api-url="https://api.your-domain.com"
></script>
```

---

## How Lead Capture Works

### Automatic Lead Detection

The chatbot automatically detects leads when users:

1. **Provide Email Address**
   - Example: "My email is john@example.com"
   - The bot extracts the email and creates a HubSpot contact

2. **Use Sales Keywords**
   - Phrases like: "contact me", "demo", "pricing", "talk to sales"
   - Triggers lead detection

3. **What Gets Synced to HubSpot**
   - Email address (required)
   - Name (if provided)
   - Phone number (if provided)
   - Company (if provided)
   - Conversation context/message

### Manual Lead Capture

You can also programmatically send leads:

```javascript
// Example: Send lead to HubSpot via chatbot
async function captureLead(email, name, phone) {
  // The chatbot will automatically detect and sync
  // when user provides this information in chat
}
```

---

## Testing the Integration

### 1. Test Chatbot Widget

1. Open your website with the embedded chatbot
2. Click the chatbot icon (bottom-right)
3. Send a test message
4. Verify the bot responds

### 2. Test HubSpot Sync

1. In the chatbot, type: "My email is test@example.com"
2. Wait a few seconds
3. Go to HubSpot → Contacts
4. Search for "test@example.com"
5. Verify the contact was created

### 3. Test Knowledge Base

1. Upload a PDF or URL to your bot's knowledge base
2. Ask a question about that content
3. Verify the bot answers using the uploaded knowledge

---

## Troubleshooting

### Chatbot Not Appearing

- **Check browser console** for JavaScript errors
- **Verify bot ID** is correct
- **Check API URL** is accessible
- **Ensure script is loaded** before page closes

### HubSpot Contacts Not Creating

- **Verify HubSpot token** is valid and not expired
- **Check permissions** in HubSpot Private App
- **Test connection** in dashboard integrations page
- **Check backend logs** for error messages

### Bot Not Using Knowledge

- **Verify knowledge was uploaded** successfully
- **Check knowledge page** shows entries
- **Restart backend** if needed
- **Check backend logs** for knowledge retrieval

### CORS Errors

If you see CORS errors, ensure your backend `main.py` includes your website domain:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://your-website.com"  # Add your domain
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## API Reference

### Public Chat Endpoint

**POST** `/public/chat`

```json
{
  "bot_id": "your-bot-id",
  "message": "Hello!",
  "session_id": "unique-session-id"
}
```

**Response:**
```json
{
  "reply": "Hello! How can I help you today?"
}
```

### Get Bot Info

**GET** `/public/bot/{bot_id}`

**Response:**
```json
{
  "id": "bot-id",
  "name": "Bot Name",
  "languages": ["en", "es"]
}
```

---

## Best Practices

1. **Test in Development First**
   - Test the integration locally before deploying to production

2. **Monitor HubSpot Contacts**
   - Regularly check HubSpot for duplicate contacts
   - Set up workflows in HubSpot for new contacts

3. **Optimize Knowledge Base**
   - Keep knowledge entries focused and relevant
   - Update knowledge regularly

4. **Customize Bot Prompt**
   - Write clear system prompts
   - Test bot responses before going live

5. **Security**
   - Use HTTPS in production
   - Keep HubSpot tokens secure
   - Don't expose tokens in frontend code

---

## Support

For issues or questions:
- Check backend logs: Look for error messages
- Check browser console: Look for JavaScript errors
- Verify all URLs are correct
- Ensure MongoDB and backend are running

---

## Example: Complete Integration

```html
<!DOCTYPE html>
<html>
<head>
    <title>My Website</title>
</head>
<body>
    <h1>Welcome to My Website</h1>
    <p>Chat with our AI assistant!</p>

    <!-- Chatbot Widget -->
    <script 
      src="http://localhost:3000/widget.js" 
      data-bot-id="YOUR_BOT_ID"
      data-position="bottom-right"
      data-color="#667eea"
      data-api-url="http://localhost:8000"
    ></script>
</body>
</html>
```

That's it! The chatbot will appear automatically and start capturing leads to HubSpot.
