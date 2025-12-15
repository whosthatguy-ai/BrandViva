# BrandSpark Phase 6: B2B & White-Label (Month 6+)
## API + White-Label + Enterprise Features

**Goal:** Monetize BrandSpark as a B2B service through API access and white-label licensing.

**Timeline:** Ongoing

**Revenue Model:** API subscriptions ($99-999/month) + White-label licensing ($49-499/month)

**Key Additions:**
- REST API with authentication
- API documentation
- White-label version
- Webhook support
- Team plans
- Enterprise features

---

## Week 1-4: REST API Development

### Create routes/api.js

```javascript
const express = require('express');
const router = express.Router();
const db = require('../database/init');

// API Key authentication
function authenticateAPI(req, res, next) {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({ error: 'API key required' });
  }

  // TODO: Verify API key from database
  req.userId = 1; // Placeholder
  next();
}

// Generate names via API
router.post('/api/v1/generate', authenticateAPI, async (req, res) => {
  const { businessIdea, keywords, quantity } = req.body;

  if (!businessIdea) {
    return res.status(400).json({ error: 'businessIdea is required' });
  }

  try {
    const prompt = `Generate ${quantity || 10} creative business names for: "${businessIdea}"
    Keywords: ${keywords || 'none'}
    Return ONLY the names, one per line.`;

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
        max_tokens: 500,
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
      .filter(name => name.trim().length > 0)
      .map(name => name.trim());

    res.json({
      success: true,
      data: {
        businessIdea,
        keywords,
        names,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate names' });
  }
});

module.exports = router;
```

### Create public/api-docs.html

```html
<!DOCTYPE html>
<html>
<head>
  <title>BrandSpark API Documentation</title>
  <style>
    body { font-family: Arial; margin: 40px; }
    .endpoint { background: #f5f5f5; padding: 20px; margin: 20px 0; border-radius: 8px; }
    code { background: #eee; padding: 2px 6px; border-radius: 3px; }
    pre { background: #1e1e1e; color: #d4d4d4; padding: 15px; border-radius: 8px; overflow-x: auto; }
  </style>
</head>
<body>
  <h1>BrandSpark API Documentation</h1>

  <h2>Authentication</h2>
  <p>All API requests require an API key in the <code>X-API-Key</code> header.</p>

  <div class="endpoint">
    <h3>POST /api/v1/generate</h3>
    <p>Generate creative business names.</p>
    <h4>Request:</h4>
    <pre>
curl -X POST https://api.brandspark.com/api/v1/generate \
  -H "X-API-Key: your_api_key" \
  -H "Content-Type: application/json" \
  -d '{
    "businessIdea": "sustainable fashion marketplace",
    "keywords": "eco,fashion",
    "quantity": 10
  }'
    </pre>
  </div>

  <h2>Pricing</h2>
  <table border="1" cellpadding="10">
    <tr>
      <th>Plan</th>
      <th>Price</th>
      <th>Requests/Month</th>
    </tr>
    <tr>
      <td>Starter</td>
      <td>$99/month</td>
      <td>10,000</td>
    </tr>
    <tr>
      <td>Professional</td>
      <td>$299/month</td>
      <td>100,000</td>
    </tr>
    <tr>
      <td>Enterprise</td>
      <td>Custom</td>
      <td>Unlimited</td>
    </tr>
  </table>
</body>
</html>
```

---

## Week 5-8: White-Label Solution

### Create routes/white-label.js

```javascript
const express = require('express');
const router = express.Router();
const db = require('../database/init');

router.post('/api/white-label/create', authenticateToken, async (req, res) => {
  const userId = req.userId;
  const { brandName, customDomain, logoUrl, primaryColor } = req.body;

  db.run(
    `INSERT INTO whiteLabelClients (userId, brandName, customDomain, logoUrl, primaryColor) 
     VALUES (?, ?, ?, ?, ?)`,
    [userId, brandName, customDomain, logoUrl, primaryColor],
    function(err) {
      if (err) return res.status(500).json({ error: 'Server error' });
      res.json({ success: true, clientId: this.lastID });
    }
  );
});

router.get('/white-label/:customDomain', (req, res) => {
  const { customDomain } = req.params;

  db.get(
    'SELECT * FROM whiteLabelClients WHERE customDomain = ?',
    [customDomain],
    (err, client) => {
      if (err || !client) {
        return res.status(404).send('Not found');
      }

      // Serve white-labeled version
      const html = generateWhiteLabelHTML(client);
      res.send(html);
    }
  );
});

function generateWhiteLabelHTML(client) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${client.brandName} - Business Name Generator</title>
      <style>
        :root {
          --primary-color: ${client.primaryColor};
        }
      </style>
    </head>
    <body>
      <header style="background: var(--primary-color);">
        <img src="${client.logoUrl}" alt="${client.brandName}">
        <h1>${client.brandName}</h1>
      </header>
      <!-- Rest of app with client branding -->
    </body>
    </html>
  `;
}

module.exports = router;
```

---

## Week 9-12: Integrations

### Zapier Integration

Create a Zapier app that allows users to:
- Trigger: New names generated
- Actions: Send email, create spreadsheet row, post to Slack

### Slack Integration

```javascript
const { App } = require('@slack/bolt');

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});

app.command('/brandspark', async ({ ack, body, client }) => {
  await ack();

  const businessIdea = body.text;
  const names = await generateNames(businessIdea);

  await client.chat.postMessage({
    channel: body.channel_id,
    text: `Generated names for "${businessIdea}":\n${names.join('\n')}`,
  });
});

app.start();
```

---

## Phase 6 Success Metrics

| Metric | Target |
| :--- | :--- |
| **API Customers** | 50-200 |
| **White-Label Customers** | 20-100 |
| **Monthly Revenue** | $20,000-100,000+ |

---

## Next Steps

After Phase 6, focus on:
- Customer support
- Product improvements based on feedback
- Scaling infrastructure
- Exploring new markets

Congratulations! You've built a complete, scalable SaaS business! 🎉

Good luck! 🚀
