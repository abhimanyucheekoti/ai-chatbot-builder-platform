# CRM Integration Guide

This guide explains how to connect your chatbot to CRM platforms (HubSpot, Salesforce, Zoho) to automatically sync leads and contacts.

## 📋 Overview

When users chat with your bot, the system automatically:
- **Detects leads** when users provide emails or show sales interest
- **Creates contacts** in your connected CRM
- **Syncs lead data** including name, email, phone, company, and conversation context

## 🚀 Quick Start

1. **Navigate to Integrations**
   - Go to your bot's page: `Dashboard → Bots → [Select Bot] → Integrations` (🔗 button)
   - Or visit: `/dashboard/bots/[botId]/integrations`

2. **Choose Your CRM**
   - Click **"Connect"** on HubSpot, Salesforce, or Zoho

3. **Enter Credentials**
   - Follow the instructions below for your CRM

4. **Test Connection**
   - Click **"Test"** to verify the connection works

5. **Start Chatting**
   - When users chat and provide their email, leads are automatically synced!

---

## 🔵 HubSpot Integration

### Step 1: Get Your HubSpot Access Token

1. **Log in to HubSpot**
   - Go to [https://app.hubspot.com](https://app.hubspot.com)

2. **Create a Private App (Legacy Apps)**
   - Navigate to: **Settings** (⚙️) → **Integrations** → **Legacy Apps** (or **Private Apps**)
   - **Note**: HubSpot has moved private apps to the "Legacy Apps" page. If you see a message about migration, you can:
     - **Option A (Recommended for existing users)**: Use **Legacy Apps** - Click **"Go to Legacy Apps"** or navigate directly
     - **Option B (New setup)**: Use the new **Developer Platform** - Navigate to **Settings** → **Integrations** → **Developer Platform** → **Create app**
   - Click **"Create a private app"** (in Legacy Apps) or **"Create app"** (in Developer Platform)

3. **Configure Permissions**
   - Name your app (e.g., "Chatbot Integration")
   - Go to the **"Scopes"** tab (or **"Permissions"** in Developer Platform)
   - Enable these scopes:
     - ✅ `crm.objects.contacts.write` (Create/Update contacts)
     - ✅ `crm.objects.contacts.read` (Read contacts)
     - ✅ `crm.objects.deals.write` (Optional: Create deals)

4. **Generate Token**
   - Click **"Create app"** (Legacy) or **"Save"** (Developer Platform)
   - Copy the **"Access Token"** (starts with `pat-na1-...` or `pat-eu1-...` for EU accounts)
   - **Important**: Save this token immediately - you won't be able to see it again!

### Step 2: Connect in Dashboard

1. Go to: `Dashboard → Bots → [Your Bot] → Integrations`
2. Click **"Connect"** on HubSpot card
3. Enter:
   - **Access Token**: Paste your HubSpot Private App token
   - **Company Website** (Optional): Your company website URL (e.g., `https://yourcompany.com`)
4. Click **"Connect"**

### Step 3: Verify

- The HubSpot card should show **"Connected"** status
- Click **"Test"** to verify the connection

### What Gets Synced

When a user provides their email in chat, a **Contact** is created in HubSpot with:
- Email address
- First name / Last name (if provided)
- Phone number (if provided)
- Company name (if provided)
- Website (from your company website field)
- Message context (the user's chat message)

---

## 🔵 Salesforce Integration

### Step 1: Get Your Salesforce Credentials

1. **Log in to Salesforce**
   - Go to [https://login.salesforce.com](https://login.salesforce.com)

2. **Create a Connected App**
   - Navigate to: **Setup** (⚙️) → **App Manager** → **New Connected App**
   - Fill in:
     - **Connected App Name**: "Chatbot Integration"
     - **API Name**: Auto-filled
     - **Contact Email**: Your email
   - Enable **OAuth Settings**:
     - ✅ **Enable OAuth Settings**
     - **Callback URL**: `https://localhost` (or your domain)
     - **Selected OAuth Scopes**: 
       - `Full access (full)`
       - `Perform requests on your behalf at any time (refresh_token, offline_access)`
   - Click **"Save"**

3. **Get Access Token & Instance URL**
   - After creating the app, you'll see:
     - **Consumer Key** (Client ID)
     - **Consumer Secret** (Client Secret)
   - Use Salesforce OAuth flow to get an **Access Token**
   - Your **Instance URL** is: `https://[your-instance].salesforce.com` (e.g., `https://na1.salesforce.com`)

   **Quick OAuth Token Method:**
   - Use Salesforce Workbench or Postman to get an access token
   - Or use the OAuth 2.0 Username-Password flow:
     ```
     POST https://login.salesforce.com/services/oauth2/token
     grant_type=password
     client_id=[Consumer Key]
     client_secret=[Consumer Secret]
     username=[Your Salesforce Username]
     password=[Your Password + Security Token]
     ```

### Step 2: Connect in Dashboard

1. Go to: `Dashboard → Bots → [Your Bot] → Integrations`
2. Click **"Connect"** on Salesforce card
3. Enter:
   - **Access Token**: Your Salesforce OAuth access token
   - **Instance URL**: Your Salesforce instance URL (e.g., `https://na1.salesforce.com`)
4. Click **"Connect"**

### Step 3: Verify

- The Salesforce card should show **"Connected"** status
- Click **"Test"** to verify

### What Gets Synced

When a user provides their email, a **Lead** or **Contact** is created in Salesforce with:
- Email address
- First name / Last name
- Phone number
- Company name
- Lead Source: "Chatbot"
- Message context

---

## 🟣 Zoho CRM Integration

### Step 1: Get Your Zoho Credentials

1. **Log in to Zoho**
   - Go to [https://accounts.zoho.com](https://accounts.zoho.com)

2. **Create a Zoho API Client**
   - Navigate to: [Zoho Developer Console](https://api-console.zoho.com/)
   - Click **"Add Client"**
   - Choose **"Server-based Applications"**
   - Fill in:
     - **Client Name**: "Chatbot Integration"
     - **Homepage URL**: Your website URL
     - **Authorized Redirect URIs**: `https://localhost` (or your domain)
   - Click **"Create"**

3. **Generate Access Token**
   - Copy **Client ID** and **Client Secret**
   - Use Zoho OAuth 2.0 flow to get an **Access Token**
   - Your **API Domain** is usually: `www.zohoapis.com` (or `www.zohoapis.eu` for EU, `www.zohoapis.in` for India)

   **Quick OAuth Token Method:**
   - Use Zoho OAuth Playground: [https://api-console.zoho.com/](https://api-console.zoho.com/)
   - Or use the OAuth 2.0 Authorization Code flow

### Step 2: Connect in Dashboard

1. Go to: `Dashboard → Bots → [Your Bot] → Integrations`
2. Click **"Connect"** on Zoho CRM card
3. Enter:
   - **Access Token**: Your Zoho OAuth access token
   - **API Domain**: `www.zohoapis.com` (default, or your region-specific domain)
4. Click **"Connect"**

### Step 3: Verify

- The Zoho card should show **"Connected"** status
- Click **"Test"** to verify

### What Gets Synced

When a user provides their email, a **Lead** or **Contact** is created in Zoho CRM with:
- Email address
- First name / Last name
- Phone number
- Company name
- Lead Source: "Chatbot"
- Message context

---

## 🔍 How Lead Detection Works

The chatbot automatically detects leads when users:

1. **Provide an Email Address**
   - Example: "My email is john@example.com"
   - Example: "Contact me at support@company.com"

2. **Show Sales Interest**
   - Keywords: "contact me", "demo", "pricing", "talk to sales"
   - Example: "I'd like to schedule a demo"
   - Example: "Can you send me pricing information?"

### Lead Data Captured

When a lead is detected, the system captures:
- ✅ Email address (required)
- ✅ Name (if provided in conversation)
- ✅ Phone number (if provided)
- ✅ Company name (if provided)
- ✅ Original message/context

---

## 🧪 Testing Your Integration

### Method 1: Test Button
1. Go to **Integrations** page
2. Find your connected integration
3. Click **"Test"** button
4. You should see: `Connection status: connected`

### Method 2: Test with Chat
1. Go to your bot's **Chat** page
2. Send a message with your email: `"My email is test@example.com"`
3. Check your CRM (HubSpot/Salesforce/Zoho) for a new contact/lead

---

## 🔧 Troubleshooting

### "Invalid access token" Error

**HubSpot:**
- Make sure you copied the full token (starts with `pat-na1-...` or `pat-eu1-...`)
- Verify the token has the correct scopes enabled
- Check if the token expired (Private App tokens don't expire, but check your app settings)
- If using Legacy Apps, ensure the app hasn't been migrated yet - you may need to recreate it in the Developer Platform

**Salesforce:**
- Access tokens expire after a period of inactivity
- Regenerate the token using OAuth refresh flow
- Verify your instance URL is correct

**Zoho:**
- Access tokens expire after 1 hour (use refresh token to get new ones)
- Verify your API domain matches your Zoho region

### "Connection test failed"

1. **Check your credentials**
   - Verify the access token is correct
   - For Salesforce: Check instance URL format
   - For Zoho: Verify API domain

2. **Check API permissions**
   - HubSpot: Ensure scopes are enabled in Private App
   - Salesforce: Verify Connected App has correct permissions
   - Zoho: Check API scopes in Developer Console

3. **Network issues**
   - Ensure your server can reach CRM APIs
   - Check firewall/proxy settings

### Leads Not Syncing

1. **Verify integration is connected**
   - Check status shows "connected" (green)
   - Run "Test" to verify

2. **Check lead detection**
   - Make sure user provides an email address
   - Or uses sales interest keywords

3. **Check backend logs**
   - Look for errors in FastAPI console
   - CRM sync errors are logged but don't block chat responses

---

## 📊 What Happens After Integration

Once connected:

1. **Automatic Lead Capture**
   - Every time a user provides their email in chat, a contact is created in your CRM
   - No manual work required!

2. **Real-time Sync**
   - Leads are synced immediately (asynchronously, so chat isn't delayed)

3. **Rich Lead Data**
   - All conversation context is included
   - Name, email, phone, company are extracted automatically

4. **Multiple CRM Support**
   - You can connect multiple CRMs to the same bot
   - Each lead is sent to all connected CRMs

---

## 🔐 Security Notes

- **Access tokens are encrypted** and stored securely in the database
- **Tokens are bot-specific** - each bot can have its own CRM connection
- **Test connections** before going live to ensure everything works
- **Rotate tokens** periodically for security best practices

---

## 📚 Additional Resources

- **HubSpot API Docs**: https://developers.hubspot.com/docs/api/overview
- **Salesforce API Docs**: https://developer.salesforce.com/docs/apis
- **Zoho CRM API Docs**: https://www.zoho.com/crm/developer/docs/api/v3/

---

## 💡 Tips

1. **Start with HubSpot** - It's the easiest to set up (Private Apps don't require OAuth)
2. **Test in a sandbox first** - Use test credentials before connecting production
3. **Monitor your CRM** - Check that contacts are being created correctly
4. **Use company website** (HubSpot) - This helps with contact enrichment

---

## 🆘 Need Help?

If you encounter issues:
1. Check the **"Test"** button status
2. Review backend logs for error messages
3. Verify your CRM credentials are correct
4. Ensure your CRM account has API access enabled
