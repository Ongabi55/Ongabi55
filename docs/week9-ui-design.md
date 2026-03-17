# Week 9 – User Interface Design Pack
## GiveHope Donation Payment System

---

## Part 1: Screen List (Interface Inventory)

The GiveHope system consists of four main screens that support the full donation process — from entering donor details, through secure payment, to confirmation or failure handling.

| Screen Name | Purpose | Related Use Case |
|---|---|---|
| Donation Home Screen | Allows the donor to select or enter a donation amount, provide their name and email, optionally leave a message, and submit the donation form to initiate payment | Make a Donation |
| Paystack Payment Screen | Provides a secure, Paystack-hosted environment where the donor completes the transaction using their card or bank details | Process Payment |
| Donation Success Screen | Displays a personalised thank-you message with the donor's name, confirmed donation amount, and unique transaction reference after a successful payment | Confirm Payment |
| Payment Failed Screen | Notifies the donor that the payment could not be completed, assures them that no funds were deducted, and provides a link to retry the donation | Handle Payment Failure |

### Screen Descriptions

**1. Donation Home Screen** (`index.html` → route `/`)
This is the entry point of the system. It contains the GiveHope header, a donation form with quick-select preset amount buttons (₦500, ₦1,000, ₦2,500, ₦5,000), input fields for Full Name, Email Address, Donation Amount, and an optional Message field. It also includes a live-refreshing Recent Donors feed section that lists the most recent successful donors (auto-refreshes every 30 seconds). This screen maps directly to the **Make a Donation** use case.

**2. Paystack Payment Screen** (External — hosted by Paystack)
After the donor submits the form, the server initialises a transaction with Paystack and returns an `authorization_url`. The user is redirected to this Paystack-hosted page to enter card/bank details and authorise the payment. This screen is external to the application but is a critical step in the **Process Payment** use case.

**3. Donation Success Screen** (`success.html` → route `/success.html`)
Displayed after Paystack redirects back to the application with a successful payment reference. The server verifies the transaction server-side, then redirects the donor here. It shows a green checkmark icon, a personalised message (e.g., "Thank you, Jane! Your donation of ₦1,000.00 has been received."), the transaction reference number, and a "Make Another Donation" button. This screen maps to the **Confirm Payment** use case.

**4. Payment Failed Screen** (`error.html` → route `/error.html`)
Displayed when payment verification fails or the Paystack callback indicates an unsuccessful transaction. It shows a red cross icon, a clear message that no funds were deducted, and a "Try Again" button that returns the user to the Donation Home Screen. This screen maps to the **Handle Payment Failure** use case.

---

### Summary Table

| # | Screen Name | File | Route | Minimum Requirement Met |
|---|---|---|---|---|
| 1 | Donation Home Screen | `public/index.html` | `/` | ✔ Screen 1 |
| 2 | Paystack Payment Screen | External (Paystack) | `https://checkout.paystack.com/...` | ✔ Screen 2 |
| 3 | Donation Success Screen | `public/success.html` | `/success.html` | ✔ Screen 3 |
| 4 | Payment Failed Screen | `public/error.html` | `/error.html` | ✔ Screen 4 |

**Total: 4 screens** (exceeds the minimum requirement of 2)
