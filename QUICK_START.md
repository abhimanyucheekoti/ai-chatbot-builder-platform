# Quick Start: HubSpot Integration Guide

## 🚀 Quick Integration Steps

### 1. Connect HubSpot (2 minutes)

1. **Get HubSpot Access Token:**
   - Go to HubSpot → Settings → Integrations → Private Apps
   - Create a new Private App
   - Enable scopes: `crm.objects.contacts.write`, `crm.objects.contacts.read`
   - Copy the Access Token

2. **Connect in Dashboard:**
   - Go to: `http://localhost:3000/dashboard/bots/YOUR_BOT_ID/integrations`
   - Click "Connect" on HubSpot
   - Paste your Access Token
   - Click "Connect"

### 2. Get Embed Code (1 minute)

1. **Go to Embed Page:**
   - Navigate to: `http://localhost:3000/dashboard/bots/YOUR_BOT_ID/embed`
   - Copy the embed code

2. **Add to Your Website:**
   - Paste the code before `</body>` tag in your HTML

### 3. Test It (1 minute)

1. Open your website
2. Click the chatbot icon (bottom-right)
3. Type: "My email is test@example.com"
4. Check HubSpot → Contacts to verify the contact was created

---

## 📋 Complete Embed Code

```html
<script 
  src="http://localhost:3000/widget.js" 
  data-bot-id="YOUR_BOT_ID"
  data-position="bottom-right"
  data-color="#667eea"
  data-api-url="http://localhost:8000"
></script>
```

**Replace `YOUR_BOT_ID`** with your actual bot ID from the dashboard.

---

## 🎯 How It Works

- **Automatic Lead Capture:** When users provide email → Creates HubSpot contact
- **Knowledge Base:** Bot answers using your uploaded PDFs/URLs/text
- **Session Tracking:** Each visitor gets a unique session ID
- **No Authentication Required:** Public endpoint for website embedding

---

## 📚 Full Documentation

See `INTEGRATION_GUIDE.md` for detailed instructions, troubleshooting, and advanced configuration.

---

## 🔧 Production Setup

Update URLs for production:

```html
<script 
  src="https://your-domain.com/widget.js" 
  data-bot-id="YOUR_BOT_ID"
  data-api-url="https://api.your-domain.com"
></script>
```

---

## ✅ Checklist

- [ ] HubSpot Private App created
- [ ] HubSpot connected in dashboard
- [ ] Bot ID copied
- [ ] Embed code added to website
- [ ] Tested chatbot widget
- [ ] Verified HubSpot contact creation

---

**Need Help?** Check `INTEGRATION_GUIDE.md` for troubleshooting and detailed steps.
