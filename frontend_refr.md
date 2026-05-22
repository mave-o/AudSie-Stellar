# Responsive Mobile Layout Guide

## Target Device

Design for a standard phone viewport:

```css
width: 100%;
max-width: 430px;
min-width: 320px;
height: 100vh;
```

Recommended breakpoints:

```css
/* Small phones */
@media (max-width: 320px) {}

/* Standard phones */
@media (min-width: 321px) and (max-width: 430px) {}

/* Large phones */
@media (min-width: 431px) and (max-width: 768px) {}
```

---

# General Layout Structure

## Main Container

```css
.app {
    width: 100%;
    max-width: 430px;
    min-height: 100vh;
    margin: 0 auto;
    background: #ffffff;
    overflow-x: hidden;
    display: flex;
    flex-direction: column;
}
```

---

# Screen Layout Recommendations

## 1. Splash / Login Screen

### Layout

- Center logo/title vertically
- Input field below title
- Green action button
- Use generous spacing

### Responsive Rules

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

---

## 2. OTP Screen

### Layout

- Centered title
- 4–6 OTP boxes
- Equal spacing

### Responsive Rules

```css
.otp-wrapper {
    display: flex;
    justify-content: center;
    gap: 12px;
}

.otp-box {
    width: 48px;
    height: 48px;
    text-align: center;
    border-radius: 8px;
}
```

---

## 3. Create PIN Screen

### Layout

- PIN circles centered
- Large content card below

### Responsive Rules

```css
.pin-dots {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin: 24px 0;
}

.pin-content {
    width: 100%;
    height: 220px;
    border-radius: 12px;
}
```

---

## 4. Home Dashboard

### Layout

- Top greeting
- Balance card
- Action buttons
- Bottom navigation

### Responsive Rules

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

---

## 5. Profile Screen

### Layout

- Circular avatar
- User information cards
- Settings section

### Responsive Rules

```css
.profile {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;
}

.avatar {
    width: 90px;
    height: 90px;
    border-radius: 50%;
}

.profile-card {
    width: 100%;
    margin-top: 12px;
    border-radius: 12px;
}
```

---

## 6. Transaction / Records Screen

### Layout

- Search bar
- Transaction cards
- Scrollable list

### Responsive Rules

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

---

## 7. Transfer Money Screen

### Layout

- Amount card
- Input fields
- Large CTA button

### Responsive Rules

```css
.transfer {
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.transfer-input {
    width: 100%;
    height: 48px;
    border-radius: 10px;
}

.transfer-button {
    width: 100%;
    height: 52px;
    border-radius: 12px;
}
```

---

# Bottom Navigation

## Responsive Bottom Nav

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

---

# Recommended Spacing System

```css
4px
8px
12px
16px
20px
24px
32px
```

---

# Recommended Typography

```css
Heading: 24px
Subheading: 18px
Body: 14px–16px
Caption: 12px
```

---

# Recommended Responsive Rules

## Prevent Overflow

```css
* {
    box-sizing: border-box;
}

img {
    max-width: 100%;
    height: auto;
}
```

---

## Use Flexible Widths

```css
width: 100%;
max-width: 100%;
```

Avoid fixed widths like:

```css
width: 400px;
```

---

# Recommended Tech Stack

- HTML5
- CSS3
- Tailwind CSS
- React or Next.js
- Bootstrap (optional)

---

# Best Practices

- Use Flexbox and Grid
- Avoid absolute positioning unless necessary
- Keep tap targets at least 44px high
- Use consistent spacing
- Test on multiple phone widths
- Keep bottom navigation fixed
- Use scrollable containers for long content

---

# Suggested Phone Dimensions

| Device Type | Width |
|---|---|
| Small Phone | 320px |
| Standard Phone | 375px |
| Large Phone | 430px |

---

# Final Recommendation

Your layout style already fits a modern mobile banking / finance application structure. To make it fully responsive:

1. Use percentage widths
2. Add max-width constraints
3. Use Flexbox/Grid layouts
4. Add media queries
5. Keep padding consistent
6. Use scalable typography
7. Avoid fixed positioning except navigation

# Audsie — Frontend Design & UI Requirements

> This document extends `frontend_refr.md` with specific visual identity, design language, and screen-level requirements for the Audsie mobile app.

---

## 1. App Identity & Design Philosophy

**Audsie** is a mobile-first financial platform built for Filipino MSMEs — sari-sari store owners, small bakeries, market vendors — who need to feel *in control* of their money without being overwhelmed by complexity. The UI must communicate **trustworthiness, clarity, and modernity** while remaining warm and approachable for non-technical users.

The design language blends two complementary aesthetics:

- **Glassmorphism** — for cards, modals, and overlays: frosted-glass panels with soft blur, translucent layering, and subtle inner borders. Conveys transparency and trust — fitting for a financial audit tool.
- **Neumorphism** — for interactive elements (buttons, PIN pads, input fields, icon trays): soft extruded/inset surfaces using layered shadows on a slightly off-white or grey base. Conveys tactility and physicality — making digital actions feel tangible.

The two styles should coexist in a deliberate hierarchy:
- **Background + Cards** → Glassmorphism
- **Buttons + Inputs + Tap Targets** → Neumorphism

---

## 2. Color Palette

| Role | Value | Usage |
|---|---|---|
| **Primary Accent** | `#00F5C4` (Neon Teal) | CTAs, active states, highlights, balances, blockchain confirmations |
| **Accent Glow** | `rgba(0, 245, 196, 0.25)` | Glow effects, shadows behind teal elements |
| **Surface Base** | `#E8ECEF` (Cool Light Grey) | Neumorphic button/card base backgrounds |
| **Glass Surface** | `rgba(255,255,255,0.12)` | Glassmorphic card fills |
| **Glass Border** | `rgba(255,255,255,0.25)` | Glassmorphic card borders |
| **Background Dark** | `#1A1E23` (Near-black) | Primary page backgrounds for dark sections |
| **Background Mid** | `#232B32` | Secondary layered backgrounds |
| **Text Primary** | `#FFFFFF` | Headlines, amounts |
| **Text Secondary** | `#A0AABB` (Muted Grey-Blue) | Labels, captions, timestamps |
| **Text Dark** | `#2D3748` | Text on light neumorphic surfaces |
| **Success / Confirmed** | `#00F5C4` (Teal) | Transaction confirmed, audit complete |
| **Warning** | `#F6AD55` | Pending, flagged transactions |
| **Danger** | `#FC8181` | Failed, critical alerts |

### Shadow System (Neumorphism)
```css
/* Raised (default button) */
box-shadow: 6px 6px 12px #b8bec7, -6px -6px 12px #ffffff;

/* Pressed / Active */
box-shadow: inset 4px 4px 8px #b8bec7, inset -4px -4px 8px #ffffff;

/* Teal glow accent (CTA buttons) */
box-shadow: 6px 6px 12px #b8bec7, -6px -6px 12px #ffffff, 0 0 16px rgba(0,245,196,0.4);
```

### Glass Card System (Glassmorphism)
```css
background: rgba(255, 255, 255, 0.08);
backdrop-filter: blur(16px) saturate(180%);
-webkit-backdrop-filter: blur(16px) saturate(180%);
border: 1px solid rgba(255, 255, 255, 0.18);
border-radius: 20px;
```

---

## 3. Typography

| Role | Font | Weight | Size |
|---|---|---|---|
| **Display / Logo** | `Syne` | 700–800 | 28–36px |
| **Headings** | `Syne` | 600 | 20–24px |
| **Subheadings** | `DM Sans` | 500 | 16–18px |
| **Body / Labels** | `DM Sans` | 400 | 14–16px |
| **Captions / Timestamps** | `DM Sans` | 400 | 11–12px |
| **Amounts / Numbers** | `DM Mono` | 500 | 24–32px |
| **Transaction Hashes** | `DM Mono` | 400 | 10–11px |

- Import via Google Fonts: `Syne`, `DM Sans`, `DM Mono`
- Letter spacing on headings: `0.02em`
- All monetary values and blockchain hashes must use `DM Mono` exclusively

---

## 4. Core Screens (4 Required + Supplemental)

---

### Screen 1 — Onboarding / Login

**Purpose:** First impression. Establishes brand identity. Collects Philippine mobile number.

**Layout:**
- Full-screen dark background (`#1A1E23`) with a subtle animated radial teal glow at the top center
- App logo `AUDSIE` in `Syne 800`, white, centered — with a neon teal underline accent bar (4px, 40px wide)
- Tagline below: *"Your money. Your record. Your proof."* in `DM Sans` muted grey
- Neumorphic input field (phone number) on light grey base — soft shadow, teal focus ring on active
- Large CTA button: `GET STARTED` — neumorphic raised, neon teal label, teal glow shadow on hover/press
- Legal caption at bottom in 11px muted text

**Design notes:**
- The background should have a very subtle noise texture overlay (3–5% opacity grain)
- Animate the teal glow pulse on page load (slow 3s ease-in-out loop)
- The logo should fade+slide up on entrance

---

### Screen 2 — Home Dashboard

**Purpose:** Primary merchant HQ. Displays wallet balance, quick actions, recent transactions.

**Layout:**
- Dark background with layered glass cards
- **Top Section:** Greeting (`Good morning, [Name]`) + notification bell icon
- **Balance Card (Glass):** Large glassmorphic card showing:
  - Total wallet balance in `DM Mono 32px` white
  - "PHP" denomination label in teal
  - Small Stellar verification badge (chain icon + "Anchored on Stellar" in 11px teal mono)
  - Subtle teal gradient shimmer across the card
- **Quick Action Grid (2×2 Neumorphic):** Four neumorphic rounded-square buttons:
  - Receive (QR icon)
  - Send
  - Audit
  - Export
  - Each with a teal icon, dark label in `DM Sans`
- **Recent Transactions:** Scrollable list of glassmorphic transaction rows:
  - Merchant/payer name | channel tag (GCash / Maya / Cash / Bank) | amount | time
  - Channel tags are color-coded pills: teal for confirmed, amber for pending
- **Bottom Nav:** Fixed, glassmorphic frosted bar — 4 icons: Home, QR, Audit, Profile

**Design notes:**
- Balance card should have a very soft animated gradient sweep (left to right, 4s loop)
- Transaction rows should stagger-fade in on load

---

### Screen 3 — Audit Workspace

**Purpose:** The core product differentiator. Drag-and-drop transaction categorization canvas.

**Layout:**
- **Header:** "Audit Workspace" in `Syne 600` + date range filter chip (neumorphic)
- **Unaudited Block Tray (Top):** Horizontal scroll rail of floating glassmorphic transaction blocks — each shows amount, channel, and hash (truncated). Teal dashed border on the tray to signal "draggable zone"
- **Category Drop Zones (Below):** Vertical list of neumorphic category cards, each with:
  - Category name (e.g., Inventory, Operating Expenses, Revenue)
  - `+` button to add custom sub-category
  - Accepted transaction chips displayed inside
  - Soft inset shadow when a block is hovering over it (active drop state)
- **Smart Doc Section:** Camera icon button (neumorphic circle, teal icon) labeled "Scan Receipt" — triggers OCR capture flow. Scanned receipts appear as structured blocks in the tray
- **Footer Action:** `GENERATE REPORT` — full-width neumorphic button, teal glow, `DM Sans 500`

**Design notes:**
- Dragging a block should lift it with a teal drop shadow and slight scale-up (1.04)
- Successfully dropped blocks should animate into the category with a subtle bounce
- Use teal dotted borders on drop targets when a drag is in progress

---

### Screen 4 — Transaction Record / Export

**Purpose:** Consolidated financial record. Audit-ready PDF export for credit applications.

**Layout:**
- **Header:** "Financial Record" + filter bar (date range, category, channel)
- **Summary Stats Row (3 Glass Cards):** Total Revenue | Total Expenses | Net Position — each in a compact glassmorphic stat card with a teal numerical accent
- **Transaction Table:** Scrollable list — each row is a glass card containing:
  - Date | Description | Category | Channel | Amount | Stellar Hash (truncated, teal mono, tappable → opens Stellar Expert)
- **Export Controls (Bottom):**
  - `EXPORT PDF` — neumorphic raised button, teal accent
  - `EXPORT CSV` — neumorphic flat variant
  - Both export to a formatted financial statement with Audsie branding and Stellar hash verification footnote

**Design notes:**
- Tapping a Stellar hash should open a bottom sheet (glassmorphic) showing full hash, block details, and a "View on Stellar Expert →" link
- The PDF export should include the app logo, merchant name, report date, and a footer stating "Transaction history anchored on Stellar Testnet"

---

### Supplemental Screens (implement as needed)

| Screen | Notes |
|---|---|
| **OTP Verification** | 6-box OTP input, neumorphic boxes, teal active border, centered layout per `frontend_refr.md` |
| **PIN Creation** | Neumorphic PIN circles (hollow → filled teal on input), large neumorphic numpad grid |
| **QR Display** | Merchant's QR code centered in a glass card with teal border glow, "Share" button below |
| **Profile / Settings** | Circular neumorphic avatar frame, glass info cards, settings rows with teal toggle switches |

---

## 5. Component Library Specifications

### Glass Card
```css
.glass-card {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 20px;
  padding: 20px;
}
```

### Neumorphic Button (Light surface)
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
```

### Teal CTA Button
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
}
```

### Channel Tag Pills
```css
.tag-gcash   { background: rgba(0,143,251,0.15); color: #4FC3F7; }
.tag-maya    { background: rgba(76,175,80,0.15);  color: #81C784; }
.tag-cash    { background: rgba(255,183,77,0.15); color: #FFB74D; }
.tag-bank    { background: rgba(0,245,196,0.15);  color: #00F5C4; }
/* All tags: border-radius: 20px; padding: 4px 10px; font-size: 11px; font-family: DM Sans */
```

---

## 6. Motion & Micro-Interaction Guidelines

| Interaction | Behavior |
|---|---|
| Page load | Cards fade + translate-Y (0 → 0, opacity 0 → 1), staggered 80ms per element |
| Button press | Scale 0.97 + shadow switches to inset (neumorphic press), 120ms ease |
| Drag start | Block lifts: scale 1.04, teal glow shadow, 150ms |
| Drop success | Target card pulses teal border once, block slides in, 200ms ease-out |
| Balance card | Continuous slow shimmer sweep animation, 4s loop |
| Teal glow (login) | Radial pulse, opacity 0.4 → 0.7 → 0.4, 3s ease-in-out infinite |
| Transaction confirmed | Teal checkmark icon pops in with spring scale (0.5 → 1.1 → 1.0) |

---

## 7. Accessibility & Mobile Rules

- All tap targets minimum **48×48px**
- Font sizes never below **12px**
- Teal (`#00F5C4`) on dark backgrounds — ensure 4.5:1 contrast ratio for critical text
- Inputs must show clear `:focus` ring in teal
- Avoid relying on color alone to convey status — always pair with an icon
- All glass cards must remain legible at reduced `backdrop-filter` support (provide solid fallback: `background: rgba(30,36,44,0.92)`)
- Keep bottom nav fixed; content area scrollable with `-webkit-overflow-scrolling: touch`

---

## 8. Implementation Stack (Frontend)

- **Framework:** React Native (primary) / React + Tailwind CSS (web preview)
- **Fonts:** Google Fonts — `Syne`, `DM Sans`, `DM Mono`
- **Icons:** Lucide React or Phosphor Icons (outline style, stroke-width 1.5)
- **Animation:** React Native Animated / Reanimated 3 (mobile) · CSS keyframes (web)
- **PDF Export:** `react-native-html-to-pdf` or equivalent
- **QR:** `react-native-qrcode-svg`

---

*This document is an addendum to `frontend_refr.md`. All layout structure, breakpoints, and spacing systems defined in `frontend_refr.md` remain in effect. This section governs visual identity, design language, color, typography, and component behavior.*