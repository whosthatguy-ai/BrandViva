# BrandSpark Phase 4: SaaS Features (Month 2)
## User Authentication + Dashboard + Subscription Tier

**Goal:** Transform BrandSpark from a one-time purchase tool into a full SaaS platform with recurring revenue.

**Timeline:** 21 days

**Revenue Model:** $5/month subscription + $10 one-time PDF purchases

**Key Additions:**
- Email/password authentication with JWT
- User dashboard with generation history
- Saved names and favorites
- $5/month subscription tier with unlimited features
- User account management
- Billing history

---

## Pre-Phase 4 Checklist

- [ ] Phase 3 is live with 50+ paying customers
- [ ] SQLite database set up
- [ ] Stripe subscription products created
- [ ] Email service configured

---

## Day 1-2: Database Setup

### Install Dependencies

```bash
npm install sqlite3 bcryptjs jsonwebtoken
```

### Create database/init.js

```javascript
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../brandspark.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Database error:', err);
  } else {
    console.log('✅ Connected to SQLite database');
    initializeTables();
  }
});

function initializeTables() {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      lastLogin DATETIME
    )
  `);

  // Generations table (track user's generated names)
  db.run(`
    CREATE TABLE IF NOT EXISTS generations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      businessIdea TEXT NOT NULL,
      keywords TEXT,
      generatedNames TEXT,
      domainResults TEXT,
      socialResults TEXT,
      isFavorited BOOLEAN DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Purchases table (track PDF purchases)
  db.run(`
    CREATE TABLE IF NOT EXISTS purchases (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      email TEXT NOT NULL,
      businessName TEXT NOT NULL,
      pdfUrl TEXT,
      amount DECIMAL(10, 2),
      stripeTransactionId TEXT UNIQUE,
      status TEXT DEFAULT 'completed',
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // Subscriptions table
  db.run(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER UNIQUE,
      stripeSubscriptionId TEXT UNIQUE,
      status TEXT DEFAULT 'active',
      currentPeriodEnd DATETIME,
      cancelledAt DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);
}

module.exports = db;
```

---

## Day 2-3: Authentication System

### Create routes/auth.js

```javascript
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const db = require('../database/init');

// Sign up
router.post('/api/auth/signup', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    db.run(
      'INSERT INTO users (email, passwordHash) VALUES (?, ?)',
      [email, passwordHash],
      function(err) {
        if (err) {
          if (err.message.includes('UNIQUE')) {
            return res.status(400).json({ error: 'Email already exists' });
          }
          return res.status(500).json({ error: 'Server error' });
        }

        const token = jwt.sign(
          { userId: this.lastID, email },
          process.env.JWT_SECRET,
          { expiresIn: '30d' }
        );

        res.json({ 
          success: true,
          token, 
          userId: this.lastID, 
          email 
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Login
router.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    db.get(
      'SELECT * FROM users WHERE email = ?',
      [email],
      async (err, user) => {
        if (err || !user) {
          return res.status(401).json({ error: 'Invalid email or password' });
        }

        const passwordMatch = await bcrypt.compare(password, user.passwordHash);
        if (!passwordMatch) {
          return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Update last login
        db.run('UPDATE users SET lastLogin = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

        const token = jwt.sign(
          { userId: user.id, email: user.email },
          process.env.JWT_SECRET,
          { expiresIn: '30d' }
        );

        res.json({ 
          success: true,
          token, 
          userId: user.id, 
          email: user.email 
        });
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Verify token
router.post('/api/auth/verify', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ 
      valid: true, 
      userId: decoded.userId, 
      email: decoded.email 
    });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;
```

### Create middleware/auth.js

```javascript
const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    req.email = decoded.email;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

module.exports = { authenticateToken };
```

### Add to server.js

```javascript
const db = require('./database/init');
app.use(require('./routes/auth'));
```

### Update .env

```
JWT_SECRET=your-super-secret-key-change-this-in-production
```

---

## Day 3-4: Dashboard Backend

### Create routes/dashboard.js

```javascript
const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();
const db = require('../database/init');

// Get user's generation history
router.get('/api/dashboard/generations', authenticateToken, (req, res) => {
  const userId = req.userId;

  db.all(
    'SELECT * FROM generations WHERE userId = ? ORDER BY createdAt DESC LIMIT 50',
    [userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }

      const generations = (rows || []).map(row => ({
        ...row,
        generatedNames: JSON.parse(row.generatedNames || '[]'),
      }));

      res.json({ success: true, generations });
    }
  );
});

// Get user's purchases
router.get('/api/dashboard/purchases', authenticateToken, (req, res) => {
  const userId = req.userId;

  db.all(
    'SELECT * FROM purchases WHERE userId = ? ORDER BY createdAt DESC',
    [userId],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }

      res.json({ success: true, purchases: rows || [] });
    }
  );
});

// Favorite a generation
router.post('/api/dashboard/favorite/:generationId', authenticateToken, (req, res) => {
  const { generationId } = req.params;
  const userId = req.userId;

  db.run(
    'UPDATE generations SET isFavorited = 1 WHERE id = ? AND userId = ?',
    [generationId, userId],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }
      res.json({ success: true });
    }
  );
});

// Get user profile
router.get('/api/dashboard/profile', authenticateToken, (req, res) => {
  const userId = req.userId;

  db.get(
    'SELECT id, email, createdAt FROM users WHERE id = ?',
    [userId],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Server error' });
      }

      db.get(
        'SELECT * FROM subscriptions WHERE userId = ?',
        [userId],
        (err, subscription) => {
          res.json({
            success: true,
            user,
            subscription: subscription || null,
          });
        }
      );
    }
  );
});

module.exports = router;
```

### Add to server.js

```javascript
app.use(require('./routes/dashboard'));
```

---

## Day 4-5: Dashboard Frontend

### Create public/dashboard.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dashboard - BrandSpark</title>
  <link rel="stylesheet" href="/style.css">
  <style>
    .dashboard-container {
      display: grid;
      grid-template-columns: 250px 1fr;
      gap: 30px;
      margin-top: 30px;
    }

    .sidebar {
      background: #f5f5f5;
      padding: 20px;
      border-radius: 8px;
      height: fit-content;
    }

    .sidebar-menu {
      list-style: none;
      padding: 0;
    }

    .sidebar-menu li {
      margin-bottom: 10px;
    }

    .sidebar-menu button {
      width: 100%;
      padding: 10px;
      background: white;
      border: 1px solid #ddd;
      border-radius: 4px;
      cursor: pointer;
      text-align: left;
      transition: background 0.3s;
    }

    .sidebar-menu button:hover,
    .sidebar-menu button.active {
      background: #667eea;
      color: white;
    }

    .dashboard-content {
      background: white;
      padding: 30px;
      border-radius: 8px;
    }

    .generation-card {
      border: 1px solid #ddd;
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 15px;
    }

    .generation-names {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 15px 0;
    }

    .name-tag {
      background: #f0f0f0;
      padding: 8px 12px;
      border-radius: 4px;
      font-size: 14px;
    }

    .logout-btn {
      background: #ef4444;
      color: white;
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      margin-top: 20px;
      width: 100%;
    }

    @media (max-width: 768px) {
      .dashboard-container {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <header class="header">
      <div class="logo">✨ BrandSpark</div>
      <h1>Dashboard</h1>
    </header>

    <div class="dashboard-container">
      <div class="sidebar">
        <ul class="sidebar-menu">
          <li><button class="menu-btn active" onclick="showSection('generations')">My Generations</button></li>
          <li><button class="menu-btn" onclick="showSection('purchases')">My Purchases</button></li>
          <li><button class="menu-btn" onclick="showSection('profile')">Profile</button></li>
          <li><button class="menu-btn" onclick="showSection('subscription')">Subscription</button></li>
        </ul>
        <button class="logout-btn" onclick="logout()">Logout</button>
      </div>

      <div class="dashboard-content">
        <div id="generations-section">
          <h2>My Generations</h2>
          <div id="generationsList"></div>
        </div>

        <div id="purchases-section" style="display: none;">
          <h2>My Purchases</h2>
          <div id="purchasesList"></div>
        </div>

        <div id="profile-section" style="display: none;">
          <h2>Profile</h2>
          <div id="profileContent"></div>
        </div>

        <div id="subscription-section" style="display: none;">
          <h2>Subscription</h2>
          <div id="subscriptionContent"></div>
        </div>
      </div>
    </div>
  </div>

  <script>
    const token = localStorage.getItem('token');

    if (!token) {
      window.location.href = '/login.html';
    }

    async function loadGenerations() {
      const response = await fetch('/api/dashboard/generations', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const { generations } = await response.json();

      const html = generations.map(gen => `
        <div class="generation-card">
          <h3>${gen.businessIdea}</h3>
          <p><strong>Keywords:</strong> ${gen.keywords || 'None'}</p>
          <div class="generation-names">
            ${gen.generatedNames.map(name => `<span class="name-tag">${name}</span>`).join('')}
          </div>
          <p style="color: #999; font-size: 12px;">Generated: ${new Date(gen.createdAt).toLocaleDateString()}</p>
        </div>
      `).join('');

      document.getElementById('generationsList').innerHTML = html || '<p>No generations yet.</p>';
    }

    async function loadPurchases() {
      const response = await fetch('/api/dashboard/purchases', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const { purchases } = await response.json();

      const html = purchases.map(purchase => `
        <div class="generation-card">
          <h3>${purchase.businessName}</h3>
          <p><strong>Status:</strong> ${purchase.status}</p>
          <p><strong>Amount:</strong> $${purchase.amount}</p>
          <p style="color: #999; font-size: 12px;">Purchased: ${new Date(purchase.createdAt).toLocaleDateString()}</p>
        </div>
      `).join('');

      document.getElementById('purchasesList').innerHTML = html || '<p>No purchases yet.</p>';
    }

    async function loadProfile() {
      const response = await fetch('/api/dashboard/profile', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const { user, subscription } = await response.json();

      const html = `
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Member Since:</strong> ${new Date(user.createdAt).toLocaleDateString()}</p>
        <p><strong>Subscription:</strong> ${subscription ? 'Active' : 'Free'}</p>
      `;

      document.getElementById('profileContent').innerHTML = html;
    }

    function showSection(section) {
      document.querySelectorAll('[id$="-section"]').forEach(el => el.style.display = 'none');
      document.getElementById(`${section}-section`).style.display = 'block';

      document.querySelectorAll('.menu-btn').forEach(btn => btn.classList.remove('active'));
      event.target.classList.add('active');

      if (section === 'generations') loadGenerations();
      if (section === 'purchases') loadPurchases();
      if (section === 'profile') loadProfile();
    }

    function logout() {
      localStorage.removeItem('token');
      window.location.href = '/';
    }

    loadGenerations();
  </script>
</body>
</html>
```

### Create public/login.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login - BrandSpark</title>
  <link rel="stylesheet" href="/style.css">
  <style>
    .auth-container {
      max-width: 400px;
      margin: 60px auto;
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .auth-container h1 {
      text-align: center;
      margin-bottom: 30px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
    }

    input {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 16px;
    }

    button {
      width: 100%;
      padding: 12px;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
    }

    button:hover {
      background: #764ba2;
    }

    .auth-link {
      text-align: center;
      margin-top: 20px;
    }

    .auth-link a {
      color: #667eea;
      text-decoration: none;
    }

    .error {
      color: #ef4444;
      margin-bottom: 20px;
    }
  </style>
</head>
<body>
  <div class="auth-container">
    <h1>Login to BrandSpark</h1>
    <div id="error" class="error"></div>
    <form onsubmit="handleLogin(event)">
      <div class="form-group">
        <label>Email</label>
        <input type="email" id="email" required>
      </div>
      <div class="form-group">
        <label>Password</label>
        <input type="password" id="password" required>
      </div>
      <button type="submit">Login</button>
    </form>
    <div class="auth-link">
      Don't have an account? <a href="/signup.html">Sign up</a>
    </div>
  </div>

  <script>
    async function handleLogin(event) {
      event.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
          document.getElementById('error').textContent = data.error;
          return;
        }

        localStorage.setItem('token', data.token);
        window.location.href = '/dashboard.html';
      } catch (error) {
        document.getElementById('error').textContent = 'Error logging in';
      }
    }
  </script>
</body>
</html>
```

### Create public/signup.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sign Up - BrandSpark</title>
  <link rel="stylesheet" href="/style.css">
  <style>
    .auth-container {
      max-width: 400px;
      margin: 60px auto;
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    }

    .auth-container h1 {
      text-align: center;
      margin-bottom: 30px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 600;
    }

    input {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 16px;
    }

    button {
      width: 100%;
      padding: 12px;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
    }

    button:hover {
      background: #764ba2;
    }

    .auth-link {
      text-align: center;
      margin-top: 20px;
    }

    .auth-link a {
      color: #667eea;
      text-decoration: none;
    }

    .error {
      color: #ef4444;
      margin-bottom: 20px;
    }
  </style>
</head>
<body>
  <div class="auth-container">
    <h1>Create Account</h1>
    <div id="error" class="error"></div>
    <form onsubmit="handleSignup(event)">
      <div class="form-group">
        <label>Email</label>
        <input type="email" id="email" required>
      </div>
      <div class="form-group">
        <label>Password (min 6 characters)</label>
        <input type="password" id="password" required minlength="6">
      </div>
      <button type="submit">Sign Up</button>
    </form>
    <div class="auth-link">
      Already have an account? <a href="/login.html">Login</a>
    </div>
  </div>

  <script>
    async function handleSignup(event) {
      event.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      try {
        const response = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
          document.getElementById('error').textContent = data.error;
          return;
        }

        localStorage.setItem('token', data.token);
        window.location.href = '/dashboard.html';
      } catch (error) {
        document.getElementById('error').textContent = 'Error creating account';
      }
    }
  </script>
</body>
</html>
```

---

## Day 5-6: Stripe Subscription Integration

### Create routes/subscription.js

```javascript
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();
const db = require('../database/init');

router.post('/api/create-subscription', authenticateToken, async (req, res) => {
  const userId = req.userId;
  const email = req.email;

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'BrandSpark Premium',
              description: 'Unlimited name generations and features',
            },
            recurring: {
              interval: 'month',
              interval_count: 1,
            },
            unit_amount: 500, // $5/month
          },
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.BASE_URL}/dashboard.html`,
      cancel_url: `${process.env.BASE_URL}/dashboard.html`,
      customer_email: email,
      metadata: { userId },
    });

    res.json({ sessionId: session.id });
  } catch (error) {
    console.error('Stripe error:', error);
    res.status(500).json({ error: 'Failed to create subscription' });
  }
});

// Handle subscription webhook
router.post('/api/webhook-subscription', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook error:', err);
    return res.sendStatus(400);
  }

  if (event.type === 'customer.subscription.created') {
    const subscription = event.data.object;
    const userId = subscription.metadata.userId;

    db.run(
      'INSERT INTO subscriptions (userId, stripeSubscriptionId, status, currentPeriodEnd) VALUES (?, ?, ?, ?)',
      [userId, subscription.id, 'active', new Date(subscription.current_period_end * 1000)]
    );
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object;

    db.run(
      'UPDATE subscriptions SET status = ?, cancelledAt = CURRENT_TIMESTAMP WHERE stripeSubscriptionId = ?',
      ['cancelled', subscription.id]
    );
  }

  res.json({ received: true });
});

module.exports = router;
```

### Add to server.js

```javascript
app.use(require('./routes/subscription'));
```

---

## Day 6-7: Testing & Deployment

### Test Checklist

- [ ] Sign up works
- [ ] Login works
- [ ] Dashboard displays user data
- [ ] Subscription creation works
- [ ] Logout works
- [ ] Token expiration handled
- [ ] Mobile responsive

### Deploy

```bash
git add .
git commit -m "Phase 4: User authentication + dashboard + subscriptions"
git push
```

---

## Phase 4 Success Metrics

| Metric | Target |
| :--- | :--- |
| **Subscription Customers** | 50-200 |
| **Monthly Recurring Revenue** | $250-1,000 |
| **User Retention** | 60%+ |
| **Churn Rate** | < 10% |

---

## Next Steps

After Phase 4 is live:
1. Monitor subscription metrics
2. Gather user feedback
3. Prepare Phase 5 (SEO and growth)

Congratulations! You now have a full SaaS product! 🎉

Good luck! 🚀
