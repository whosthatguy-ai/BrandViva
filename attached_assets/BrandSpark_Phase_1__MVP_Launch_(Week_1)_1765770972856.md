# BrandSpark Phase 1: MVP Launch (Week 1)
## AI Name Generator + Domain Check + Affiliate Revenue

**Goal:** Launch a fully functional, monetizable MVP in 7 days that generates business names and checks .com domain availability with affiliate links.

**Timeline:** 7 days

**Revenue Model:** Affiliate marketing (Namecheap/GoDaddy)

**Tech Stack:** Node.js + Express, React, Tailwind CSS, OpenAI API (gpt-4o-mini), SQLite

---

## Pre-Launch Checklist (Day 0)

**CRITICAL:** Complete these before starting development:

- [ ] **Affiliate Program Application:** Apply to Namecheap or GoDaddy affiliate program NOW
  - If you have existing traffic/followers, use that URL
  - If new, plan to launch without affiliate links first week, then add them
  - Alternative: Use referral links as temporary solution
  
- [ ] **API Keys Secured:**
  - [ ] OpenAI API key (https://platform.openai.com/api/keys)
  - [ ] Store in `.env` file (NEVER commit to Git)

- [ ] **Replit Account Ready:**
  - [ ] New Node.js project created
  - [ ] Git configured

---

## Project Setup (Day 1)

### Step 1: Initialize Project Structure

```bash
# In Replit, create this structure:
brandspark/
├── server.js
├── package.json
├── .env
├── .gitignore
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── routes/
    ├── generate.js
    └── check-domain.js
```

### Step 2: package.json

```json
{
  "name": "brandspark",
  "version": "1.0.0",
  "description": "AI Business Name Generator",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "axios": "^1.6.2",
    "express-rate-limit": "^7.1.5"
  }
}
```

### Step 3: .env File

```
OPENAI_API_KEY=sk-your-key-here
AFFILIATE_ID_NAMECHEAP=your_affiliate_id_or_empty
PORT=3000
```

### Step 4: .gitignore

```
node_modules/
.env
.DS_Store
*.log
```

### Step 5: Install Dependencies

```bash
npm install
```

---

## Day 1-2: Backend Setup

### Create server.js (OPTIMIZED WITH RATE LIMITING)

```javascript
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Middleware
app.use(express.json());
app.use(express.static('public'));
app.use(cors());

// ============================================
// RATE LIMITING (CRITICAL FOR SECURITY)
// ============================================

// Global rate limiter (100 requests per 15 minutes per IP)
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { error: 'Too many requests. Please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict limiter for expensive AI generation (10 per 15 mins)
const generateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Generation limit reached. Please wait 15 minutes.' },
});

// Strict limiter for domain checks (50 per 15 mins)
const domainLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: 'Domain check limit reached. Please wait 15 minutes.' },
});

// Apply global limiter to all requests
app.use(globalLimiter);

// ============================================
// ROUTES
// ============================================

// Apply specific limiters to expensive endpoints
app.use('/api/generate', generateLimiter);
app.use('/api/check-domain', domainLimiter);

// Import routes
app.use(require('./routes/generate'));
app.use(require('./routes/check-domain'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============================================
// SERVER START
// ============================================

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 BrandSpark running on http://localhost:${PORT}`);
  console.log(`📊 Rate limiting enabled`);
  console.log(`🔐 CORS enabled`);
});
```

### Create routes/generate.js (USING gpt-4o-mini)

```javascript
const express = require('express');
const axios = require('axios');
const router = express.Router();

router.post('/api/generate', async (req, res) => {
  const { businessIdea, keywords, quantity } = req.body;

  if (!businessIdea || businessIdea.trim().length === 0) {
    return res.status(400).json({ error: 'Business idea is required' });
  }

  const q = Math.min(quantity || 10, 20); // Max 20 names

  const prompt = `Generate ${q} creative, brandable business names for: "${businessIdea}"
Keywords: ${keywords || 'none'}

Requirements:
- 2-3 words max
- Easy to remember and spell
- Modern and trendy
- Suitable for a .com domain
- No numbers or special characters
- Unique and memorable

Return ONLY the names, one per line. No numbering, no explanations.`;

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini', // OPTIMIZED: 60% cheaper than gpt-3.5-turbo
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 300,
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const names = response.data.choices[0].message.content
      .split('\n')
      .filter(name => name.trim().length > 0 && name.trim().length < 50)
      .map(name => name.trim().replace(/^\d+\.\s*/, '')) // Remove numbering if present
      .slice(0, q);

    res.json({ 
      success: true,
      names,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('OpenAI Error:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to generate names. Please try again.',
      details: error.message 
    });
  }
});

module.exports = router;
```

### Create routes/check-domain.js (OPTIMIZED DNS CHECK)

```javascript
const express = require('express');
const dns = require('dns').promises;
const router = express.Router();

const AFFILIATE_ID = process.env.AFFILIATE_ID_NAMECHEAP || '';

router.post('/api/check-domain', async (req, res) => {
  const { names } = req.body;

  if (!names || !Array.isArray(names) || names.length === 0) {
    return res.status(400).json({ error: 'Names array is required' });
  }

  const results = [];

  for (const name of names.slice(0, 50)) { // Max 50 names per request
    const domain = `${name.toLowerCase().replace(/\s+/g, '')}.com`;
    let available = true;

    try {
      // OPTIMIZED: Use resolveAny to check ALL record types (A, AAAA, MX, NS, etc.)
      // This is more reliable than resolve4() which only checks A records
      await dns.resolveAny(domain);
      available = false; // If ANY record exists, domain is taken
    } catch (error) {
      if (error.code === 'ENOTFOUND') {
        available = true; // Domain is truly available
      } else {
        // Timeout or other error? Assume taken to be safe
        available = false;
      }
    }

    // Generate affiliate link if domain is available
    const affiliateLink = available && AFFILIATE_ID
      ? `https://www.namecheap.com/?aff=${AFFILIATE_ID}&domain=${domain}`
      : null;

    results.push({
      name,
      domain,
      available,
      affiliateLink,
      status: available ? 'Likely Available' : 'Taken', // Use "Likely" to manage expectations
    });
  }

  res.json({ 
    success: true,
    results,
    note: 'Availability is checked via DNS records. Some parked domains may show as available. Always verify before purchasing.',
  });
});

module.exports = router;
```

---

## Day 2-3: Frontend UI

### Create public/index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BrandSpark - AI Business Name Generator</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <div class="container">
    <!-- Header -->
    <header class="header">
      <div class="logo">✨ BrandSpark</div>
      <h1>Your Brand, Instantly</h1>
      <p class="subtitle">AI-powered business names + domain availability in seconds</p>
    </header>

    <!-- Main Form -->
    <div class="form-section">
      <form id="generatorForm" onsubmit="handleGenerate(event)">
        <div class="form-group">
          <label for="businessIdea">What's your business idea?</label>
          <input 
            type="text" 
            id="businessIdea" 
            placeholder="e.g., sustainable fashion marketplace"
            required
          >
        </div>

        <div class="form-group">
          <label for="keywords">Keywords (optional, comma-separated)</label>
          <input 
            type="text" 
            id="keywords" 
            placeholder="e.g., eco-friendly, fashion, marketplace"
          >
        </div>

        <div class="form-group">
          <label for="quantity">Number of names: <span id="quantityValue">10</span></label>
          <input 
            type="range" 
            id="quantity" 
            min="5" 
            max="20" 
            value="10"
            oninput="document.getElementById('quantityValue').textContent = this.value"
          >
        </div>

        <button type="submit" class="btn-primary">Generate Names</button>
      </form>
    </div>

    <!-- Results Section -->
    <div id="results" class="results-section" style="display: none;">
      <h2>Your Generated Names</h2>
      <table class="results-table">
        <thead>
          <tr>
            <th>Business Name</th>
            <th>.com Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody id="resultsList"></tbody>
      </table>
    </div>

    <!-- Footer -->
    <footer class="footer">
      <div class="trust-badges">
        <span class="badge">🤖 AI-Powered</span>
        <span class="badge">⚡ Instant Results</span>
        <span class="badge">🔗 Domain Check Powered by DNS</span>
      </div>
      <p class="footer-text">
        BrandSpark © 2025 | 
        <a href="#">Privacy Policy</a> | 
        <a href="#">Terms of Service</a>
      </p>
    </footer>
  </div>

  <script src="/script.js"></script>
</body>
</html>
```

### Create public/style.css

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 20px;
}

.container {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.header {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  font-size: 28px;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 15px;
}

h1 {
  font-size: 36px;
  color: #333;
  margin-bottom: 10px;
}

.subtitle {
  font-size: 16px;
  color: #666;
  margin-bottom: 0;
}

.form-section {
  background: #f9f9f9;
  padding: 30px;
  border-radius: 8px;
  margin-bottom: 40px;
}

.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #333;
  font-size: 14px;
}

input[type="text"],
input[type="range"] {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 16px;
  font-family: inherit;
}

input[type="text"]:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

input[type="range"] {
  padding: 0;
  height: 6px;
  cursor: pointer;
}

.btn-primary {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.results-section {
  margin-bottom: 40px;
}

.results-section h2 {
  margin-bottom: 20px;
  color: #333;
}

.results-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.results-table th {
  background: #f5f5f5;
  padding: 12px;
  text-align: left;
  font-weight: 600;
  border-bottom: 2px solid #ddd;
  color: #333;
}

.results-table td {
  padding: 12px;
  border-bottom: 1px solid #eee;
}

.results-table tr:hover {
  background: #f9f9f9;
}

.status-available {
  color: #10b981;
  font-weight: 600;
}

.status-taken {
  color: #ef4444;
  font-weight: 600;
}

.btn-buy {
  background: #10b981;
  color: white;
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  text-decoration: none;
  display: inline-block;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
  transition: background 0.2s;
}

.btn-buy:hover {
  background: #059669;
}

.btn-disabled {
  color: #999;
  cursor: not-allowed;
  padding: 8px 16px;
  display: inline-block;
  font-size: 13px;
}

.loading {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error {
  background: #fee;
  color: #c33;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 20px;
  border-left: 4px solid #c33;
}

.footer {
  margin-top: 60px;
  padding-top: 30px;
  border-top: 1px solid #eee;
  text-align: center;
}

.trust-badges {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.badge {
  background: #f5f5f5;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 13px;
  color: #666;
  font-weight: 500;
}

.footer-text {
  color: #999;
  font-size: 13px;
  margin: 0;
}

.footer-text a {
  color: #667eea;
  text-decoration: none;
}

.footer-text a:hover {
  text-decoration: underline;
}

/* Mobile Responsive */
@media (max-width: 768px) {
  .container {
    padding: 20px;
  }

  h1 {
    font-size: 24px;
  }

  .form-section {
    padding: 20px;
  }

  .results-table {
    font-size: 12px;
  }

  .results-table th,
  .results-table td {
    padding: 8px;
  }

  .btn-buy {
    padding: 6px 12px;
    font-size: 11px;
  }

  .trust-badges {
    gap: 10px;
  }

  .badge {
    padding: 6px 12px;
    font-size: 11px;
  }
}
```

### Create public/script.js

```javascript
async function handleGenerate(event) {
  event.preventDefault();

  const businessIdea = document.getElementById('businessIdea').value.trim();
  const keywords = document.getElementById('keywords').value.trim();
  const quantity = parseInt(document.getElementById('quantity').value);

  if (!businessIdea) {
    showError('Please enter a business idea');
    return;
  }

  // Show loading state
  const resultsDiv = document.getElementById('results');
  resultsDiv.style.display = 'block';
  resultsDiv.innerHTML = '<p style="text-align: center;"><span class="loading"></span> Generating names...</p>';

  try {
    // Step 1: Generate names
    const generateRes = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ businessIdea, keywords, quantity }),
    });

    if (!generateRes.ok) {
      const error = await generateRes.json();
      throw new Error(error.error || 'Failed to generate names');
    }

    const { names } = await generateRes.json();

    // Step 2: Check domain availability
    const checkRes = await fetch('/api/check-domain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ names }),
    });

    if (!checkRes.ok) {
      const error = await checkRes.json();
      throw new Error(error.error || 'Failed to check domains');
    }

    const { results } = await checkRes.json();

    // Step 3: Display results
    displayResults(results);
  } catch (error) {
    showError(error.message || 'An error occurred. Please try again.');
  }
}

function displayResults(results) {
  const html = results.map(r => `
    <tr>
      <td><strong>${r.name}</strong></td>
      <td>
        ${r.available 
          ? `<span class="status-available">✓ ${r.status}</span>` 
          : `<span class="status-taken">✗ ${r.status}</span>`
        }
      </td>
      <td>
        ${r.available && r.affiliateLink
          ? `<a href="${r.affiliateLink}" target="_blank" class="btn-buy">Buy ${r.domain}</a>`
          : `<span class="btn-disabled">Unavailable</span>`
        }
      </td>
    </tr>
  `).join('');

  document.getElementById('resultsList').innerHTML = html;
}

function showError(message) {
  const resultsDiv = document.getElementById('results');
  resultsDiv.style.display = 'block';
  resultsDiv.innerHTML = `<div class="error">⚠️ ${message}</div>`;
}
```

---

## Day 4: Testing

### Test Checklist

- [ ] Start server: `npm start`
- [ ] Test form submission with valid input
- [ ] Test with various business ideas
- [ ] Verify names are generated correctly
- [ ] Verify domain check works (some should be available, some taken)
- [ ] Test on mobile device
- [ ] Test error handling (empty input, network error)
- [ ] Verify affiliate links are correct (if affiliate ID is set)
- [ ] Check console for any errors

### Test Cases

```
Test 1: Basic flow
Input: "sustainable fashion marketplace"
Expected: 10 names generated, domain availability checked

Test 2: Custom quantity
Input: "tech startup", quantity: 15
Expected: 15 names generated

Test 3: With keywords
Input: "coffee shop", keywords: "cafe, coffee, local"
Expected: Names generated with keyword consideration

Test 4: Rate limiting
Action: Submit form 11 times in 15 minutes
Expected: 11th request returns rate limit error
```

---

## Day 5: Deploy to Replit

1. **Ensure `.env` is in `.gitignore`** (CRITICAL)
2. **Push to Replit:**
   ```bash
   git add .
   git commit -m "Initial Phase 1 MVP"
   git push
   ```

3. **Replit will auto-deploy**
4. **Test the live URL**
5. **Share publicly**

---

## Day 6-7: Polish & Launch

### UI Polish Checklist

- [ ] Test on multiple browsers (Chrome, Firefox, Safari)
- [ ] Test on mobile (iOS, Android)
- [ ] Verify all buttons work
- [ ] Check spelling and grammar
- [ ] Ensure colors are accessible (contrast)
- [ ] Test with slow network (throttle in DevTools)

### Launch Checklist

- [ ] Affiliate links are working (if approved)
- [ ] Error messages are user-friendly
- [ ] Loading states are clear
- [ ] Mobile responsive
- [ ] No console errors
- [ ] Rate limiting is working

### Marketing

- [ ] Share on Reddit (r/SideProject, r/Entrepreneur)
- [ ] Share on Twitter/X
- [ ] Share on Product Hunt (optional)
- [ ] Ask for feedback in comments

---

## Phase 1 Success Metrics

| Metric | Target |
| :--- | :--- |
| **Time to Launch** | 7 days |
| **Page Load Time** | < 2 seconds |
| **Error Rate** | < 1% |
| **Affiliate Clicks** | 10-50/day (if approved) |
| **User Feedback** | Positive |

---

## Common Issues & Solutions

| Issue | Solution |
| :--- | :--- |
| **OpenAI API errors** | Check API key, check rate limits, check account balance |
| **Rate limiting too strict** | Adjust `max` values in server.js |
| **Affiliate links not working** | Verify affiliate ID is correct, check URL encoding |
| **Domain check always returns "Taken"** | Check DNS resolver, test with known domains |
| **Form not submitting** | Check browser console for errors, verify CORS |

---

## Next Steps

After Phase 1 is live:
1. Monitor traffic and affiliate clicks
2. Collect user feedback
3. Share code with Manus for review
4. Plan Phase 2 (social media checks + email collection)

Good luck! 🚀
