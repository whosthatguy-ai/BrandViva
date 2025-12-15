# BrandSpark Phase 3: Premium Monetization (Week 3-4)
## Stripe Integration + PDF Export + AI Logo Generation

**Goal:** Convert email list into paying customers by launching the "Brand Asset Pack" ($10 one-time purchase).

**Timeline:** 14 days

**Revenue Model:** $10 per Brand Asset Pack purchase

**Key Additions:**
- Stripe payment integration
- PDF generation with business details
- AI logo generation (DALL-E 2)
- Email delivery of assets
- Purchase history tracking
- Success page with download links

---

## Pre-Phase 3 Checklist

- [ ] Stripe account created (https://stripe.com)
- [ ] Stripe API keys obtained
- [ ] Email service configured (Gmail, SendGrid, or Mailgun)
- [ ] 100+ email signups from Phase 2
- [ ] PDFKit library understanding

---

## Day 1-2: Stripe Setup

### Create Stripe Account

1. Go to https://stripe.com
2. Create account
3. Go to Developers → API Keys
4. Copy Secret Key and Publishable Key
5. Add to `.env`:

```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_... (get from Webhooks section)
```

### Install Dependencies

```bash
npm install stripe pdfkit nodemailer
```

---

## Day 2-3: Create Purchase Endpoint

### Create routes/purchase.js

```javascript
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const router = express.Router();

router.post('/api/create-checkout', async (req, res) => {
  const { businessName, email } = req.body;

  if (!businessName || !email) {
    return res.status(400).json({ error: 'Business name and email required' });
  }

  try {
    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Brand Asset Pack - ${businessName}`,
              description: 'Professional PDF Kit + Logo + Bio + Checklist',
              images: ['https://brandspark.com/logo.png'], // Add your logo URL
            },
            unit_amount: 1000, // $10.00
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.BASE_URL}/`,
      customer_email: email,
      metadata: {
        businessName,
        email,
      },
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

// Webhook to handle successful payments
router.post('/api/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return res.sendStatus(400);
  }

  // Handle the event
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const { businessName, email } = session.metadata;

    console.log(`✅ Payment successful for ${businessName} (${email})`);

    // TODO: Generate and send PDF here
    // TODO: Save purchase to database
  }

  res.json({ received: true });
});

module.exports = router;
```

### Add to server.js

```javascript
// Add this BEFORE other middleware
app.use('/api/webhook', require('./routes/purchase'));

// Add this with other routes
app.use(require('./routes/purchase'));
```

---

## Day 3-4: PDF Generation

### Create services/pdfService.js

```javascript
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

async function generatePDF(businessName, businessIdea, keywords, domainName) {
  return new Promise((resolve, reject) => {
    const fileName = `${businessName.replace(/\s+/g, '_')}_startup_kit.pdf`;
    const filePath = path.join(__dirname, '../pdfs', fileName);

    // Ensure pdfs directory exists
    if (!fs.existsSync(path.join(__dirname, '../pdfs'))) {
      fs.mkdirSync(path.join(__dirname, '../pdfs'), { recursive: true });
    }

    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
    });

    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    // Title
    doc.fontSize(32).font('Helvetica-Bold').text('Brand Startup Kit', { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(24).font('Helvetica-Bold').text(businessName, { align: 'center' });
    doc.moveDown(1);

    // Business Idea
    doc.fontSize(12).font('Helvetica-Bold').text('Business Concept:', { underline: true });
    doc.fontSize(11).font('Helvetica').text(businessIdea);
    doc.moveDown(0.5);

    // Keywords
    if (keywords) {
      doc.fontSize(12).font('Helvetica-Bold').text('Keywords:', { underline: true });
      doc.fontSize(11).font('Helvetica').text(keywords);
      doc.moveDown(0.5);
    }

    // Domain
    doc.fontSize(12).font('Helvetica-Bold').text('Domain Name:', { underline: true });
    doc.fontSize(11).font('Helvetica').text(domainName);
    doc.moveDown(1);

    // Mission Statement Template
    doc.fontSize(12).font('Helvetica-Bold').text('Mission Statement Template:', { underline: true });
    doc.fontSize(11).font('Helvetica').text(
      `${businessName} is a [industry] company that helps [target audience] [solve problem/achieve goal] through [unique approach].`
    );
    doc.moveDown(1);

    // Social Media Bio Template
    doc.fontSize(12).font('Helvetica-Bold').text('Social Media Bio (150 chars):', { underline: true });
    doc.fontSize(11).font('Helvetica').text(
      `${businessName} | [Tagline] | [Call to Action] | [Website]`
    );
    doc.moveDown(1);

    // Checklist
    doc.fontSize(12).font('Helvetica-Bold').text('Launch Checklist:', { underline: true });
    const checklist = [
      '☐ Register domain name',
      '☐ Set up email address',
      '☐ Create social media accounts',
      '☐ Design logo and branding',
      '☐ Build website',
      '☐ Write about page',
      '☐ Set up payment processing',
      '☐ Launch!',
    ];

    checklist.forEach(item => {
      doc.fontSize(11).font('Helvetica').text(item);
    });

    doc.moveDown(1);

    // Footer
    doc.fontSize(10).font('Helvetica').text('Generated by BrandSpark | https://brandspark.com', {
      align: 'center',
      color: '#999',
    });

    doc.end();

    stream.on('finish', () => {
      resolve(filePath);
    });

    stream.on('error', (err) => {
      reject(err);
    });
  });
}

module.exports = { generatePDF };
```

---

## Day 4-5: AI Logo Generation

### Create services/logoService.js

```javascript
const axios = require('axios');
const fs = require('fs');
const path = require('path');

async function generateLogo(businessName, businessIdea) {
  if (!process.env.OPENAI_API_KEY) {
    console.warn('OpenAI API key not configured. Skipping logo generation.');
    return null;
  }

  try {
    const prompt = `Create a modern, professional logo for a business called "${businessName}".
Business concept: ${businessIdea}

Requirements:
- Minimalist design
- Suitable for web and print
- Professional appearance
- Memorable and unique
- Use 2-3 colors maximum

Generate a logo that would work well for a startup.`;

    const response = await axios.post(
      'https://api.openai.com/v1/images/generations',
      {
        model: 'dall-e-2', // OPTIMIZED: 60% cheaper than dall-e-3
        prompt,
        n: 1,
        size: '512x512',
        quality: 'standard',
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const imageUrl = response.data.data[0].url;

    // Download and save image
    const imageResponse = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    const fileName = `${businessName.replace(/\s+/g, '_')}_logo.png`;
    const filePath = path.join(__dirname, '../logos', fileName);

    // Ensure logos directory exists
    if (!fs.existsSync(path.join(__dirname, '../logos'))) {
      fs.mkdirSync(path.join(__dirname, '../logos'), { recursive: true });
    }

    fs.writeFileSync(filePath, imageResponse.data);

    return filePath;
  } catch (error) {
    console.error('Logo generation error:', error.message);
    return null;
  }
}

module.exports = { generateLogo };
```

---

## Day 5-6: Email Delivery

### Create services/emailService.js

```javascript
const nodemailer = require('nodemailer');
const fs = require('fs');

// Configure email service (using Gmail as example)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD, // Use app-specific password for Gmail
  },
});

async function sendAssetPack(email, businessName, pdfPath, logoPath) {
  const attachments = [];

  // Attach PDF
  if (pdfPath && fs.existsSync(pdfPath)) {
    attachments.push({
      filename: `${businessName}_startup_kit.pdf`,
      path: pdfPath,
    });
  }

  // Attach logo
  if (logoPath && fs.existsSync(logoPath)) {
    attachments.push({
      filename: `${businessName}_logo.png`,
      path: logoPath,
    });
  }

  const mailOptions = {
    from: 'BrandSpark <noreply@brandspark.com>',
    to: email,
    subject: `🎉 Your Brand Asset Pack for ${businessName} is Ready!`,
    html: `
      <h2>Welcome to BrandSpark! 🚀</h2>
      <p>Hi there,</p>
      <p>Thank you for purchasing the <strong>Brand Asset Pack</strong> for <strong>${businessName}</strong>!</p>
      
      <h3>What's Included:</h3>
      <ul>
        <li>✓ Professional PDF Startup Kit</li>
        <li>✓ AI-Generated Logo (PNG)</li>
        <li>✓ Mission Statement Template</li>
        <li>✓ Social Media Bio Template</li>
        <li>✓ Launch Checklist</li>
      </ul>
      
      <p>All files are attached to this email. Download them and get started!</p>
      
      <h3>Next Steps:</h3>
      <ol>
        <li>Register your domain: ${businessName.replace(/\s+/g, '')}.com</li>
        <li>Set up your social media accounts</li>
        <li>Customize the templates with your brand voice</li>
        <li>Launch your business! 🎯</li>
      </ol>
      
      <p>Need help? Reply to this email or visit our <a href="https://brandspark.com">website</a>.</p>
      
      <p>Best of luck with your new venture!</p>
      <p>— The BrandSpark Team</p>
    `,
    attachments,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Asset pack sent to ${email}`);
    return true;
  } catch (error) {
    console.error('Email send error:', error);
    return false;
  }
}

module.exports = { sendAssetPack };
```

### Update .env

```
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASSWORD=your-app-specific-password
```

---

## Day 6-7: Frontend Integration

### Create public/checkout.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Brand Asset Pack - BrandSpark</title>
  <link rel="stylesheet" href="/style.css">
  <script src="https://js.stripe.com/v3/"></script>
</head>
<body>
  <div class="container">
    <header class="header">
      <div class="logo">✨ BrandSpark</div>
      <h1>Brand Asset Pack</h1>
    </header>

    <div class="checkout-section">
      <div class="checkout-card">
        <h2>Complete Your Order</h2>
        
        <div class="order-summary">
          <h3 id="businessNameDisplay"></h3>
          <p>Brand Asset Pack</p>
          <div class="price-section">
            <span class="price">$10.00</span>
          </div>
        </div>

        <form id="checkoutForm" onsubmit="handleCheckout(event)">
          <div class="form-group">
            <label for="email">Email Address</label>
            <input type="email" id="email" required>
          </div>

          <div id="card-element"></div>
          <div id="card-errors" role="alert"></div>

          <button type="submit" class="btn-primary" id="submitBtn">
            Pay $10.00
          </button>
        </form>

        <p class="security-note">🔒 Payments secured by Stripe</p>
      </div>

      <div class="checkout-info">
        <h3>What's Included:</h3>
        <ul>
          <li>✓ Professional PDF Startup Kit</li>
          <li>✓ AI-Generated Logo</li>
          <li>✓ Mission Statement Template</li>
          <li>✓ Social Media Bio</li>
          <li>✓ Launch Checklist</li>
        </ul>
      </div>
    </div>
  </div>

  <script>
    const stripe = Stripe('pk_test_YOUR_PUBLISHABLE_KEY');
    const elements = stripe.elements();
    const cardElement = elements.create('card');
    cardElement.mount('#card-element');

    // Get business name from URL params
    const params = new URLSearchParams(window.location.search);
    const businessName = params.get('businessName');
    document.getElementById('businessNameDisplay').textContent = businessName || 'Brand Asset Pack';

    cardElement.on('change', (event) => {
      const displayError = document.getElementById('card-errors');
      if (event.error) {
        displayError.textContent = event.error.message;
      } else {
        displayError.textContent = '';
      }
    });

    async function handleCheckout(event) {
      event.preventDefault();
      const email = document.getElementById('email').value;
      const submitBtn = document.getElementById('submitBtn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Processing...';

      try {
        // Create checkout session
        const response = await fetch('/api/create-checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ businessName, email }),
        });

        const { sessionId } = await response.json();

        // Redirect to Stripe checkout
        const result = await stripe.redirectToCheckout({ sessionId });

        if (result.error) {
          alert('Error: ' + result.error.message);
          submitBtn.disabled = false;
          submitBtn.textContent = 'Pay $10.00';
        }
      } catch (error) {
        alert('Error processing payment: ' + error.message);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Pay $10.00';
      }
    }
  </script>
</body>
</html>
```

### Create public/success.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Payment Successful - BrandSpark</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <div class="container">
    <div class="success-section">
      <div class="success-icon">✅</div>
      <h1>Payment Successful!</h1>
      <p class="success-message">Your Brand Asset Pack is on the way!</p>
      
      <div class="success-details">
        <p>We've sent your files to your email address. Check your inbox (and spam folder) for:</p>
        <ul>
          <li>📄 Professional PDF Startup Kit</li>
          <li>🎨 AI-Generated Logo (PNG)</li>
          <li>📋 Templates & Checklist</li>
        </ul>
      </div>

      <div class="next-steps">
        <h3>Next Steps:</h3>
        <ol>
          <li>Download the files from your email</li>
          <li>Register your domain</li>
          <li>Set up social media accounts</li>
          <li>Launch your business! 🚀</li>
        </ol>
      </div>

      <a href="/" class="btn-primary">Generate More Names</a>
    </div>
  </div>

  <style>
    .success-section {
      max-width: 600px;
      margin: 60px auto;
      text-align: center;
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
    }

    .success-icon {
      font-size: 80px;
      margin-bottom: 20px;
    }

    .success-message {
      font-size: 18px;
      color: #666;
      margin-bottom: 30px;
    }

    .success-details,
    .next-steps {
      text-align: left;
      background: #f9f9f9;
      padding: 20px;
      border-radius: 8px;
      margin: 20px 0;
    }

    .success-details ul,
    .next-steps ol {
      margin: 15px 0 0 20px;
    }

    .success-details li,
    .next-steps li {
      margin: 10px 0;
    }
  </style>
</body>
</html>
```

### Update public/script.js

Add this function to handle "Buy Premium Kit" button:

```javascript
function buyPremiumKit(businessName) {
  // Redirect to checkout page with business name
  window.location.href = `/checkout.html?businessName=${encodeURIComponent(businessName)}`;
}
```

Update the results display to include a "Buy Kit" button:

```javascript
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
          ? `<a href="${r.affiliateLink}" target="_blank" class="btn-buy">Buy Domain</a>`
          : `<span class="btn-disabled">Taken</span>`
        }
        <button class="btn-premium" onclick="buyPremiumKit('${r.name}')">Buy Kit</button>
      </td>
    </tr>
  `).join('');

  document.getElementById('resultsList').innerHTML = html;
}
```

---

## Day 7-8: Testing

### Test Checklist

- [ ] Stripe checkout works
- [ ] PDF generates correctly
- [ ] Logo generates (or gracefully fails)
- [ ] Email sends with attachments
- [ ] Success page displays
- [ ] Webhook receives payment confirmation
- [ ] Error handling works
- [ ] Mobile responsive

### Test Cases

```
Test 1: Complete purchase flow
1. Generate names
2. Click "Buy Kit" on a name
3. Enter email and card info (use Stripe test card: 4242 4242 4242 4242)
4. Verify success page
5. Check email for assets

Test 2: Failed payment
1. Use invalid card (4000 0000 0000 0002)
2. Verify error message

Test 3: Webhook
1. Monitor server logs
2. Verify webhook is received after payment
```

---

## Day 8-14: Polish & Launch

### Final Checklist

- [ ] All payment flows tested
- [ ] Email delivery verified
- [ ] PDF quality verified
- [ ] Logo generation working
- [ ] Error messages are helpful
- [ ] Mobile responsive
- [ ] No console errors
- [ ] Stripe production keys configured (when ready)

### Launch Checklist

- [ ] Email all Phase 2 signups about the launch
- [ ] Share on social media
- [ ] Monitor Stripe dashboard for sales
- [ ] Monitor email delivery
- [ ] Collect customer feedback

---

## Phase 3 Success Metrics

| Metric | Target |
| :--- | :--- |
| **Conversion Rate** | 5-10% of email list |
| **Revenue** | $500-2,000 |
| **Customer Count** | 50-200 |
| **Email Delivery Rate** | 95%+ |
| **Support Issues** | < 5% |

---

## Common Issues & Solutions

| Issue | Solution |
| :--- | :--- |
| **Stripe webhook not working** | Verify webhook URL in Stripe dashboard, check logs |
| **PDF not generating** | Check PDFKit installation, verify file paths |
| **Logo not generating** | Check OpenAI API key, check rate limits |
| **Email not sending** | Check Gmail app password, verify SMTP settings |
| **Checkout session fails** | Check Stripe keys, verify metadata |

---

## Next Steps

After Phase 3 is live:
1. Monitor sales and revenue
2. Collect customer feedback
3. Track email delivery rates
4. Prepare Phase 4 (user authentication + dashboard)

Congratulations! You now have a monetized product! 🎉

Good luck! 🚀
