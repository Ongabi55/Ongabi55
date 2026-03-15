(() => {
  // ── DOM refs ──────────────────────────────────────────────
  const form       = document.getElementById('donationForm');
  const nameInput  = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const amountInput= document.getElementById('amount');
  const msgInput   = document.getElementById('message');
  const submitBtn  = document.getElementById('submitBtn');
  const btnText    = submitBtn.querySelector('.btn-text');
  const btnSpinner = submitBtn.querySelector('.btn-spinner');
  const formAlert  = document.getElementById('formAlert');
  const donorsList = document.getElementById('donorsList');
  const presetBtns = document.querySelectorAll('.preset-btn');

  // ── Amount preset buttons ─────────────────────────────────
  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      presetBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      amountInput.value = btn.dataset.amount;
      clearFieldError('amountError', amountInput);
    });
  });

  // Deselect preset if amount is typed manually
  amountInput.addEventListener('input', () => {
    presetBtns.forEach((b) => b.classList.remove('active'));
  });

  // ── Field validation ──────────────────────────────────────
  function showFieldError(errorId, field, msg) {
    document.getElementById(errorId).textContent = msg;
    field.classList.add('error');
  }

  function clearFieldError(errorId, field) {
    document.getElementById(errorId).textContent = '';
    field.classList.remove('error');
  }

  function validateForm() {
    let valid = true;

    if (!nameInput.value.trim()) {
      showFieldError('nameError', nameInput, 'Please enter your full name.');
      valid = false;
    } else {
      clearFieldError('nameError', nameInput);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailInput.value.trim())) {
      showFieldError('emailError', emailInput, 'Please enter a valid email address.');
      valid = false;
    } else {
      clearFieldError('emailError', emailInput);
    }

    const amount = parseFloat(amountInput.value);
    if (!amountInput.value || isNaN(amount) || amount < 100) {
      showFieldError('amountError', amountInput, 'Minimum donation is ₦100.');
      valid = false;
    } else {
      clearFieldError('amountError', amountInput);
    }

    return valid;
  }

  // ── Show / hide loading state ─────────────────────────────
  function setLoading(loading) {
    submitBtn.disabled = loading;
    btnText.classList.toggle('hidden', loading);
    btnSpinner.classList.toggle('hidden', !loading);
  }

  function showAlert(msg) {
    formAlert.textContent = msg;
    formAlert.className = 'alert alert-error';
    formAlert.classList.remove('hidden');
  }

  // ── Form submit ───────────────────────────────────────────
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    formAlert.classList.add('hidden');

    if (!validateForm()) return;

    setLoading(true);

    const payload = {
      name:    nameInput.value.trim(),
      email:   emailInput.value.trim(),
      amount:  parseFloat(amountInput.value),
      message: msgInput.value.trim(),
    };

    try {
      const res  = await fetch('/api/donate/initialize', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.status && data.authorization_url) {
        // Redirect to Paystack payment page
        window.location.href = data.authorization_url;
      } else {
        showAlert(data.message || 'Could not start payment. Please try again.');
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
      showAlert('Network error. Please check your connection and try again.');
      setLoading(false);
    }
  });

  // ── Load recent donors ────────────────────────────────────
  async function loadDonors() {
    try {
      const res  = await fetch('/api/donations');
      const data = await res.json();

      if (!data.status || !data.data.length) {
        donorsList.innerHTML = '<li class="donor-empty">No donations yet. Be the first!</li>';
        return;
      }

      donorsList.innerHTML = data.data.map((d) => {
        const initials = d.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
        const amount   = Number(d.amount).toLocaleString('en-NG', { minimumFractionDigits: 2 });
        const timeAgo  = formatTimeAgo(d.createdAt);

        return `
          <li class="donor-item">
            <div class="donor-avatar">${escapeHtml(initials)}</div>
            <div class="donor-info">
              <div class="donor-name">${escapeHtml(d.name)}</div>
              <div class="donor-amount">&#8358;${amount} &bull; ${timeAgo}</div>
              ${d.message ? `<div class="donor-message">"${escapeHtml(d.message)}"</div>` : ''}
            </div>
          </li>`;
      }).join('');
    } catch {
      donorsList.innerHTML = '<li class="donor-empty">Could not load donors.</li>';
    }
  }

  function escapeHtml(str) {
    const el = document.createElement('div');
    el.textContent = str;
    return el.innerHTML;
  }

  function formatTimeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins  = Math.floor(diff / 60000);
    if (mins < 1)   return 'just now';
    if (mins < 60)  return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)   return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  // Initial load + refresh every 30s
  loadDonors();
  setInterval(loadDonors, 30000);
})();
