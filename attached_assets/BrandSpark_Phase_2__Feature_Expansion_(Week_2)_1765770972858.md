# BrandSpark Phase 2: Feature Expansion (Week 2)
## Social Media Checks + Email Collection + UI Polish

**Goal:** Increase perceived value and build user trust by adding social media handle checking and email collection for premium feature waitlist.

**Timeline:** 7 days

**Revenue Model:** Affiliate marketing (continued) + Email list building for Phase 3

**Key Additions:**
- Social media handle availability checks (Instagram, TikTok, X)
- Results table with social media columns
- "Premium Kit Coming Soon" modal with email collection
- Trust badges and professional footer
- Analytics tracking (optional)

---

## Pre-Phase 2 Checklist

- [ ] Phase 1 is live and generating traffic
- [ ] Affiliate program approved (or using referral links)
- [ ] Formspree account created for email collection (https://formspree.io)
- [ ] Analytics account created (Plausible or Umami) - optional but recommended

---

## Day 1-2: Social Media Availability API Integration

### IMPORTANT: Do NOT Scrape Directly

**Why:** Instagram, TikTok, and X block server-side requests. Your IP will be flagged immediately.

**Solution:** Use a cheap API service instead.

### Option A: RapidAPI (Recommended)

1. Sign up at https://rapidapi.com
2. Search for "Social Media Availability API" or "Username Checker"
3. Choose one with good reviews (usually $0.01-0.05 per check)
4. Get your API key
5. Add to `.env`:
   ```
   RAPIDAPI_KEY=your-key-here
   RAPIDAPI_HOST=api-host-here
   ```

### Option B: Manual Verification Links (MVP Alternative)

Instead of automated checks, provide clickable links:
```html
<a href="https://instagram.com/brandname" target="_blank">Check Instagram</a>
```

This is faster to implement and avoids API costs.

### Create routes/check-social.js

**Using RapidAPI approach:**

```javascript
const express = require('express');
const axios = require('axios');
const router = express.Router();

// Using RapidAPI Social Media Availability API
async function checkSocialAvailability(handle) {
  if (!process.env.RAPIDAPI_KEY) {
    // Fallback: return null if API not configured
    return { instagram: null, tiktok: null, twitter: null };
  }

  try {
    const response = await axios.post(
      'https://social-media-availability-api.p.rapidapi.com/check',
      { username: handle },
      {
        headers: {
          'x-rapidapi-key': process.env.RAPIDAPI_KEY,
          'x-rapidapi-host': process.env.RAPIDAPI_HOST,
          'Content-Type': 'application/json',
        },
      }
    );

    return {
      instagram: response.data.instagram?.available || null,
      tiktok: response.data.tiktok?.available || null,
      twitter: response.data.twitter?.available || null,
    };
  } catch (error) {
    console.error('Social media check error:', error.message);
    // Return null if API fails (don't break the flow)
    return { instagram: null, tiktok: null, twitter: null };
  }
}

router.post('/api/check-social', async (req, res) => {
  const { handles } = req.body;

  if (!handles || !Array.isArray(handles) || handles.length === 0) {
    return res.status(400).json({ error: 'Handles array is required' });
  }

  const results = [];

  for (const handle of handles.slice(0, 50)) {
    const cleanHandle = handle.toLowerCase().replace(/\s+/g, '');
    const socialData = await checkSocialAvailability(cleanHandle);

    results.push({
      handle: cleanHandle,
      instagram: {
        available: socialData.instagram,
        profileUrl: `https://www.instagram.com/${cleanHandle}/`,
      },
      tiktok: {
        available: socialData.tiktok,
        profileUrl: `https://www.tiktok.com/@${cleanHandle}`,
      },
      twitter: {
        available: socialData.twitter,
        profileUrl: `https://twitter.com/${cleanHandle}`,
      },
    });
  }

  res.json({ success: true, results });
});

module.exports = router;
```

### Add to server.js

```javascript
// Add this line with other route imports:
app.use(require('./routes/check-social'));

// Add rate limiter for social checks
const socialLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { error: 'Social check limit reached. Please wait 15 minutes.' },
});
app.use('/api/check-social', socialLimiter);
```

---

## Day 2-3: Update Frontend for Social Media

### Update public/index.html

```html
<!-- Replace the results section with this: -->

<div id="results" class="results-section" style="display: none;">
  <h2>Your Generated Names</h2>
  <table class="results-table">
    <thead>
      <tr>
        <th>Business Name</th>
        <th>.com</th>
        <th>Instagram</th>
        <th>TikTok</th>
        <th>X (Twitter)</th>
        <th>Action</th>
      </tr>
    </thead>
    <tbody id="resultsList"></tbody>
  </table>
</div>

<!-- Add Premium Modal -->
<div id="premiumModal" class="modal hidden">
  <div class="modal-content">
    <button class="modal-close" onclick="closePremiumModal()">×</button>
    <h2>🚀 Premium Kit Coming Soon</h2>
    <p>Unlock the full power of BrandSpark with our Premium Startup Kit:</p>
    <ul class="premium-features">
      <li>✓ AI-Generated Tagline & Mission Statement</li>
      <li>✓ Professional PDF Startup Kit</li>
      <li>✓ AI Logo Mockup (3 style options)</li>
      <li>✓ All Social Media & Domain Links</li>
      <li>✓ Ready-to-Launch Business Kit</li>
    </ul>
    <p class="premium-price">Coming Soon — $10</p>
    <form class="email-form" onsubmit="collectEmail(event)">
      <input 
        type="email" 
        id="premiumEmail" 
        placeholder="Enter your email to be notified" 
        required
      />
      <button type="submit" class="btn-notify">Notify Me</button>
    </form>
    <p class="modal-note">We'll email you when the Premium Kit launches.</p>
  </div>
</div>
```

### Update public/style.css

Add these styles:

```css
/* Modal Styles */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal.hidden {
  display: none;
}

.modal-content {
  background: white;
  border-radius: 12px;
  padding: 40px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  position: relative;
}

.modal-close {
  position: absolute;
  top: 15px;
  right: 15px;
  background: none;
  border: none;
  font-size: 28px;
  cursor: pointer;
  color: #999;
  transition: color 0.2s;
}

.modal-close:hover {
  color: #333;
}

.modal-content h2 {
  margin-bottom: 15px;
  color: #333;
}

.modal-content p {
  color: #666;
  margin-bottom: 15px;
  line-height: 1.6;
}

.premium-features {
  list-style: none;
  padding: 0;
  margin: 20px 0;
}

.premium-features li {
  padding: 10px 0;
  color: #333;
  font-weight: 500;
  border-bottom: 1px solid #eee;
}

.premium-features li:last-child {
  border-bottom: none;
}

.premium-price {
  font-size: 24px;
  font-weight: 700;
  color: #667eea;
  margin: 20px 0;
}

.email-form {
  display: flex;
  gap: 10px;
  margin: 20px 0;
}

.email-form input {
  flex: 1;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
}

.btn-notify {
  background: #667eea;
  color: white;
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  white-space: nowrap;
  transition: background 0.2s;
}

.btn-notify:hover {
  background: #764ba2;
}

.modal-note {
  font-size: 12px;
  color: #999;
  margin-top: 15px;
}

/* Social Media Status Indicators */
.status-indicator {
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  text-align: center;
  line-height: 20px;
  font-size: 12px;
  font-weight: bold;
}

.status-available {
  background: #d1fae5;
  color: #065f46;
}

.status-taken {
  background: #fee2e2;
  color: #991b1b;
}

.status-unknown {
  background: #f3f4f6;
  color: #6b7280;
}

/* Responsive Modal */
@media (max-width: 768px) {
  .modal-content {
    padding: 30px 20px;
  }

  .email-form {
    flex-direction: column;
  }

  .btn-notify {
    width: 100%;
  }
}
```

### Update public/script.js

Replace the `displayResults` function:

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
    const checkDomainRes = await fetch('/api/check-domain', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ names }),
    });

    if (!checkDomainRes.ok) {
      throw new Error('Failed to check domains');
    }

    const { results: domainResults } = await checkDomainRes.json();

    // Step 3: Check social media availability
    resultsDiv.innerHTML = '<p style="text-align: center;"><span class="loading"></span> Checking social media...</p>';

    const checkSocialRes = await fetch('/api/check-social', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ handles: names }),
    });

    let socialResults = [];
    if (checkSocialRes.ok) {
      const data = await checkSocialRes.json();
      socialResults = data.results || [];
    }

    // Step 4: Merge results
    const mergedResults = domainResults.map(domain => {
      const social = socialResults.find(s => s.handle === domain.name.toLowerCase().replace(/\s+/g, ''));
      return { ...domain, ...social };
    });

    // Step 5: Display results
    displayResults(mergedResults);
  } catch (error) {
    showError(error.message || 'An error occurred. Please try again.');
  }
}

function displayResults(results) {
  const html = results.map(r => `
    <tr>
      <td><strong>${r.name}</strong></td>
      <td>${getStatusBadge(r.available)}</td>
      <td>${getStatusBadge(r.instagram?.available)}</td>
      <td>${getStatusBadge(r.tiktok?.available)}</td>
      <td>${getStatusBadge(r.twitter?.available)}</td>
      <td>
        ${r.available && r.affiliateLink
          ? `<a href="${r.affiliateLink}" target="_blank" class="btn-buy">Buy</a>`
          : `<span class="btn-disabled">Taken</span>`
        }
        <button class="btn-premium" onclick="showPremiumModal('${r.name}')">Kit</button>
      </td>
    </tr>
  `).join('');

  document.getElementById('resultsList').innerHTML = html;
}

function getStatusBadge(available) {
  if (available === null || available === undefined) {
    return '<span class="status-indicator status-unknown">?</span>';
  }
  return available 
    ? '<span class="status-indicator status-available">✓</span>' 
    : '<span class="status-indicator status-taken">✗</span>';
}

function showPremiumModal(businessName) {
  const modal = document.getElementById('premiumModal');
  modal.classList.remove('hidden');
  document.getElementById('premiumEmail').focus();
  window.selectedBusinessName = businessName;
}

function closePremiumModal() {
  const modal = document.getElementById('premiumModal');
  modal.classList.add('hidden');
}

function collectEmail(event) {
  event.preventDefault();
  const email = document.getElementById('premiumEmail').value;
  const businessName = window.selectedBusinessName;

  // Send to Formspree
  fetch('https://formspree.io/f/YOUR_FORM_ID', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email,
      businessName,
      timestamp: new Date().toISOString(),
    }),
  })
    .then(() => {
      alert('✅ Thanks! We\'ll notify you when the Premium Kit launches.');
      closePremiumModal();
      document.getElementById('premiumEmail').value = '';
    })
    .catch(() => {
      alert('⚠️ Error collecting email. Please try again.');
    });
}

// Close modal when clicking outside
document.addEventListener('click', (event) => {
  const modal = document.getElementById('premiumModal');
  if (event.target === modal) {
    closePremiumModal();
  }
});

function showError(message) {
  const resultsDiv = document.getElementById('results');
  resultsDiv.style.display = 'block';
  resultsDiv.innerHTML = `<div class="error">⚠️ ${message}</div>`;
}
```

---

## Day 3-4: Email Collection Setup

### Set up Formspree

1. Go to https://formspree.io
2. Create free account
3. Create new form (name: "BrandSpark Premium Waitlist")
4. Copy your form ID (e.g., `f_abc123def456`)
5. Replace `YOUR_FORM_ID` in the JavaScript above with your actual form ID

### Alternative: Use Google Sheets

If you prefer storing emails in Google Sheets:

```javascript
// Alternative using Google Sheets
async function collectEmail(event) {
  event.preventDefault();
  const email = document.getElementById('premiumEmail').value;
  const businessName = window.selectedBusinessName;

  // Send to Google Sheets via Apps Script
  const scriptURL = 'YOUR_GOOGLE_APPS_SCRIPT_URL';
  
  fetch(scriptURL, {
    method: 'POST',
    body: new FormData(Object.assign(document.createElement('form'), {
      elements: [
        { name: 'email', value: email },
        { name: 'businessName', value: businessName },
        { name: 'timestamp', value: new Date().toISOString() },
      ],
    })),
  })
    .then(() => {
      alert('✅ Thanks! We\'ll notify you when the Premium Kit launches.');
      closePremiumModal();
      document.getElementById('premiumEmail').value = '';
    })
    .catch(() => {
      alert('⚠️ Error collecting email. Please try again.');
    });
}
```

---

## Day 4-5: Analytics & Trust Badges

### Add Analytics (Optional but Recommended)

#### Using Plausible (Recommended)

1. Sign up at https://plausible.io (free tier available)
2. Add your domain
3. Add script to `public/index.html`:

```html
<script defer data-domain="yourdomain.replit.dev" src="https://plausible.io/js/script.js"></script>
```

#### Using Umami (Self-hosted alternative)

1. Sign up at https://umami.is
2. Add tracking code to `public/index.html`

### Update Footer with Trust Badges

The footer already includes trust badges. Verify they're visible:

```html
<div class="trust-badges">
  <span class="badge">🤖 AI-Powered</span>
  <span class="badge">⚡ Instant Results</span>
  <span class="badge">🔗 Domain Check Powered by DNS</span>
</div>
```

---

## Day 5-6: Testing

### Test Checklist

- [ ] Social media checks work (or fallback gracefully)
- [ ] Premium modal opens and closes
- [ ] Email collection works (check Formspree/Sheets)
- [ ] Results table displays all columns
- [ ] Mobile responsive
- [ ] No console errors
- [ ] Rate limiting works

### Test Cases

```
Test 1: Social media checks
Input: "TechStartup"
Expected: Instagram, TikTok, X availability shown (or unknown if API not configured)

Test 2: Email collection
Action: Click "Notify Me" button, enter email
Expected: Email received in Formspree/Sheets

Test 3: Modal functionality
Action: Click "Kit" button, close modal, click again
Expected: Modal opens/closes correctly

Test 4: Mobile responsiveness
Action: View on mobile device
Expected: All elements visible and clickable
```

---

## Day 6-7: Deploy & Launch

### Deploy to Replit

```bash
git add .
git commit -m "Phase 2: Social media checks + email collection"
git push
```

### Launch Checklist

- [ ] All features working on live URL
- [ ] Email collection tested
- [ ] Analytics tracking working
- [ ] Mobile responsive
- [ ] No errors in console
- [ ] Share on social media

---

## Phase 2 Success Metrics

| Metric | Target |
| :--- | :--- |
| **Email Signups** | 100-500 |
| **Affiliate Clicks** | 20-100/day |
| **Page Load Time** | < 3 seconds |
| **Mobile Traffic** | 30-40% |
| **Error Rate** | < 1% |

---

## Common Issues & Solutions

| Issue | Solution |
| :--- | :--- |
| **Social media API not working** | Check API key, check rate limits, fallback to null values |
| **Email not being collected** | Verify Formspree form ID, check spam folder, test manually |
| **Modal not appearing** | Check browser console, verify JavaScript is loaded |
| **Rate limiting too strict** | Adjust limits in server.js |
| **Analytics not tracking** | Verify script is loaded, check domain in analytics dashboard |

---

## Next Steps

After Phase 2 is live:
1. Monitor email signups
2. Track which business ideas are most popular
3. Analyze traffic sources
4. Prepare Phase 3 (Stripe integration + PDF export)

Good luck! 🚀
