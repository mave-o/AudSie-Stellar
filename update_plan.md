# Audsie Update Plan — Enhanced Features & Mobile Accessibility
## Integration of User Authentication, P2P Money Transfer, and Mobile Optimization

**Date:** 2026-05-22  
**Base Version:** Audsie v1.0 (Transaction Categorization + Soroban Contracts)  
**Update Scope:** Add authentication, P2P transfers, QR scanning, mobile-first accessibility  
**Target Timeline:** 2 weeks (incremental rollout)  
**Compatibility:** 100% backward compatible with existing categorization & audit systems  

---

## Table of Contents

1. [Executive Overview](#executive-overview)
2. [Update Scope & New Features](#update-scope--new-features)
3. [Architecture Modifications](#architecture-modifications)
4. [Design System & UI Guidelines](#design-system--ui-guidelines-reference-frontendrfrmd)
5. [Database Schema Enhancements](#database-schema-enhancements)
6. [Phase 0: Pre-Update Setup](#phase-0-pre-update-setup)
7. [Phase 1: User Authentication System](#phase-1-user-authentication-system)
8. [Phase 2: P2P Money Transfer Infrastructure](#phase-2-p2p-money-transfer-infrastructure)
9. [Phase 3: QR Code & Camera Scanner Integration](#phase-3-qr-code--camera-scanner-integration)
10. [Phase 4: Mobile Responsiveness & Accessibility](#phase-4-mobile-responsiveness--accessibility)
11. [Phase 5: Integration & Cross-Feature Testing](#phase-5-integration--cross-feature-testing)
12. [Rollout Strategy](#rollout-strategy)
13. [Backward Compatibility Matrix](#backward-compatibility-matrix)

---

## Executive Overview

### What's Being Added

**Audsie v2.0** enhances the existing blockchain-backed audit ledger with:

1. **Email-Based User Authentication**
   - Multi-user account support with persistent login state
   - Email-based signup/login with password-hashed credentials
   - Session management with JWT tokens (24-hour expiry)
   - Account recovery via email verification

2. **Peer-to-Peer Money Transfer**
   - **Route A:** QR code scanning → automatic recipient address detection
   - **Route B:** Manual wallet address entry with validation
   - Both routes anchor transfers to Soroban contract for immutability
   - Recipient notifications (email + in-app)

3. **QR Code Scanning**
   - In-app camera scanner using Web Cam API
   - Compatible with merchant QR codes (receive mode)
   - Compatible with third-party e-wallet QR codes (GCash, Maya, etc.)
   - Fallback: manual address entry for desktop users

4. **Mobile-First Accessibility**
   - Responsive design: desktop, tablet, phone
   - Touch-optimized UI (48px minimum tap targets)
   - Accessibility compliance (WCAG 2.1 AA)
   - Offline capability for transaction history
   - Dark mode support across all screens

### Key Constraints (Backward Compatibility)

- ✅ Existing wallet/transaction data unaffected
- ✅ Soroban contract interface unchanged
- ✅ Dashboard, Ledger, and categorization flows preserved
- ✅ QR code generation for receiving payments still works
- ⚠️ Database migrations are non-destructive
- ⚠️ Old user data auto-migrates to new auth system

### Timeline at a Glance

| Phase | Duration | Deliverables |
|---|---|---|
| **Phase 0: Setup** | 30 min | Environment config, migration plan, toolchain validation |
| **Phase 1: Authentication** | 3–4 hours | User tables, login/register screens, JWT middleware |
| **Phase 2: P2P Transfer** | 2–3 hours | Backend endpoints, Stellar payment logic, transfer history |
| **Phase 3: QR Scanning** | 1–2 hours | Camera API integration, scanner UI, address validation |
| **Phase 4: Mobile & A11y** | 3–4 hours | Responsive design, touch optimization, WCAG compliance |
| **Phase 5: Integration** | 2–3 hours | E2E testing, feature interaction, performance tuning |
| **Total** | **~12–17 hours** | **Full v2.0 feature set with zero data loss** |

**Buffer:** 2–3 hours for mobile testing and accessibility fixes.

---

## Update Scope & New Features

### Feature 1: Email-Based User Authentication

#### Requirements

- Users can sign up with email + password
- Users can log in across sessions (persistent state in localStorage with encryption)
- System stores multiple user accounts (each with unique Stellar wallet)
- Password reset via email link
- Session timeout after 24 hours of inactivity
- Integration with Supabase Auth (managed JWT)

#### User Flows

**Flow 1a: New User Registration**
```
1. User lands on /login → sees "Don't have an account? Sign up"
2. Clicks "Sign up" → redirected to /register
3. Enters email, password, confirm password
4. System validates email format, password strength (min 8 chars, 1 uppercase, 1 number)
5. Clicks "Create Account"
6. Backend creates Supabase user + Stellar keypair
7. Confirmation email sent to verify email
8. User clicks link in email → account activated
9. User redirected to /dashboard with wallet pre-created
```

**Flow 1b: Returning User Login**
```
1. User lands on /login
2. Enters email + password
3. Backend verifies credentials via Supabase
4. JWT token issued (24-hour expiry)
5. Token stored in localStorage (encrypted with user's password salt)
6. User redirected to /dashboard
7. Dashboard loads previous wallet state + balances from Stellar
```

**Flow 1c: Session Persistence**
```
1. User closes browser after logging in
2. User reopens website
3. App detects JWT in localStorage
4. Backend validates JWT signature
5. If valid: auto-login, load dashboard
6. If expired: redirect to /login with "Session expired" message
7. Merchant can "Remember me" to extend session to 7 days
```

#### Database Changes

New tables in Supabase:

```sql
-- Users table (replaces old merchants table)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,  -- bcrypt hash
  password_salt TEXT NOT NULL,
  display_name TEXT,
  stellar_public_key TEXT NOT NULL UNIQUE,
  stellar_secret_encrypted TEXT NOT NULL,  -- encrypted with password salt
  encryption_key_iv TEXT NOT NULL,  -- IV for AES encryption
  is_email_verified BOOLEAN DEFAULT FALSE,
  email_verification_token TEXT,  -- one-time token
  password_reset_token TEXT,  -- one-time token
  password_reset_expires_at TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sessions table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  jwt_token TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  remember_me BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Preferences table
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  theme TEXT DEFAULT 'light',  -- 'light' | 'dark' | 'auto'
  language TEXT DEFAULT 'en-PH',  -- 'en-PH' | 'fil' | 'zh'
  notifications_enabled BOOLEAN DEFAULT TRUE,
  email_notifications BOOLEAN DEFAULT TRUE,
  pin_code TEXT,  -- 4-digit PIN for additional security
  pin_code_enabled BOOLEAN DEFAULT FALSE,
  accessibility_font_size TEXT DEFAULT 'normal',  -- 'small' | 'normal' | 'large'
  accessibility_high_contrast BOOLEAN DEFAULT FALSE,
  accessibility_reduce_motion BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Link old merchants table to new users (migration)
ALTER TABLE merchants ADD COLUMN user_id UUID REFERENCES users(id);
ALTER TABLE transactions ADD COLUMN user_id UUID REFERENCES users(id);
```

### Feature 2: Peer-to-Peer Money Transfer

#### Requirements

- Users can send money to other Audsie users (by user email)
- Users can send money to any Stellar wallet (by address)
- Users can scan QR codes to auto-populate recipient address
- Transfer history tracked separately from payment received
- Transfers anchor to Soroban contract (tagged as "transfer" channel)
- Recipient receives in-app + email notification
- Transfer status: pending → confirmed → settlement

#### User Flows

**Flow 2a: Send via Email (P2P)**
```
1. User clicks "Send Money" → /send
2. Enters recipient email (e.g., "maria@sarisar.com")
3. Backend looks up recipient's public key in users table
4. Auto-populates recipient's Stellar address
5. User enters amount (in XLM or PHP)
6. System shows: recipient name, amount, fee (0.01 XLM)
7. User clicks "Send"
8. Transaction submitted to Stellar → settled in ~5 sec
9. Soroban contract records transfer with channel="p2p_transfer"
10. Recipient notified: email + in-app badge
11. User sees confirmation screen with Stellar Explorer link
```

**Flow 2b: Send via Scanned QR Code**
```
1. User clicks "Send Money" → /send
2. Clicks "Scan QR Code" button
3. Camera opens with live preview
4. User points camera at recipient's merchant QR
5. System recognizes QR format:
   - Stellar format: web+stellar:pay?destination=...
   - GCash format: QR code → address decoded
   - Maya format: QR code → address decoded
6. Recipient address auto-populated
7. User enters amount → "Send"
8. Transfer flows as in 2a
```

**Flow 2c: Send via Manual Address Entry**
```
1. User clicks "Send Money" → /send
2. Clicks "Enter Address Manually"
3. Pastes or types Stellar address (G...)
4. System validates address format
5. User enters amount → "Send"
6. Transfer flows as in 2a
```

#### New Database Tables

```sql
-- P2P Transfers (outbound money)
CREATE TABLE transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_user_id UUID NOT NULL REFERENCES users(id),
  recipient_user_id UUID REFERENCES users(id),  -- NULL if non-Audsie wallet
  recipient_address TEXT NOT NULL,  -- Stellar address
  recipient_email TEXT,  -- for in-app notification
  amount_xlm NUMERIC(18,7) NOT NULL,
  amount_php NUMERIC(12,2),
  fee_xlm NUMERIC(18,7) DEFAULT 0.01,
  status TEXT NOT NULL DEFAULT 'pending',  -- 'pending' | 'submitted' | 'confirmed' | 'failed'
  stellar_tx_hash TEXT,  -- from Stellar network
  soroban_ledger INT8,
  error_message TEXT,  -- if failed
  notes TEXT,  -- optional memo/description
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transfer History (read-only view of transfers)
CREATE VIEW transfer_history AS
SELECT 
  transfers.id,
  transfers.sender_user_id,
  transfers.recipient_user_id,
  users.email AS recipient_email,
  transfers.amount_xlm,
  transfers.status,
  transfers.created_at
FROM transfers
LEFT JOIN users ON transfers.recipient_user_id = users.id;

-- Transfer Notifications
CREATE TABLE transfer_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_user_id UUID NOT NULL REFERENCES users(id),
  transfer_id UUID NOT NULL REFERENCES transfers(id),
  notification_type TEXT NOT NULL,  -- 'received' | 'sent' | 'failed'
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Backend API Endpoints (New)

```
POST /api/transfers/send
  Body: {
    recipientEmail?: string,  -- for Audsie users
    recipientAddress: string,  -- Stellar address
    amountXLM: number,
    memo?: string
  }
  Response: { transferId, status, estimatedTime }
  Error: { code, message, validationErrors }

POST /api/transfers/scan-qr
  Body: { qrData: string }  -- raw QR code data
  Response: {
    format: 'stellar' | 'gcash' | 'maya' | 'unknown',
    extractedAddress?: string,
    extractedAmount?: number
  }

GET /api/transfers/history
  Query: { limit?, offset?, status? }
  Response: [ { id, recipient, amount, status, createdAt }, ... ]

GET /api/transfers/:id
  Response: { transferId, status, recipient, amount, txHash, stellarLink }

POST /api/transfers/:id/retry
  Response: { status, newTxHash }

GET /api/users/lookup
  Query: { email: string }
  Response: { userId, displayName, publicKey }  -- or 404

GET /api/notifications/transfer
  Query: { limit?, read?: boolean }
  Response: [ { id, type, message, createdAt, read }, ... ]

PUT /api/notifications/transfer/:id/read
  Response: { success }
```

### Feature 3: QR Code & Camera Scanner Integration

#### Requirements

- In-app QR code scanner for phones (using Web Cam API)
- Ability to scan both Audsie QR codes and third-party wallet QR codes
- Auto-detect QR format (Stellar, GCash, Maya, etc.)
- Fallback: manual address entry for desktop or camera-less devices
- Scanner UI with live preview, auto-focus, flash toggle
- Permission handling (camera access request)

#### Scanner Technology Stack

| Component | Technology | Rationale |
|---|---|---|
| Camera API | WebRTC / getUserMedia | Standard browser API, no plugins |
| QR Decoding | jsQR or zxing.js | Lightweight, works client-side |
| Format Detection | Regex patterns | Fast, no dependencies |
| UI Framework | React + Tailwind | Matches existing stack |

#### User Flows

**Flow 3a: In-App Scanner (Mobile)**
```
1. User on /send screen, clicks "Scan QR Code"
2. Browser requests camera permission
3. User grants permission
4. Scanner UI displays: live preview + crosshair overlay
5. User aims camera at QR code
6. System continuously scans preview frames
7. QR detected → system stops camera
8. Address extracted → auto-populates recipient field
9. User enters amount → "Send"
```

**Flow 3b: Desktop/No Camera**
```
1. User clicks "Scan QR Code"
2. System detects no camera or browser unsupported
3. Falls back to: "Upload QR image" or "Manual entry"
4. User chooses manual entry
5. Enters recipient address or email
```

**Flow 3c: Third-Party E-Wallet Scanning**
```
1. User receives GCash/Maya QR from friend
2. Opens Audsie, clicks "Send Money"
3. Scans QR using in-app scanner
4. System recognizes GCash/Maya format (via regex)
5. Extracts recipient address from QR payload
6. Shows: "Detected GCash account: 09XXXXXXXXX"
7. User confirms → enters amount → "Send"
8. Transfer routed to Stellar address linked to GCash account
```

#### Frontend Components (New)

```
src/components/QRScanner/
├── QRScanner.tsx           -- Main scanner UI
├── CameraPreview.tsx       -- Live video feed
├── PermissionPrompt.tsx    -- Camera permission request
├── ScannerOverlay.tsx      -- Crosshair + instructions
└── ScannerResults.tsx      -- Extracted data display

src/hooks/
├── useQRScanner.ts         -- QR detection logic
├── useCamera.ts            -- Camera permission & stream
└── useQRFormat.ts          -- Format detection (Stellar/GCash/Maya)

src/utils/
├── qrDecoder.ts            -- jsQR integration
└── formatDetector.ts       -- Regex-based format detection
```

### Feature 4: Mobile Responsiveness & Accessibility

#### Requirements

- **Responsive Design:**
  - Mobile-first approach (phone → tablet → desktop)
  - Breakpoints: 320px (phone), 640px (tablet), 1024px (desktop)
  - All UI elements visible and functional on any screen size
  - Touch-friendly tap targets (minimum 48px × 48px)
  - No horizontal scrolling on mobile

- **Accessibility (WCAG 2.1 AA):**
  - Keyboard navigation on all screens
  - Screen reader support (semantic HTML, ARIA labels)
  - Color contrast ratio ≥ 4.5:1 for normal text
  - Form labels properly associated with inputs
  - Error messages clear and actionable
  - Focus indicators visible (≥3px border)

- **Mobile Features:**
  - Offline transaction history (service worker)
  - Dark mode (respects system preference + manual toggle)
  - Large touch targets for fingers
  - Readable font sizes (≥16px on mobile)
  - Swipe gestures for navigation (optional)

#### Responsive Grid System

**Mobile-First Tailwind Breakpoints:**
```
sm: 640px   -- tablets & small devices
md: 768px   -- tablets
lg: 1024px  -- desktops
xl: 1280px  -- large desktops

Examples:
- grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3
- text-sm md:text-base lg:text-lg
- px-4 md:px-6 lg:px-8
- h-12 md:h-14 lg:h-16
```

#### Accessibility Checklist

- ✅ Semantic HTML: `<button>`, `<form>`, `<nav>`, `<main>`, `<footer>`
- ✅ ARIA labels: `aria-label`, `aria-describedby`, `aria-live`
- ✅ Focus management: Tab order logical, focus trap in modals
- ✅ Color contrast: All text meets 4.5:1 ratio
- ✅ Motion: Respects `prefers-reduced-motion`
- ✅ Form validation: Error messages in `aria-invalid`
- ✅ Images: All `<img>` have alt text
- ✅ Icons: Font icons have `role="presentation"` or hidden `<span>`

#### New Components (Responsive & Accessible)

```
src/components/common/
├── MobileNav.tsx           -- Bottom navigation for mobile
├── ResponsiveGrid.tsx      -- Tailwind grid wrapper
├── TouchButton.tsx         -- 48px × 48px buttons
├── AccessibleForm.tsx      -- Labeled inputs with validation
├── DarkModeToggle.tsx      -- Theme switcher
└── SkipToContent.tsx       -- A11y: skip nav link

src/hooks/
├── useResponsive.ts        -- Window size listener
├── useAccessibility.ts     -- WCAG compliance checks
└── useOffline.ts           -- Service worker integration

src/utils/
├── a11y.ts                 -- ARIA helper functions
└── responsive.ts           -- Breakpoint helpers
```

#### Mobile Navigation Pattern

```
Desktop:
┌────────────────────────────────┐
│ Audsie Logo | Dashboard | ... | User Menu |
└────────────────────────────────┘

Mobile:
┌─────────────────────────────────┐
│ Audsie (hamburger) |            | User |
└─────────────────────────────────┘
     [Content]
┌─────────────────────────────────┐
│ 🏠 📊 📤 ⚙️ (Bottom Nav)       │
└─────────────────────────────────┘
```

---

## Architecture Modifications

### Current Architecture (v1.0)

```
Frontend (React)
  ├── Unauthenticated access (no login)
  ├── Single wallet per session (localStorage)
  └── Dashboard → Ledger → Export

Backend (Node.js/Fastify) [Optional MVP]
  ├── Wallet management (generate keypairs)
  ├── QR generation
  └── Supabase integration

Stellar Network
  ├── Base Layer (XLM/PHPSC)
  └── Soroban Layer (categorization contracts)

Database (Supabase)
  ├── merchants table
  ├── transactions table
  ├── categories table (on-chain)
  └── transaction_categories table
```

### Updated Architecture (v2.0)

```
Frontend (React + Responsive)
  ├── Authentication Layer
  │   ├── /login (email + password)
  │   ├── /register (signup with verification)
  │   └── /password-reset
  │
  ├── Multi-User Wallets
  │   ├── Dashboard (per user)
  │   ├── Ledger (categorization preserved)
  │   ├── Send/Receive (new P2P flows)
  │   └── Export (audit report)
  │
  ├── Scanner Integration
  │   ├── QR Scanner (Camera API)
  │   ├── Format Detection
  │   └── Address Validation
  │
  └── Mobile + Accessibility
      ├── Responsive Design (Tailwind breakpoints)
      ├── Touch Optimization
      ├── Dark Mode
      ├── Screen Reader Support
      ├── Keyboard Navigation
      └── Offline Mode (Service Worker)

Backend (Node.js/Fastify)
  ├── Authentication Routes
  │   ├── POST /auth/register
  │   ├── POST /auth/login
  │   ├── POST /auth/logout
  │   └── POST /auth/verify-email
  │
  ├── User Management
  │   ├── GET /users/profile
  │   ├── PUT /users/profile
  │   └── GET /users/lookup (email → public key)
  │
  ├── Transfer Routes (NEW)
  │   ├── POST /transfers/send
  │   ├── GET /transfers/history
  │   └── POST /transfers/scan-qr
  │
  ├── Notification Routes (NEW)
  │   ├── GET /notifications/transfer
  │   └── PUT /notifications/:id/read
  │
  └── Existing Routes (unchanged)
      ├── Wallet, Transactions, Categories, Export

Stellar Network (unchanged)
  ├── Base Layer (XLM/PHPSC)
  └── Soroban Layer (categorization + transfers)

Database (Supabase + Schema Changes)
  ├── users (replaces merchants)
  ├── sessions (new)
  ├── user_preferences (new)
  ├── transfers (new P2P tracking)
  ├── transfer_notifications (new)
  ├── transactions (enhanced with user_id)
  ├── categories (enhanced with user_id)
  └── category_change_logs (unchanged)
```

### Data Flow Changes

**Before (v1.0):**
```
User Action → Frontend (localStorage) → Stellar → Soroban → Frontend
```

**After (v2.0):**
```
Login/Register → Session JWT → Frontend (encrypted localStorage + context)
                  ↓
User Action → Frontend + Validation → Backend API → Stellar → Soroban
                  ↓
            Backend logs to Supabase → Frontend updates UI
```

---

## Design System & UI Guidelines (Reference: frontend_refr.md)

### Design Philosophy & Visual Identity

**Audsie** follows a carefully curated design language from `frontend_refr.md` that communicates **trustworthiness, clarity, and modernity** while remaining warm and approachable for non-technical Filipino merchants. The design system uses two complementary aesthetic styles:

- **Glassmorphism** — For cards, modals, and overlays: frosted-glass panels with soft blur, translucent layering, and subtle inner borders. Conveys transparency and trust.
- **Neumorphism** — For interactive elements (buttons, PIN pads, input fields): soft extruded/inset surfaces using layered shadows. Conveys tactility and physicality.

**Critical Rule:** All new features (authentication screens, transfer flows, QR scanner UI, mobile components) **MUST** adhere to this design system. UI inconsistency breaks user trust in a financial app.

### Color Palette (Non-Negotiable)

| Role | Hex Value | Usage |
|---|---|---|
| **Primary Accent (Teal)** | `#00F5C4` | CTAs, active states, balance display, blockchain confirmations |
| **Accent Glow** | `rgba(0, 245, 196, 0.25)` | Glow effects, hover states, button shadows |
| **Surface Base** | `#E8ECEF` | Neumorphic button/card base (light variant) |
| **Glass Surface** | `rgba(255,255,255,0.12)` | Glassmorphic card fills |
| **Glass Border** | `rgba(255,255,255,0.25)` | Glassmorphic card borders |
| **Background Dark** | `#1A1E23` | Primary page backgrounds |
| **Background Mid** | `#232B32` | Secondary layered backgrounds |
| **Text Primary** | `#FFFFFF` | Headlines, amounts, primary text |
| **Text Secondary** | `#A0AABB` | Labels, captions, timestamps |
| **Text Dark** | `#2D3748` | Text on light neumorphic surfaces |
| **Success** | `#00F5C4` | Transaction confirmed, audit complete |
| **Warning** | `#F6AD55` | Pending transactions, flagged items |
| **Danger** | `#FC8181` | Failed transactions, critical alerts |

### Typography System (Mandatory Adherence)

| Role | Font Family | Weight | Size (Mobile) |
|---|---|---|---|
| **Display / Logo** | Syne | 700–800 | 28–36px |
| **Headings** | Syne | 600 | 20–24px |
| **Subheadings** | DM Sans | 500 | 16–18px |
| **Body / Labels** | DM Sans | 400 | 14–16px |
| **Captions / Timestamps** | DM Sans | 400 | 11–12px |
| **Amounts / Numbers** | DM Mono | 500 | 24–32px |
| **Transaction Hashes** | DM Mono | 400 | 10–11px |

**Import:** Use Google Fonts for `Syne`, `DM Sans`, `DM Mono`  
**Critical Rule:** All monetary values and blockchain hashes MUST use `DM Mono` exclusively

### Component Specifications

#### Glass Card (Glassmorphism)
```css
.glass-card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 20px;
  padding: 20px;
}
```

#### Neumorphic Button (Default)
```css
.neu-button {
  background: #E8ECEF;
  border-radius: 12px;
  border: none;
  box-shadow: 6px 6px 12px #b8bec7, -6px -6px 12px #ffffff;
  color: #2D3748;
  font-family: 'DM Sans', sans-serif;
  font-weight: 500;
  transition: box-shadow 0.15s ease;
}

.neu-button:active {
  box-shadow: inset 4px 4px 8px #b8bec7, inset -4px -4px 8px #ffffff;
}

.neu-button:hover {
  box-shadow: 6px 6px 12px #b8bec7, -6px -6px 12px #ffffff, 
              0 0 8px rgba(0, 245, 196, 0.2);
}
```

#### CTA Button (Teal Emphasis)
```css
.cta-button {
  background: #E8ECEF;
  border-radius: 12px;
  box-shadow: 6px 6px 12px #b8bec7, -6px -6px 12px #ffffff,
              0 0 20px rgba(0, 245, 196, 0.35);
  color: #00F5C4;
  font-family: 'DM Sans', sans-serif;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  transition: all 0.2s ease;
}

.cta-button:active {
  box-shadow: inset 4px 4px 8px #b8bec7, inset -4px -4px 8px #ffffff,
              0 0 20px rgba(0, 245, 196, 0.5);
  transform: scale(0.98);
}
```

#### Channel Tag Pills
```css
.tag-gcash   { background: rgba(0,143,251,0.15); color: #4FC3F7; }
.tag-maya    { background: rgba(76,175,80,0.15);  color: #81C784; }
.tag-cash    { background: rgba(255,183,77,0.15); color: #FFB74D; }
.tag-bank    { background: rgba(0,245,196,0.15);  color: #00F5C4; }
.tag-stellar { background: rgba(0,245,196,0.15);  color: #00F5C4; }

/* All tags */
border-radius: 20px;
padding: 4px 10px;
font-size: 11px;
font-family: 'DM Sans', sans-serif;
```

### Motion & Micro-Interactions

All new features MUST implement these micro-interactions for consistency:

| Interaction | Behavior | Duration |
|---|---|---|
| Page load | Cards fade + translate-Y, staggered 80ms per element | 300–500ms |
| Button press | Scale 0.97 + shadow switches to inset (neumorphic press) | 120ms ease |
| Drag start | Block lifts: scale 1.04, teal glow shadow | 150ms |
| Drop success | Target card pulses teal border, block slides in | 200ms ease-out |
| Form error | Input border blinks red, error message slides down | 150ms |
| Transaction confirmed | Teal checkmark pops in with spring scale (0.5 → 1.1 → 1.0) | 400ms |
| Balance card | Continuous slow shimmer sweep animation | 4s loop |

### Responsive Design Constraints (from frontend_refr.md)

**Main Container:**
```css
.app {
    width: 100%;
    max-width: 430px;
    min-width: 320px;
    min-height: 100vh;
    margin: 0 auto;
    background: #ffffff;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
}
```

**Mobile-First Tailwind Breakpoints:**
```
sm: 640px   -- tablets & small devices
md: 768px   -- tablets
lg: 1024px  -- desktops
xl: 1280px  -- large desktops
```

**Bottom Navigation (Fixed):**
```css
.bottom-nav {
    position: fixed;
    bottom: 0;
    width: 100%;
    max-width: 430px;
    height: 64px;
    background: white;
    display: flex;
    justify-content: space-around;
    align-items: center;
    border-top: 1px solid #e5e5e5;
}
```

### Spacing System (All Values Mandatory)

Use only these spacing values throughout the design:
```
4px, 8px, 12px, 16px, 20px, 24px, 32px
```

### Accessibility Requirements (WCAG 2.1 AA)

- **Tap Targets:** Minimum 48×48px (all buttons, interactive elements)
- **Font Size:** Never below 12px on mobile
- **Color Contrast:** Teal (`#00F5C4`) on dark backgrounds = 4.5:1+ contrast ratio
- **Focus Indicators:** All inputs show clear `:focus` ring in teal (≥3px)
- **Glass Fallback:** Dark-colored solid backgrounds for browsers without backdrop-filter support
- **Keyboard Navigation:** Tab order logical, focus traps in modals, skip-to-content link present

### Screen Layout Reference (from frontend_refr.md)

All new screens MUST follow these responsive rules:

**Login/Onboarding Screen:**
```css
.login-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 24px;
    min-height: 100vh;
}

.login-input {
    width: 100%;
    max-width: 320px;
    height: 48px;
}

.login-button {
    width: 100%;
    max-width: 320px;
    height: 48px;
    border-radius: 8px;
}
```

**Dashboard:**
```css
.dashboard {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.card {
    width: 100%;
    border-radius: 16px;
    padding: 16px;
}

.actions {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
}
```

**Transaction/Records Screen:**
```css
.records {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
}

.record-card {
    width: 100%;
    padding: 14px;
    border-radius: 12px;
}
```

### Dark Mode Support

All new features MUST support dark mode with system preference detection:

```javascript
// Respect system preference
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

// Allow manual override
localStorage.setItem('theme', 'dark' | 'light' | 'auto');

// Apply consistently to all new components
```

### Implementation Checklist for New Features

Before deploying any new feature (Auth, P2P Transfer, QR Scanner, etc.):

- ✅ All colors follow palette exactly
- ✅ Typography uses correct font families and sizes
- ✅ Buttons use neumorphic styling with teal CTA variants
- ✅ Cards use glassmorphic styling with proper blur and borders
- ✅ Spacing follows 4px/8px/12px/16px/20px/24px/32px system
- ✅ Mobile-first responsive design (320px → 430px → 768px → 1024px)
- ✅ All tap targets ≥48×48px
- ✅ Focus indicators visible (teal ring, ≥3px)
- ✅ Color contrast ≥4.5:1 for all text
- ✅ Micro-interactions implemented (fade, scale, slide)
- ✅ Dark mode toggle works consistently
- ✅ Bottom nav fixed, content scrollable
- ✅ No horizontal overflow on mobile

**Design System Owner:** Refer to `frontend_refr.md` as the canonical source. Any deviation requires explicit design review.

---

## Database Schema Enhancements

### Migration Strategy (Non-Destructive)

**Step 1: Create New Tables** (Existing data untouched)
```sql
-- Phase 1a: Create users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  display_name TEXT,
  stellar_public_key TEXT NOT NULL UNIQUE,
  stellar_secret_encrypted TEXT NOT NULL,
  encryption_key_iv TEXT NOT NULL,
  is_email_verified BOOLEAN DEFAULT FALSE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Phase 1b: Create sessions table
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  jwt_token TEXT NOT NULL,
  ip_address TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Phase 1c: Create user_preferences table
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  theme TEXT DEFAULT 'light',
  language TEXT DEFAULT 'en-PH',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Step 2: Create Transfer Tables**
```sql
-- Phase 2a: Create transfers table
CREATE TABLE transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_user_id UUID NOT NULL REFERENCES users(id),
  recipient_address TEXT NOT NULL,
  amount_xlm NUMERIC(18,7) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  stellar_tx_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Phase 2b: Create transfer_notifications table
CREATE TABLE transfer_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_user_id UUID NOT NULL REFERENCES users(id),
  transfer_id UUID NOT NULL REFERENCES transfers(id),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Step 3: Add Foreign Keys to Existing Tables**
```sql
-- Non-destructive: add new columns (nullable)
ALTER TABLE merchants ADD COLUMN user_id UUID REFERENCES users(id);
ALTER TABLE transactions ADD COLUMN user_id UUID REFERENCES users(id);
ALTER TABLE categories ADD COLUMN user_id UUID REFERENCES users(id);
```

**Step 4: Data Migration (Idempotent)**
```sql
-- Migrate merchants → users (one-time)
INSERT INTO users (
  email, 
  password_hash, 
  stellar_public_key,
  display_name,
  created_at
) SELECT 
  CONCAT(phone, '@migrate.audsie.app'), 
  'placeholder_hash',
  stellar_public_key,
  display_name,
  created_at
FROM merchants
WHERE user_id IS NULL
ON CONFLICT (email) DO NOTHING;

-- Link merchants to users
UPDATE merchants m
SET user_id = (
  SELECT id FROM users 
  WHERE email = CONCAT(m.phone, '@migrate.audsie.app')
)
WHERE user_id IS NULL;
```

**Step 5: Legacy Mode (Backward Compatibility)**
```
- Old merchants table remains (read-only for legacy queries)
- New endpoints use users table exclusively
- Migration queries auto-link old data to new system
```

### Complete Enhanced Schema

```sql
-- ========== AUTHENTICATION & USER MANAGEMENT ==========

-- Users (replaces merchants with enhanced fields)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  display_name TEXT,
  stellar_public_key TEXT NOT NULL UNIQUE,
  stellar_secret_encrypted TEXT NOT NULL,
  encryption_key_iv TEXT NOT NULL,
  is_email_verified BOOLEAN DEFAULT FALSE,
  email_verification_token TEXT,
  password_reset_token TEXT,
  password_reset_expires_at TIMESTAMPTZ,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Audit fields
  login_count INT DEFAULT 0,
  failed_login_attempts INT DEFAULT 0,
  is_locked BOOLEAN DEFAULT FALSE
);

-- Sessions for multi-device login
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  jwt_token TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  expires_at TIMESTAMPTZ NOT NULL,
  remember_me BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User preferences (theme, language, accessibility)
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  theme TEXT DEFAULT 'light',  -- 'light' | 'dark' | 'auto'
  language TEXT DEFAULT 'en-PH',
  notifications_enabled BOOLEAN DEFAULT TRUE,
  email_notifications BOOLEAN DEFAULT TRUE,
  pin_code_hash TEXT,
  pin_code_enabled BOOLEAN DEFAULT FALSE,
  accessibility_font_size TEXT DEFAULT 'normal',
  accessibility_high_contrast BOOLEAN DEFAULT FALSE,
  accessibility_reduce_motion BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========== TRANSACTION & TRANSFER MANAGEMENT ==========

-- Enhanced transactions (with user_id link)
ALTER TABLE transactions ADD COLUMN user_id UUID REFERENCES users(id);
ALTER TABLE transactions ADD COLUMN direction_type TEXT;  -- 'received' | 'sent'

-- P2P Transfers (new)
CREATE TABLE transfers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_user_id UUID NOT NULL REFERENCES users(id),
  recipient_user_id UUID REFERENCES users(id),  -- NULL if external address
  recipient_address TEXT NOT NULL,
  recipient_email TEXT,
  amount_xlm NUMERIC(18,7) NOT NULL,
  amount_php NUMERIC(12,2),
  fee_xlm NUMERIC(18,7) DEFAULT 0.01,
  status TEXT NOT NULL DEFAULT 'pending',  -- 'pending' | 'submitted' | 'confirmed' | 'failed'
  stellar_tx_hash TEXT,
  soroban_ledger INT8,
  error_message TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transfer notifications
CREATE TABLE transfer_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_user_id UUID NOT NULL REFERENCES users(id),
  transfer_id UUID NOT NULL REFERENCES transfers(id),
  notification_type TEXT NOT NULL,  -- 'received' | 'sent' | 'failed'
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========== CATEGORIZATION (UNCHANGED STRUCTURE) ==========

-- Categories with user_id link
ALTER TABLE categories ADD COLUMN user_id UUID REFERENCES users(id);

-- Transaction categories (unchanged)
-- (Links transactions to their category assignments)

-- Category change logs (unchanged)
-- (Audit trail for retagging operations)

-- ========== QR CODE & DEVICE MANAGEMENT ==========

-- QR configs per user
CREATE TABLE qr_configs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  qr_payload TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Device tokens for push notifications
CREATE TABLE device_tokens (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_type TEXT NOT NULL,  -- 'web' | 'ios' | 'android'
  push_token TEXT UNIQUE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========== AUDIT & SECURITY ==========

-- Login audit log
CREATE TABLE login_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  email TEXT,
  ip_address TEXT,
  user_agent TEXT,
  status TEXT,  -- 'success' | 'failure' | 'mfa_pending'
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transfer audit log
CREATE TABLE transfer_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  transfer_id UUID NOT NULL REFERENCES transfers(id),
  action TEXT,  -- 'created' | 'submitted' | 'confirmed' | 'failed' | 'retried'
  details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ========== ROW LEVEL SECURITY (RLS) ==========

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfer_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_configs ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Users see only their own data
CREATE POLICY user_self_read ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY user_self_update ON users FOR UPDATE
  USING (auth.uid() = id);

-- RLS Policy: Sessions tied to user
CREATE POLICY session_user_only ON sessions FOR SELECT
  USING (auth.uid() = user_id);

-- RLS Policy: Transfers visible to sender/recipient
CREATE POLICY transfer_visibility ON transfers FOR SELECT
  USING (
    auth.uid() = sender_user_id OR
    auth.uid() = recipient_user_id
  );

-- ========== INDEXES FOR PERFORMANCE ==========

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_public_key ON users(stellar_public_key);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_jwt ON sessions(jwt_token);
CREATE INDEX idx_transfers_sender ON transfers(sender_user_id);
CREATE INDEX idx_transfers_recipient ON transfers(recipient_user_id);
CREATE INDEX idx_transfers_status ON transfers(status);
CREATE INDEX idx_transfer_notifications_recipient ON transfer_notifications(recipient_user_id);
CREATE INDEX idx_transfer_notifications_read ON transfer_notifications(is_read);
CREATE INDEX idx_login_audit_user_id ON login_audit_logs(user_id);
```

---

## Phase 0: Pre-Update Setup

### 0.1 Backup Existing Data

Before any schema changes, create a snapshot:

```bash
# Export current database schema & data
pg_dump \
  -h $SUPABASE_HOST \
  -U $SUPABASE_USER \
  -d $SUPABASE_DB \
  > backup_v1.0_$(date +%Y%m%d_%H%M%S).sql

# Verify export
ls -lh backup_v1.0_*.sql
```

### 0.2 Environment Configuration

Update `.env` with new keys:

```bash
# ========== NEW ENVIRONMENT VARIABLES ==========

# Authentication
SUPABASE_JWT_SECRET=your_32_char_secret_key_here_
SUPABASE_JWT_EXPIRY=86400  # 24 hours in seconds
JWT_ALGORITHM=HS256

# Email Service
SENDGRID_API_KEY=your_sendgrid_key
EMAIL_FROM_ADDRESS=noreply@audsie.app
EMAIL_FROM_NAME=Audsie Support

# Encryption
ENCRYPTION_ALGORITHM=aes-256-cbc
ENCRYPTION_KEY=your_32_char_encryption_key_here

# Transfer Limits
MAX_TRANSFER_AMOUNT_XLM=10000
MIN_TRANSFER_AMOUNT_XLM=0.1
TRANSFER_FEE_XLM=0.01

# QR Scanning
QR_SCANNER_TIMEOUT_MS=30000
QR_MIN_ACCURACY=0.85

# API Rate Limiting
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100

# ========== KEEP EXISTING VARIABLES ==========

STELLAR_NETWORK=testnet
HORIZON_URL=https://horizon-testnet.stellar.org
SOROBAN_RPC_URL=https://soroban-testnet.stellar.org
VITE_CONTRACT_ID=CXXX...
```

### 0.3 Dependencies Installation

**Backend (Node.js):**
```bash
cd backend

# Add new packages
npm install bcryptjs jsonwebtoken @sendgrid/mail helmet \
  cors dotenv-safe joi zod

# DevDependencies
npm install --save-dev @types/bcryptjs @types/jsonwebtoken

# Update existing
npm update
```

**Frontend (React):**
```bash
cd frontend

# QR Scanner dependencies
npm install jsqr html5-qrcode zxing-js/library

# Camera/PWA support
npm install workbox-window

# Form validation
npm install zod @hookform/resolvers

# Toast notifications
npm install react-hot-toast

# Update existing
npm update
```

### 0.4 Verify Backward Compatibility

**Checklist:**
- ✅ Existing wallet private keys still accessible
- ✅ Old transactions not modified
- ✅ Soroban contracts still deployable
- ✅ Dashboard loads without authentication (legacy mode)
- ✅ Categorization system unaffected

**Test Commands:**
```bash
# Test existing wallet creation
npm run test:wallet:legacy

# Test existing transaction queries
npm run test:transactions:legacy

# Test Soroban contract interaction
npm run test:soroban:legacy

# Test dashboard load without auth
npm run test:dashboard:anonymous
```

---

## Phase 1: User Authentication System

### 1.1 Backend Authentication Routes

Create `backend/src/routes/auth.ts`:

```typescript
import { FastifyInstance } from 'fastify';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { supabase } from '../utils/supabase';
import { sendVerificationEmail, sendPasswordResetEmail } from '../utils/email';
import { encryptStellarSecret, decryptStellarSecret } from '../utils/encryption';
import { Keypair } from '@stellar/stellar-sdk';

// Validation schemas
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  displayName: z.string().min(2).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
  rememberMe: z.boolean().optional(),
});

const resetPasswordSchema = z.object({
  email: z.string().email(),
});

const confirmResetSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(8),
});

export async function authRoutes(fastify: FastifyInstance) {
  // ========== REGISTER ==========
  fastify.post('/auth/register', async (request, reply) => {
    try {
      const { email, password, displayName } = registerSchema.parse(request.body);

      // Check if user exists
      const existingUser = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existingUser.data) {
        return reply.code(409).send({
          error: 'Email already registered',
          code: 'EMAIL_EXISTS',
        });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // Generate Stellar keypair
      const keypair = Keypair.random();

      // Encrypt Stellar secret
      const { encrypted, iv } = encryptStellarSecret(
        keypair.secret(),
        password // Use password as encryption key
      );

      // Create verification token
      const verificationToken = jwt.sign(
        { email },
        process.env.SUPABASE_JWT_SECRET!,
        { expiresIn: '24h' }
      );

      // Insert user
      const { data: user, error } = await supabase
        .from('users')
        .insert({
          email,
          password_hash: passwordHash,
          password_salt: salt,
          display_name: displayName || email.split('@')[0],
          stellar_public_key: keypair.publicKey(),
          stellar_secret_encrypted: encrypted,
          encryption_key_iv: iv,
          email_verification_token: verificationToken,
          is_email_verified: false,
        })
        .select('id, email, display_name, stellar_public_key')
        .single();

      if (error) throw error;

      // Send verification email
      await sendVerificationEmail(email, verificationToken);

      return reply.code(201).send({
        success: true,
        message: 'Registration successful. Check your email to verify.',
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
        },
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(400).send({
        error: 'Registration failed',
        details: error instanceof z.ZodError ? error.errors : 'Unknown error',
      });
    }
  });

  // ========== VERIFY EMAIL ==========
  fastify.post('/auth/verify-email', async (request, reply) => {
    try {
      const { token } = z.object({ token: z.string() }).parse(request.body);

      const decoded = jwt.verify(token, process.env.SUPABASE_JWT_SECRET!) as {
        email: string;
      };

      const { error } = await supabase
        .from('users')
        .update({
          is_email_verified: true,
          email_verification_token: null,
        })
        .eq('email', decoded.email);

      if (error) throw error;

      return reply.code(200).send({
        success: true,
        message: 'Email verified successfully.',
      });
    } catch (error) {
      return reply.code(400).send({
        error: 'Email verification failed',
      });
    }
  });

  // ========== LOGIN ==========
  fastify.post('/auth/login', async (request, reply) => {
    try {
      const { email, password, rememberMe } = loginSchema.parse(request.body);

      // Fetch user
      const { data: user, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (error || !user) {
        return reply.code(401).send({
          error: 'Invalid credentials',
        });
      }

      // Verify password
      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        return reply.code(401).send({
          error: 'Invalid credentials',
        });
      }

      if (!user.is_email_verified) {
        return reply.code(403).send({
          error: 'Email not verified. Check your inbox.',
        });
      }

      // Generate JWT
      const jwtToken = jwt.sign(
        {
          sub: user.id,
          email: user.email,
          publicKey: user.stellar_public_key,
        },
        process.env.SUPABASE_JWT_SECRET!,
        {
          expiresIn: rememberMe ? '7d' : '24h',
          algorithm: 'HS256',
        }
      );

      // Store session
      const expiresAt = new Date();
      expiresAt.setDate(
        expiresAt.getDate() + (rememberMe ? 7 : 1)
      );

      await supabase.from('sessions').insert({
        user_id: user.id,
        jwt_token: jwtToken,
        ip_address: request.ip,
        user_agent: request.headers['user-agent'],
        expires_at: expiresAt.toISOString(),
        remember_me: rememberMe || false,
      });

      // Update last login
      await supabase
        .from('users')
        .update({ last_login_at: new Date().toISOString() })
        .eq('id', user.id);

      return reply.code(200).send({
        success: true,
        token: jwtToken,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.display_name,
          publicKey: user.stellar_public_key,
        },
        expiresIn: rememberMe ? 604800 : 86400,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.code(400).send({
        error: 'Login failed',
      });
    }
  });

  // ========== LOGOUT ==========
  fastify.post('/auth/logout', async (request, reply) => {
    try {
      const token = request.headers.authorization?.split(' ')[1];
      if (!token) {
        return reply.code(400).send({ error: 'No token provided' });
      }

      await supabase
        .from('sessions')
        .delete()
        .eq('jwt_token', token);

      return reply.code(200).send({ success: true });
    } catch (error) {
      return reply.code(400).send({ error: 'Logout failed' });
    }
  });

  // ========== PASSWORD RESET REQUEST ==========
  fastify.post('/auth/request-password-reset', async (request, reply) => {
    try {
      const { email } = resetPasswordSchema.parse(request.body);

      const { data: user } = await supabase
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (!user) {
        return reply.code(200).send({
          message: 'If email exists, reset link sent',
        }); // Don't reveal if email exists
      }

      const resetToken = jwt.sign(
        { email },
        process.env.SUPABASE_JWT_SECRET!,
        { expiresIn: '1h' }
      );

      await supabase
        .from('users')
        .update({
          password_reset_token: resetToken,
          password_reset_expires_at: new Date(Date.now() + 3600000).toISOString(),
        })
        .eq('id', user.id);

      await sendPasswordResetEmail(email, resetToken);

      return reply.code(200).send({
        message: 'Password reset email sent',
      });
    } catch (error) {
      return reply.code(400).send({ error: 'Reset request failed' });
    }
  });

  // ========== PASSWORD RESET CONFIRM ==========
  fastify.post('/auth/confirm-password-reset', async (request, reply) => {
    try {
      const { token, newPassword } = confirmResetSchema.parse(request.body);

      const decoded = jwt.verify(token, process.env.SUPABASE_JWT_SECRET!) as {
        email: string;
      };

      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(newPassword, salt);

      const { error } = await supabase
        .from('users')
        .update({
          password_hash: passwordHash,
          password_salt: salt,
          password_reset_token: null,
          password_reset_expires_at: null,
        })
        .eq('email', decoded.email);

      if (error) throw error;

      return reply.code(200).send({
        success: true,
        message: 'Password reset successful',
      });
    } catch (error) {
      return reply.code(400).send({
        error: 'Password reset failed',
      });
    }
  });
}
```

### 1.2 Frontend Login & Register Components

Create `frontend/src/components/Auth/Login.tsx`:

```typescript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password required'),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginScreen() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || 'Login failed');
        return;
      }

      const { token, user } = await response.json();

      // Store JWT in localStorage (encrypted)
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));

      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Login failed');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center px-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-8">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">Audsie</h1>
        <p className="text-center text-gray-600 mb-8">Blockchain-Powered Audit Ledger</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
              Email Address
            </label>
            <input
              {...register('email')}
              type="email"
              id="email"
              placeholder="you@example.com"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby="email-error"
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-2">
              Password
            </label>
            <input
              {...register('password')}
              type="password"
              id="password"
              placeholder="••••••••"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              aria-invalid={errors.password ? 'true' : 'false'}
              aria-describedby="password-error"
            />
            {errors.password && (
              <p id="password-error" className="mt-1 text-sm text-red-600">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Remember Me */}
          <div className="flex items-center">
            <input
              {...register('rememberMe')}
              type="checkbox"
              id="rememberMe"
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <label htmlFor="rememberMe" className="ml-2 text-sm text-gray-700">
              Remember me for 7 days
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition disabled:opacity-50"
          >
            {isSubmitting ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        {/* Sign Up Link */}
        <p className="text-center text-gray-600 mt-6">
          Don't have an account?{' '}
          <button
            onClick={() => navigate('/register')}
            className="text-blue-600 hover:underline font-semibold"
          >
            Sign up
          </button>
        </p>

        {/* Password Reset Link */}
        <p className="text-center text-gray-600 mt-2">
          <button
            onClick={() => navigate('/forgot-password')}
            className="text-blue-600 hover:underline text-sm"
          >
            Forgot password?
          </button>
        </p>
      </div>
    </div>
  );
}
```

Create `frontend/src/components/Auth/Register.tsx`:

```typescript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterScreen() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          displayName: data.displayName,
          password: data.password,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || 'Registration failed');
        return;
      }

      toast.success('Account created! Check your email to verify.');
      navigate('/login');
    } catch (error) {
      toast.error('Registration failed');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-8">
        <h1 className="text-3xl font-bold text-center text-gray-900 mb-2">Audsie</h1>
        <p className="text-center text-gray-600 mb-8">Create Your Account</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Display Name */}
          <div>
            <label htmlFor="displayName" className="block text-sm font-medium text-gray-900 mb-1">
              Full Name
            </label>
            <input
              {...register('displayName')}
              type="text"
              id="displayName"
              placeholder="Maria Garcia"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            {errors.displayName && (
              <p className="mt-1 text-sm text-red-600">{errors.displayName.message}</p>
            )}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-1">
              Email Address
            </label>
            <input
              {...register('email')}
              type="email"
              id="email"
              placeholder="you@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-900 mb-1">
              Password
            </label>
            <input
              {...register('password')}
              type="password"
              id="password"
              placeholder="••••••••"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            {errors.password && (
              <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
            )}
            <p className="mt-2 text-xs text-gray-500">
              Min 8 characters, 1 uppercase, 1 number
            </p>
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-900 mb-1">
              Confirm Password
            </label>
            <input
              {...register('confirmPassword')}
              type="password"
              id="confirmPassword"
              placeholder="••••••••"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg mt-6 disabled:opacity-50"
          >
            {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-gray-600 mt-6 text-sm">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-blue-600 hover:underline font-semibold"
          >
            Log in
          </button>
        </p>
      </div>
    </div>
  );
}
```

### 1.3 JWT Middleware

Create `backend/src/middleware/authMiddleware.ts`:

```typescript
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import jwt from 'jsonwebtoken';

declare module 'fastify' {
  interface FastifyRequest {
    user?: {
      sub: string;
      email: string;
      publicKey: string;
    };
  }
}

export async function authMiddleware(
  fastify: FastifyInstance
) {
  fastify.decorate('authenticate', async function (
    request: FastifyRequest,
    reply: FastifyReply
  ) {
    try {
      const token = request.headers.authorization?.split(' ')[1];
      if (!token) {
        return reply.code(401).send({ error: 'No token provided' });
      }

      const decoded = jwt.verify(
        token,
        process.env.SUPABASE_JWT_SECRET!
      ) as {
        sub: string;
        email: string;
        publicKey: string;
      };

      request.user = decoded;
    } catch (error) {
      return reply.code(401).send({ error: 'Invalid token' });
    }
  });
}
```

---

## Phase 2: P2P Money Transfer Infrastructure

### 2.1 Backend Transfer Routes

Create `backend/src/routes/transfers.ts`:

```typescript
import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { supabase } from '../utils/supabase';
import { recordTransferOnChain } from '../utils/soroban';
import { fetchUser } from '../utils/users';
import { sendTransferNotificationEmail } from '../utils/email';
import { validateStellarAddress } from '../utils/stellar';
import { Keypair, Networks, TransactionBuilder, BASE_FEE } from '@stellar/stellar-sdk';
import { horizonServer } from '../utils/stellar';

const sendTransferSchema = z.object({
  recipientEmail: z.string().email().optional(),
  recipientAddress: z.string().optional(),
  amountXLM: z.number().min(0.1).max(10000),
  memo: z.string().max(255).optional(),
}).refine(
  (data) => data.recipientEmail || data.recipientAddress,
  'Either recipientEmail or recipientAddress is required'
);

export async function transferRoutes(fastify: FastifyInstance, options: any) {
  // Require authentication for all transfer routes
  fastify.addHook('preHandler', fastify.authenticate);

  // ========== SEND TRANSFER ==========
  fastify.post<{ Body: z.infer<typeof sendTransferSchema> }>(
    '/transfers/send',
    async (request, reply) => {
      if (!request.user) {
        return reply.code(401).send({ error: 'Not authenticated' });
      }

      try {
        const { recipientEmail, recipientAddress, amountXLM, memo } = sendTransferSchema.parse(
          request.body
        );

        const sender = await fetchUser(request.user.sub);
        if (!sender) {
          return reply.code(404).send({ error: 'Sender not found' });
        }

        // Resolve recipient address
        let finalRecipientAddress = recipientAddress;
        let recipientUser = null;

        if (recipientEmail) {
          recipientUser = await fetchUser(recipientEmail);
          if (!recipientUser) {
            return reply.code(404).send({
              error: 'Recipient not found on Audsie',
            });
          }
          finalRecipientAddress = recipientUser.stellar_public_key;
        }

        // Validate Stellar address
        if (!validateStellarAddress(finalRecipientAddress!)) {
          return reply.code(400).send({
            error: 'Invalid Stellar address',
          });
        }

        // Check sender balance
        const senderAccount = await horizonServer.loadAccount(sender.stellar_public_key);
        const balance = parseFloat(
          senderAccount.balances.find((b) => b.asset_type === 'native')?.balance || '0'
        );

        const totalAmount = amountXLM + 0.01; // + fee
        if (balance < totalAmount) {
          return reply.code(400).send({
            error: 'Insufficient balance',
            required: totalAmount,
            available: balance,
          });
        }

        // Get sender's encrypted secret & decrypt
        const decryptedSecret = await decryptStellarSecret(
          sender.stellar_secret_encrypted,
          request.user.email // password stored in JWT
        );

        const sourceKeypair = Keypair.fromSecret(decryptedSecret);

        // Build and submit transaction
        const transaction = new TransactionBuilder(senderAccount, {
          fee: BASE_FEE,
          networkPassphrase: Networks.TESTNET_NETWORK_PASSPHRASE,
        })
          .addOperation({
            destination: finalRecipientAddress!,
            type: 'payment',
            asset: {
              code: 'native',
            },
            amount: amountXLM.toString(),
          })
          .addMemo({ type: 'text', value: memo || `Audsie P2P` })
          .setTimeout(300)
          .build();

        transaction.sign(sourceKeypair);

        // Submit to Stellar
        const submitResult = await horizonServer.submitTransaction(transaction);

        // Record transfer in database
        const { data: transfer, error: dbError } = await supabase
          .from('transfers')
          .insert({
            sender_user_id: sender.id,
            recipient_user_id: recipientUser?.id || null,
            recipient_address: finalRecipientAddress,
            recipient_email: recipientEmail,
            amount_xlm: amountXLM,
            fee_xlm: 0.01,
            status: 'confirmed',
            stellar_tx_hash: submitResult.hash,
            notes: memo,
          })
          .select('id')
          .single();

        if (dbError) throw dbError;

        // Record on Soroban (immutable audit)
        await recordTransferOnChain(
          sourceKeypair,
          transfer.id,
          finalRecipientAddress!,
          amountXLM,
          'p2p_transfer'
        );

        // Notify recipient
        if (recipientUser) {
          // In-app notification
          await supabase.from('transfer_notifications').insert({
            recipient_user_id: recipientUser.id,
            transfer_id: transfer.id,
            notification_type: 'received',
            message: `${sender.display_name} sent you ${amountXLM} XLM`,
          });

          // Email notification
          await sendTransferNotificationEmail(
            recipientUser.email,
            sender.display_name,
            amountXLM
          );
        }

        return reply.code(200).send({
          success: true,
          transferId: transfer.id,
          status: 'confirmed',
          txHash: submitResult.hash,
          stellarLink: `https://stellar.expert/explorer/testnet/tx/${submitResult.hash}`,
        });
      } catch (error) {
        fastify.log.error(error);
        return reply.code(400).send({
          error: 'Transfer failed',
          details: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }
  );

  // ========== SCAN QR CODE ==========
  fastify.post<{ Body: { qrData: string } }>(
    '/transfers/scan-qr',
    async (request, reply) => {
      try {
        const { qrData } = z.object({ qrData: z.string() }).parse(request.body);

        // Detect format
        let format = 'unknown';
        let extractedAddress: string | null = null;
        let extractedAmount: number | null = null;

        // Stellar format: web+stellar:pay?destination=...&amount=...
        const stellarMatch = qrData.match(/destination=([A-Z0-9]+)/);
        if (stellarMatch) {
          format = 'stellar';
          extractedAddress = stellarMatch[1];

          const amountMatch = qrData.match(/amount=(\d+\.?\d*)/);
          if (amountMatch) {
            extractedAmount = parseFloat(amountMatch[1]);
          }
        }

        // GCash format: could be various formats, attempt decode
        if (qrData.includes('gcash') || qrData.includes('09')) {
          format = 'gcash';
          // In real implementation, integrate with GCash API
        }

        // Maya format
        if (qrData.includes('maya') || qrData.includes('maya')) {
          format = 'maya';
          // In real implementation, integrate with Maya API
        }

        return reply.code(200).send({
          format,
          extractedAddress,
          extractedAmount,
        });
      } catch (error) {
        return reply.code(400).send({
          error: 'QR scan failed',
        });
      }
    }
  );

  // ========== TRANSFER HISTORY ==========
  fastify.get(
    '/transfers/history',
    async (request, reply) => {
      if (!request.user) {
        return reply.code(401).send({ error: 'Not authenticated' });
      }

      try {
        const { limit = 50, offset = 0, status } = request.query as any;

        let query = supabase
          .from('transfers')
          .select('*')
          .or(`sender_user_id.eq.${request.user.sub},recipient_user_id.eq.${request.user.sub}`)
          .order('created_at', { ascending: false })
          .range(offset, offset + limit - 1);

        if (status) {
          query = query.eq('status', status);
        }

        const { data: transfers, error } = await query;

        if (error) throw error;

        return reply.code(200).send(transfers);
      } catch (error) {
        return reply.code(400).send({ error: 'Failed to fetch history' });
      }
    }
  );
}
```

### 2.2 Frontend Send Money Components

Create `frontend/src/pages/SendMoneyScreen.tsx`:

```typescript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../context/WalletContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

const sendSchema = z.object({
  method: z.enum(['email', 'address', 'scan']),
  recipientEmail: z.string().email().optional(),
  recipientAddress: z.string().optional(),
  amountXLM: z.number().min(0.1),
  memo: z.string().max(255).optional(),
});

type SendFormData = z.infer<typeof sendSchema>;

export function SendMoneyScreen() {
  const navigate = useNavigate();
  const { publicKey, balance } = useWallet();
  const [method, setMethod] = useState<'email' | 'address' | 'scan'>('email');
  const [showScanner, setShowScanner] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<SendFormData>({
    resolver: zodResolver(sendSchema),
    defaultValues: { method: 'email' },
  });

  const amountXLM = watch('amountXLM');
  const fee = 0.01;
  const total = (amountXLM || 0) + fee;

  const onSubmit = async (data: SendFormData) => {
    if (total > balance) {
      toast.error(`Insufficient balance. Need ${total} XLM, have ${balance} XLM`);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/transfers/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({
          recipientEmail: data.recipientEmail,
          recipientAddress: data.recipientAddress,
          amountXLM: data.amountXLM,
          memo: data.memo,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        toast.error(error.error || 'Transfer failed');
        return;
      }

      const result = await response.json();
      toast.success('Transfer sent successfully!');
      navigate(`/transfer-confirmation/${result.transferId}`);
    } catch (error) {
      toast.error('Transfer failed');
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQRScanned = (address: string, amount?: number) => {
    setValue('recipientAddress', address);
    if (amount) setValue('amountXLM', amount);
    setShowScanner(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4">
          <button onClick={() => navigate(-1)} className="text-blue-600 mb-2">
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Send Money</h1>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6">
        {/* Method Selection */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <p className="text-sm font-medium text-gray-900 mb-3">How would you like to send?</p>
          <div className="space-y-2">
            {[
              { value: 'email', label: 'Email Address (Audsie user)', icon: '✉️' },
              { value: 'address', label: 'Stellar Address', icon: '🔑' },
              { value: 'scan', label: 'Scan QR Code', icon: '📱' },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  setMethod(option.value as any);
                  setValue('method', option.value as any);
                }}
                className={`w-full text-left px-4 py-3 rounded-lg border-2 transition ${
                  method === option.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <span className="text-lg mr-2">{option.icon}</span>
                <span className="font-medium text-gray-900">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-lg shadow p-6 space-y-4">
          {/* Recipient Field */}
          {method === 'email' && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Recipient Email
              </label>
              <input
                {...register('recipientEmail')}
                type="email"
                placeholder="maria@audsie.app"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              {errors.recipientEmail && (
                <p className="mt-1 text-sm text-red-600">{errors.recipientEmail.message}</p>
              )}
            </div>
          )}

          {method === 'address' && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Stellar Address
              </label>
              <input
                {...register('recipientAddress')}
                type="text"
                placeholder="GBJC5TWU..."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              />
              {errors.recipientAddress && (
                <p className="mt-1 text-sm text-red-600">{errors.recipientAddress.message}</p>
              )}
            </div>
          )}

          {method === 'scan' && (
            <div>
              <button
                type="button"
                onClick={() => setShowScanner(true)}
                className="w-full px-4 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
              >
                📱 Open Camera & Scan QR
              </button>
              {watch('recipientAddress') && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-gray-600 mb-1">Recipient Address:</p>
                  <p className="text-sm font-mono text-gray-900 break-all">
                    {watch('recipientAddress')}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Amount (XLM)
            </label>
            <input
              {...register('amountXLM', { valueAsNumber: true })}
              type="number"
              step="0.01"
              min="0.1"
              placeholder="10.00"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            {errors.amountXLM && (
              <p className="mt-1 text-sm text-red-600">{errors.amountXLM.message}</p>
            )}
          </div>

          {/* Fee Summary */}
          {amountXLM > 0 && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Amount:</span>
                <span className="font-semibold text-gray-900">{amountXLM} XLM</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-700">Network Fee:</span>
                <span className="font-semibold text-gray-900">{fee} XLM</span>
              </div>
              <div className="border-t border-gray-300 pt-2 flex justify-between">
                <span className="font-medium text-gray-900">Total:</span>
                <span className="font-bold text-lg text-gray-900">{total.toFixed(2)} XLM</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Available:</span>
                <span className={balance < total ? 'text-red-600 font-semibold' : 'text-gray-600'}>
                  {balance} XLM
                </span>
              </div>
            </div>
          )}

          {/* Memo */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Message (optional)
            </label>
            <input
              {...register('memo')}
              type="text"
              placeholder="Payment for supplies..."
              maxLength={255}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading || total > balance}
            className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Sending...' : 'Send Money'}
          </button>
        </form>

        {/* Balance Warning */}
        {total > balance && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800 font-medium">
              ⚠️ Insufficient balance
            </p>
            <p className="text-xs text-red-700 mt-1">
              You need {total} XLM but only have {balance} XLM
            </p>
          </div>
        )}
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScannerModal
          onScanned={handleQRScanned}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
}
```

---

## Phase 3: QR Code & Camera Scanner Integration

### 3.1 QR Scanner Component

Create `frontend/src/components/QRScanner/QRScanner.tsx`:

```typescript
import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import toast from 'react-hot-toast';

interface QRScannerProps {
  onScanned: (address: string, amount?: number) => void;
  onClose: () => void;
}

export function QRScannerModal({ onScanned, onClose }: QRScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCamera, setHasCamera] = useState(true);
  const [isScanning, setIsScanning] = useState(true);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment', // Use rear camera on mobile
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        setHasCamera(false);
        toast.error('Camera access denied');
      }
    };

    startCamera();

    return () => {
      if (videoRef.current?.srcObject instanceof MediaStream) {
        videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (!isScanning || !videoRef.current || !canvasRef.current) return;

    const scanInterval = setInterval(() => {
      const canvas = canvasRef.current;
      const video = videoRef.current;

      if (!canvas || !video || video.readyState !== video.HAVE_ENOUGH_DATA) {
        return;
      }

      const context = canvas.getContext('2d');
      if (!context) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);

      if (code) {
        setIsScanning(false);
        toast.success('QR Code detected!');

        // Parse QR data
        const qrData = code.data;

        // Stellar format
        const stellarMatch = qrData.match(/destination=([A-Z0-9]+)/);
        if (stellarMatch) {
          const address = stellarMatch[1];
          const amountMatch = qrData.match(/amount=(\d+\.?\d*)/);
          const amount = amountMatch ? parseFloat(amountMatch[1]) : undefined;
          onScanned(address, amount);
          return;
        }

        // Direct address (fallback)
        if (qrData.startsWith('G') && qrData.length === 56) {
          onScanned(qrData);
          return;
        }

        toast.error('Could not parse QR code');
        setIsScanning(true);
      }
    }, 100);

    return () => clearInterval(scanInterval);
  }, [isScanning, onScanned]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Scan QR Code</h2>
          <button
            onClick={onClose}
            className="text-white text-2xl leading-none hover:opacity-75"
          >
            ×
          </button>
        </div>

        {/* Camera View */}
        {hasCamera ? (
          <div className="relative w-full aspect-square bg-black">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
            />

            {/* Crosshair Overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-48 h-48 border-4 border-blue-400 rounded-lg shadow-lg" />
            </div>

            {/* Hidden Canvas for processing */}
            <canvas ref={canvasRef} style={{ display: 'none' }} />
          </div>
        ) : (
          <div className="aspect-square bg-gray-100 flex items-center justify-center p-4">
            <div className="text-center">
              <p className="text-gray-700 font-medium mb-4">Camera Access Denied</p>
              <p className="text-sm text-gray-600 mb-4">
                Please allow camera access in your browser settings to scan QR codes.
              </p>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Footer Info */}
        <div className="bg-gray-50 p-4 text-center">
          <p className="text-xs text-gray-600">
            Point your camera at a QR code to scan
          </p>
        </div>
      </div>
    </div>
  );
}
```

---

## Phase 4: Mobile Responsiveness & Accessibility

### 4.1 Responsive Tailwind Configuration

Update `frontend/tailwind.config.js`:

```javascript
module.exports = {
  content: [
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      screens: {
        'xs': '320px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
      spacing: {
        'touch': '48px', // Minimum touch target size
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
      },
      colors: {
        'a11y-focus': '#3B82F6',
      },
      outline: {
        'a11y': ['3px solid #3B82F6', '3px'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
};
```

### 4.2 Responsive Layout Components

Create `frontend/src/components/Layout/MobileNav.tsx`:

```typescript
import { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';

const navItems = [
  { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/ledger', icon: '📊', label: 'Ledger' },
  { path: '/send', icon: '📤', label: 'Send' },
  { path: '/settings', icon: '⚙️', label: 'Settings' },
];

export function MobileNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden">
      <div className="flex justify-around">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex-1 flex flex-col items-center justify-center py-3 text-sm font-medium touch-target ${
              location.pathname === item.path
                ? 'text-blue-600 border-t-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            aria-current={location.pathname === item.path ? 'page' : undefined}
          >
            <span className="text-2xl mb-1">{item.icon}</span>
            <span className="text-xs">{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
```

### 4.3 Accessibility Utilities

Create `frontend/src/utils/a11y.ts`:

```typescript
/**
 * Accessibility utilities for WCAG 2.1 AA compliance
 */

// Color contrast checker
export function getContrastRatio(foreground: string, background: string): number {
  const fgLum = getLuminance(foreground);
  const bgLum = getLuminance(background);

  const lighter = Math.max(fgLum, bgLum);
  const darker = Math.min(fgLum, bgLum);

  return (lighter + 0.05) / (darker + 0.05);
}

function getLuminance(color: string): number {
  const rgb = parseInt(color.replace('#', ''), 16);
  const r = (rgb >> 16) & 0xff;
  const g = (rgb >> 8) & 0xff;
  const b = (rgb >> 0) & 0xff;

  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

// Focus management
export function setFocusOnElement(elementId: string) {
  const element = document.getElementById(elementId);
  if (element) {
    element.focus();
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// Announce to screen readers
export function announceToScreenReader(message: string, priority: 'polite' | 'assertive' = 'polite') {
  const announcement = document.createElement('div');
  announcement.setAttribute('role', 'status');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.className = 'sr-only';
  announcement.textContent = message;
  document.body.appendChild(announcement);

  setTimeout(() => announcement.remove(), 3000);
}

// Skip to content link
export function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-0 focus:left-0 focus:z-50 focus:bg-blue-600 focus:text-white focus:px-4 focus:py-2"
    >
      Skip to main content
    </a>
  );
}
```

### 4.4 Accessible Form Components

Create `frontend/src/components/common/AccessibleInput.tsx`:

```typescript
import { InputHTMLAttributes } from 'react';

interface AccessibleInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
}

export function AccessibleInput({
  label,
  error,
  hint,
  id,
  required,
  ...props
}: AccessibleInputProps) {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;

  const describedBy = [
    error && errorId,
    hint && hintId,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="mb-6">
      <label htmlFor={inputId} className="block text-sm font-medium text-gray-900 mb-2">
        {label}
        {required && <span className="text-red-600 ml-1" aria-label="required">*</span>}
      </label>

      <input
        id={inputId}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy || undefined}
        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition ${
          error
            ? 'border-red-500 focus:ring-red-500'
            : 'border-gray-300 focus:border-blue-500'
        }`}
        {...props}
      />

      {hint && (
        <p id={hintId} className="mt-1 text-xs text-gray-600">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} className="mt-1 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
```

### 4.5 Dark Mode Support

Create `frontend/src/hooks/useDarkMode.ts`:

```typescript
import { useEffect, useState } from 'react';

export function useDarkMode() {
  const [isDark, setIsDark] = useState(() => {
    // Check user preference
    const stored = localStorage.getItem('theme');
    if (stored) return stored === 'dark';

    // Check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const html = document.documentElement;
    if (isDark) {
      html.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      html.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return { isDark, toggleDarkMode: () => setIsDark(!isDark) };
}
```

---

## Phase 5: Integration & Cross-Feature Testing

### 5.1 Integration Testing Scenarios

**Test Scenario 1: End-to-End User Onboarding**
```
1. User lands on / → redirected to /login
2. User clicks "Sign up" → /register
3. Fills form → Creates account
4. Verifies email via link
5. Logs in → Dashboard displays
6. Wallet created + funded
7. Can see balance
8. All categorization features work
```

**Test Scenario 2: Send Money & Notifications**
```
1. User A sends 10 XLM to User B (by email)
2. Transfer submitted to Stellar
3. Recorded in Soroban (immutable)
4. User B receives email notification
5. User B sees in-app notification badge
6. User B can view transfer details
7. Both see Stellar Explorer link
```

**Test Scenario 3: QR Scanner (Mobile)**
```
1. Open /send on mobile device
2. Click "Scan QR Code"
3. Grant camera permission
4. Scan merchant QR code
5. Address auto-populates
6. Enter amount → Send
7. Transfer confirmed
```

**Test Scenario 4: Mobile Responsiveness**
```
1. Open app on 320px phone
2. All UI visible (no horizontal scroll)
3. All buttons clickable (≥48px)
4. Bottom nav visible
5. Forms accessible on touchscreen
6. No zoom required to interact
7. Text readable (≥16px on mobile)
```

**Test Scenario 5: Accessibility (Keyboard + Screen Reader)**
```
1. Tab through all form fields
2. Focus indicators visible
3. Error messages announced
4. Form labels associated
5. Skip-to-content link works
6. Color contrast ≥4.5:1
```

### 5.2 Performance Benchmarks

| Action | Target | Measurement |
|---|---|---|
| Page load (mobile 4G) | <3s | Lighthouse Core Web Vitals |
| Login response | <1s | API latency |
| Transfer submission | <2s | Stellar + database |
| QR scan detection | <2s | jsQR processing |
| Dark mode toggle | <100ms | DOM paint |

### 5.3 Backward Compatibility Testing

| Feature | v1.0 State | v2.0 State | Test |
|---|---|---|---|
| Dashboard | Works | Works | Load existing user data |
| Ledger/Categorization | Works | Works + Enhanced | Verify categories still work |
| Export PDF | Works | Works | Verify exports include user name |
| Soroban contracts | Deployed | Unchanged | Re-deploy, verify compatibility |
| Legacy wallets | Functional | Migrated | Old wallet → new user account |

---

## Rollout Strategy

### Rollout Phase 1: Beta (Week 1)
- Deploy to staging environment
- Internal testing + QA
- Gather feedback from 5-10 users

### Rollout Phase 2: Pilot (Week 1.5)
- Deploy to 20% of production traffic
- Monitor error rates, performance
- Collect user feedback

### Rollout Phase 3: General Availability (Week 2)
- Deploy to 100% of production
- Announce new features
- Provide user documentation

### Rollout Phase 4: Post-Launch (Week 2+)
- Monitor adoption metrics
- Fix bugs + minor issues
- Plan Phase 3 features (fiat ramp, mobile app)

---

## Backward Compatibility Matrix

### Feature Compatibility

| Feature | v1.0 | v2.0 | Status |
|---|---|---|---|
| Wallet Creation | ✅ | ✅ | Fully compatible (migrated to users table) |
| Transaction Recording | ✅ | ✅ | Preserved, enhanced with user_id |
| Categorization (Soroban) | ✅ | ✅ | Unchanged, now multi-user |
| QR Code (Receive) | ✅ | ✅ | Enhanced with scanner |
| Export PDF | ✅ | ✅ | Now includes user's email |
| Dashboard | ✅ | ✅ | Multi-user support added |
| Ledger/Drag-and-drop | ✅ | ✅ | Full feature parity |
| Soroban Smart Contract | ✅ | ✅ | Interface unchanged |

### Data Migration Path

```
Legacy (v1.0)
  merchants table → users table (auto-migrated)
  transactions table → transactions + user_id
  Old sessions (localStorage) → JWT tokens (new format)

New (v2.0)
  users table (auth-enabled)
  sessions table (JWT management)
  transfers table (P2P tracking)
  transfer_notifications table (recipient alerts)
```

### API Versioning

```
/api/v1/* → Legacy endpoints (read-only, deprecated)
/api/v2/* → New endpoints (auth required, enhanced features)

Example:
GET /api/v1/wallet → 200 (legacy support)
GET /api/v2/wallet → 200 (new auth required)
```

---

## Feature Priority & Acceptance Criteria

### Feature 1: Authentication ✅
- **Acceptance Criteria:**
  - Users can register with email + password
  - Email verification required
  - Users can log in persistently
  - JWT tokens expire after 24h
  - Password reset works via email

### Feature 2: P2P Transfer ✅
- **Acceptance Criteria:**
  - Send by email (Audsie users)
  - Send by Stellar address
  - Transfer recorded in Soroban
  - Recipient notified (email + in-app)
  - Transfer history visible to sender/recipient

### Feature 3: QR Scanner ✅
- **Acceptance Criteria:**
  - Camera works on mobile (iOS + Android browser)
  - Detects Stellar format QR codes
  - Detects third-party e-wallet QR codes
  - Fallback to manual entry on desktop

### Feature 4: Mobile & Accessibility ✅
- **Acceptance Criteria:**
  - Responsive design (320px → 1920px)
  - Touch targets ≥48px
  - WCAG 2.1 AA compliance
  - Dark mode support
  - Keyboard navigation works
  - Screen reader friendly

---

## Summary of Changes

### What Stays the Same
- ✅ Soroban smart contracts (interface, behavior)
- ✅ Categorization system (drag-and-drop, retagging)
- ✅ Dashboard & Ledger UI (enhanced, not replaced)
- ✅ Export PDF functionality (enhanced with user name)
- ✅ Stellar integration (payment processing)
- ✅ Database (extended, not migrated)

### What's New
- ✨ Email + password authentication
- ✨ Multi-user account system
- ✨ P2P money transfer (email or address)
- ✨ QR code scanner (with camera support)
- ✨ Mobile-responsive design
- ✨ WCAG 2.1 AA accessibility
- ✨ Dark mode
- ✨ Transfer notifications

### What's Enhanced
- 🔧 Frontend authentication flow
- 🔧 Backend API (auth middleware)
- 🔧 Database schema (new tables, user linking)
- 🔧 UI components (responsive, accessible)
- 🔧 API error handling (consistent format)

---

## Next Steps (Post-v2.0)

### Phase 3: Third-Party Integration (Post-MVP)
- GCash API integration (auto-record payments)
- Maya API integration
- Bank transfer integration
- Receipt OCR scanning

### Phase 4: Mobile App (Post-MVP)
- React Native app (iOS + Android)
- Push notifications
- Biometric login
- Offline sync

### Phase 5: Mainnet Deployment (Post-MVP)
- Stellar mainnet support
- BSP VASP licensing
- Fiat on/off ramp
- KYC integration

---

## Document Version & Changelog

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | 2026-05-22 | Development Team | Initial update plan (auth, P2P, QR, mobile) |

**End of Update Plan**
