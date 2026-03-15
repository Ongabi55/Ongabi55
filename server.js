require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY || 'sk_test_your_key_here';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;

// In-memory store for donations (use a database in production)
const donations = [];

// ─── Routes ──────────────────────────────────────────────────────────────────

// Serve the donation page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Initialize a Paystack transaction
app.post('/api/donate/initialize', async (req, res) => {
  const { name, email, amount, message } = req.body;

  if (!name || !email || !amount) {
    return res.status(400).json({ status: false, message: 'Name, email, and amount are required.' });
  }

  const amountInKobo = Math.round(parseFloat(amount) * 100); // Paystack uses kobo (smallest unit)

  if (amountInKobo < 10000) { // Minimum ₦100
    return res.status(400).json({ status: false, message: 'Minimum donation amount is ₦100.' });
  }

  try {
    const response = await axios.post(
      'https://api.paystack.co/transaction/initialize',
      {
        email,
        amount: amountInKobo,
        metadata: {
          donor_name: name,
          donation_message: message || '',
          custom_fields: [
            { display_name: 'Donor Name', variable_name: 'donor_name', value: name },
            { display_name: 'Message', variable_name: 'donation_message', value: message || 'No message' },
          ],
        },
        callback_url: `${BASE_URL}/api/donate/verify`,
      },
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const { authorization_url, reference } = response.data.data;

    // Save pending donation
    donations.push({
      reference,
      name,
      email,
      amount: parseFloat(amount),
      message: message || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    return res.json({ status: true, authorization_url, reference });
  } catch (error) {
    console.error('Paystack init error:', error.response?.data || error.message);
    return res.status(500).json({ status: false, message: 'Failed to initialize payment. Please try again.' });
  }
});

// Verify payment after redirect from Paystack
app.get('/api/donate/verify', async (req, res) => {
  const { reference } = req.query;

  if (!reference) {
    return res.redirect('/error.html');
  }

  try {
    const response = await axios.get(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
      }
    );

    const { status, amount, customer, metadata } = response.data.data;

    // Update donation record
    const donation = donations.find((d) => d.reference === reference);
    if (donation) {
      donation.status = status === 'success' ? 'completed' : 'failed';
      donation.verifiedAt = new Date().toISOString();
    }

    if (status === 'success') {
      const donorName = metadata?.donor_name || customer.email;
      const amountNaira = (amount / 100).toLocaleString('en-NG', { minimumFractionDigits: 2 });
      return res.redirect(
        `/success.html?name=${encodeURIComponent(donorName)}&amount=${encodeURIComponent(amountNaira)}&ref=${reference}`
      );
    } else {
      return res.redirect('/error.html');
    }
  } catch (error) {
    console.error('Paystack verify error:', error.response?.data || error.message);
    return res.redirect('/error.html');
  }
});

// Paystack webhook for server-to-server verification
app.post('/api/webhook/paystack', express.raw({ type: 'application/json' }), (req, res) => {
  const hash = crypto
    .createHmac('sha512', PAYSTACK_SECRET_KEY)
    .update(req.body)
    .digest('hex');

  if (hash !== req.headers['x-paystack-signature']) {
    return res.status(401).send('Unauthorized');
  }

  const event = JSON.parse(req.body);

  if (event.event === 'charge.success') {
    const { reference } = event.data;
    const donation = donations.find((d) => d.reference === reference);
    if (donation && donation.status !== 'completed') {
      donation.status = 'completed';
      donation.verifiedAt = new Date().toISOString();
      console.log(`Webhook: Donation ${reference} confirmed.`);
    }
  }

  res.sendStatus(200);
});

// API: list recent donations (public — no sensitive info)
app.get('/api/donations', (req, res) => {
  const publicDonations = donations
    .filter((d) => d.status === 'completed')
    .map(({ name, amount, message, createdAt }) => ({ name, amount, message, createdAt }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 20);

  res.json({ status: true, data: publicDonations });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`Donation server running at http://localhost:${PORT}`);
});
