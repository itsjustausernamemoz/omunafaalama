# 🐑🐐🐄 FARM PROFIT SYSTEM™ — COMPLETE BUILD PROMPT
## For Google Jules (or any AI Coding Agent)

---

## ROLE & MISSION

You are a senior full-stack engineer and agricultural software specialist. Your task is to build the **Farm Profit System™** — a production-ready web application for commercial livestock farmers in Namibia (and southern Africa broadly) to track profitability, cashflow and sales across three enterprises: **Sheep, Goats and Cattle**.

The system must be **farmer-friendly first** — simple, fast and forgiving for users who are not tech-savvy. Every interaction should feel natural and require minimal training.

---

## TECH STACK (non-negotiable)

| Layer         | Technology                          |
|---------------|-------------------------------------|
| Frontend      | React 18 + Vite 5                   |
| Styling       | Tailwind CSS 3 + CSS variables      |
| Routing       | React Router DOM v6                 |
| Charts        | Recharts 2                          |
| Backend/DB    | Supabase (Postgres + Auth + RLS)    |
| State         | React Context + localStorage sync   |
| Notifications | react-hot-toast                     |
| Icons         | lucide-react                        |
| Reports       | jsPDF + jspdf-autotable + xlsx      |
| Fonts         | Playfair Display (headings) + DM Sans (body) + DM Mono (numbers) — Google Fonts |

---

## DESIGN SYSTEM

### Colour Palette
```css
--earth:       #2D4A1E   /* Primary — dark farm green */
--earth-mid:   #3D6B2A   /* Hover states */
--earth-lt:    #5A8C3F   /* Light accent */
--gold:        #C8960C   /* Secondary — harvest gold */
--gold-lt:     #F5C842   /* Gold highlight */
--gold-pale:   #FFF8DC   /* Gold background tint */
--sand:        #F2EAD3   /* Tab bars, section backgrounds */
--cream:       #FAFAF5   /* App background */
--sheep:       #1565C0   /* Sheep enterprise blue */
--goat:        #6A1B9A   /* Goat enterprise purple */
--cattle:      #BF360C   /* Cattle enterprise rust */
--text:        #1A1A1A
--text-2:      #4A4A4A
--text-3:      #888888
--border:      #DDD8CC
--rust:        #C62828   /* Error / deficit */
--rust-lt:     #FDECEA
```

### Typography Rules
- **All headings/titles**: `Playfair Display`, serif, 700–900 weight
- **Body/UI text**: `DM Sans`, sans-serif, 300–600 weight
- **All numbers/currency**: `DM Mono`, monospace — EVERY financial figure must use this font
- Font sizes: page titles 22px, card titles 16px, body 13px, labels 12px, hints 11px

### Layout
- Fixed left sidebar: 260px wide, `--earth` background
- Main content: `margin-left: 260px`, cream background
- Sticky topbar: 64px height, white background
- Content padding: 32px
- Cards: white background, 12px border-radius, 1px `--border` border, soft shadow
- All monetary values display as: `N$ 1,234` (Namibian Dollar)
- Negative values display in parentheses with rust colour: `(N$ 1,234)`

### Stat Cards
- Always have a 3px coloured top border (gradient per variant)
- Variants: `green`, `gold`, `blue`, `rust`, `purple`
- Value uses Playfair Display at 28px

---

## PROJECT STRUCTURE

```
farm-profit-system/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
├── .env.example                  # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
├── .gitignore
└── src/
    ├── main.jsx                  # ReactDOM.createRoot + BrowserRouter + Toaster
    ├── App.jsx                   # Route definitions + FarmProvider wrapper
    ├── index.css                 # Tailwind directives + all component classes
    │
    ├── context/
    │   └── FarmContext.jsx       # Global state, auto-save, calcFarm()
    │
    ├── lib/
    │   ├── calculations.js       # calcEnterprise(), calcFarm() — pure functions
    │   ├── formatters.js         # fmt(), fmtFull(), fmtNum(), pct(), constants
    │   ├── defaultFarm.js        # Default farm data structure
    │   ├── supabase.js           # Supabase client init (graceful if not configured)
    │   └── reportGenerator.js   # CSV, PDF, Excel export functions
    │
    ├── hooks/
    │   └── useSupabaseSync.js    # Hook: sync farm data to/from Supabase
    │
    ├── components/
    │   ├── layout/
    │   │   ├── Sidebar.jsx
    │   │   └── Topbar.jsx
    │   └── ui/
    │       ├── StatCard.jsx
    │       ├── CustomTooltip.jsx  # Recharts custom tooltip
    │       ├── Modal.jsx          # Reusable modal wrapper
    │       ├── EmptyState.jsx     # Reusable empty state
    │       └── Badge.jsx          # Enterprise / status badges
    │
    └── pages/
        ├── Dashboard.jsx
        ├── Livestock.jsx
        ├── Sales.jsx
        ├── Cashflow.jsx
        ├── Reports.jsx
        └── Settings.jsx
```

---

## DATA MODEL

### Farm Object (stored in localStorage + Supabase)
```javascript
{
  id:     'uuid',           // Supabase farm ID
  name:   'My Farm',
  owner:  'Farmer Name',
  region: 'Namibia',
  season: '2025/2026',

  livestock: {
    sheep: {
      enabled: true,
      breeds: [
        {
          id: 1,
          name: 'Dorper',
          count: 200,          // number of breeding females
          reproRate: 0.88,     // lambs per ewe (can exceed 1.0 for multiples)
          avgSaleWeight: 38,   // kg per animal at sale
          pricePerKg: 32       // N$ per kg live weight
        }
      ],
      survivalRate: 0.92,      // % of offspring surviving to sale age
      offtakeRate: 0.80,       // % of available animals marketed this season
      additionalProducts: [    // wool, pelts, stud sales — user-defined
        { id: 1, name: 'Wool', unitPrice: 28, quantity: 450, unit: 'kg' }
      ],
      costs: {
        feed: 18000,           // All N$ annual amounts
        vet: 6000,
        shearing: 4000,
        labour: 12000,
        dipping: 3000,
        other: 2000
      }
    },
    goat:   { /* same structure */ },
    cattle: { /* same structure */ }
  },

  sharedCosts: {
    land: 0,
    insurance: 12000,
    vehicle: 18000,
    admin: 6000,
    debt: 0,
    interestRate: 0.085
  },

  costAlloc: {
    sheep: 0.333,    // must sum to 1.000
    goat: 0.333,
    cattle: 0.334
  },

  cashflow: [        // 12 months, Jan–Dec
    {
      month: 'Jan',
      receipts: { sheep: 0, goat: 0, cattle: 0, other: 0 },
      payments: { feed: 0, health: 0, labour: 0, fixed: 0, operations: 0, capital: 0 }
    }
    // ... × 12
  ],

  sales: [           // Actual recorded sales
    {
      id: 'uuid',
      date: '2025-08-15',
      enterprise: 'sheep',          // 'sheep' | 'goat' | 'cattle'
      saleType: 'auction',          // 'auction' | 'private' | 'abattoir'
      buyer: 'Agra Windhoek',
      headCount: 45,
      avgWeightKg: 36.5,
      pricePerKg: 33.50,
      totalAmount: 55148.75,        // always store computed total
      notes: 'Lot 14A, Grade A'
    }
  ]
}
```

---

## PROFIT CALCULATION ENGINE (`src/lib/calculations.js`)

This is the core of the system. Implement exactly as follows:

```javascript
export function calcEnterprise(ent, sharedCosts, allocPct) {
  // 1. Production
  const totalBreedingFemales = ent.breeds.reduce((a, b) => a + b.count, 0)
  const totalOffspring       = ent.breeds.reduce((a, b) => a + b.count * b.reproRate, 0)
  const availableForSale     = totalOffspring * ent.survivalRate
  const animalsSold          = Math.round(availableForSale * ent.offtakeRate)

  // 2. Revenue — PRIMARY: meat/live animal sales (pro-rated by breed)
  const meatRevenue = ent.breeds.reduce((sum, b) => {
    const share     = totalBreedingFemales > 0 ? b.count / totalBreedingFemales : 0
    const breedSold = Math.round(share * animalsSold)
    return sum + breedSold * b.avgSaleWeight * b.pricePerKg
  }, 0)

  // 3. Revenue — SECONDARY: additional products (wool, mohair, dairy, etc.)
  const additionalRevenue = (ent.additionalProducts || [])
    .reduce((s, p) => s + p.unitPrice * p.quantity, 0)

  const totalRevenue = meatRevenue + additionalRevenue

  // 4. Direct costs (enterprise-specific)
  const directCosts = Object.values(ent.costs).reduce((a, b) => a + b, 0)

  // 5. Allocated shared fixed costs
  const totalShared  = (sharedCosts.debt * sharedCosts.interestRate)
                     + sharedCosts.land + sharedCosts.insurance
                     + sharedCosts.vehicle + sharedCosts.admin
  const allocatedFixed = totalShared * allocPct

  // 6. Profitability metrics
  const totalCosts  = directCosts + allocatedFixed
  const grossMargin = totalRevenue - directCosts
  const netProfit   = totalRevenue - totalCosts

  return {
    totalBreedingFemales, totalOffspring, availableForSale, animalsSold,
    meatRevenue, additionalRevenue, totalRevenue,
    directCosts, allocatedFixed, totalCosts,
    grossMargin, netProfit,
    grossMarginPct:       totalRevenue ? grossMargin / totalRevenue : 0,
    netMarginPct:         totalRevenue ? netProfit   / totalRevenue : 0,
    revenuePerHead:       animalsSold  ? totalRevenue / animalsSold : 0,
    costPerHead:          animalsSold  ? totalCosts   / animalsSold : 0,
    profitPerHead:        animalsSold  ? netProfit    / animalsSold : 0,
    breakEvenPricePerKg:  animalsSold && ent.breeds[0]?.avgSaleWeight
                          ? totalCosts / animalsSold / ent.breeds[0].avgSaleWeight
                          : 0,
  }
}

export function calcFarm(farm) {
  const res = {}
  for (const ent of ['sheep', 'goat', 'cattle']) {
    if (farm.livestock[ent].enabled) {
      res[ent] = calcEnterprise(
        farm.livestock[ent],
        farm.sharedCosts,
        farm.costAlloc[ent]
      )
    }
  }
  return {
    ...res,
    farm: {
      totalRevenue: Object.values(res).reduce((a, b) => a + (b.totalRevenue || 0), 0),
      totalCosts:   Object.values(res).reduce((a, b) => a + (b.totalCosts   || 0), 0),
      totalProfit:  Object.values(res).reduce((a, b) => a + (b.netProfit    || 0), 0),
      totalAnimals: Object.values(res).reduce((a, b) => a + (b.animalsSold  || 0), 0),
    }
  }
}
```

---

## PAGE SPECIFICATIONS

### 1. DASHBOARD (`/`)

**KPI Cards (row of 5):**
- Total Revenue (green)
- Total Costs (gold)
- Net Farm Profit (blue if positive, rust if negative)
- Animals Sold — head count (purple)
- Revenue per Head (gold)

**Charts (all using Recharts, all responsive):**

1. **Clustered Bar Chart** — Revenue vs Direct Costs vs Net Profit per enterprise
   - Colors: Revenue=#2E7D32, Direct Costs=#E53935, Net Profit=#F9A825
   - Y-axis formatted as `N$ 100K`

2. **Donut Pie Chart** — Revenue contribution % per enterprise
   - Colors: Sheep=#1565C0, Goat=#6A1B9A, Cattle=#BF360C
   - Labels show `Enterprise: XX%`
   - Inner hole shows total revenue

3. **Stacked Bar Chart** — Cost structure (Feed/Vet/Labour/Other) per enterprise
   - 4 stacked segments: Feed=#66BB6A, Vet=#42A5F5, Labour=#FFA726, Other=#AB47BC

4. **Horizontal Bar Chart** — Gross Margin % and Net Margin % per enterprise
   - Layout: vertical (categories on Y axis)
   - Supports negative values (extend left of zero line)

5. **Area Chart** — Monthly cashflow: Receipts (green fill), Payments (red fill), Net line (gold)
   - Gradient fills with opacity fade
   - All 12 months on X axis

**Enterprise Summary Table** at the bottom:
- Columns: Enterprise | Animals Sold | Revenue | Direct Costs | Fixed (alloc.) | Net Profit | Net Margin | Break-even /kg
- Farm Total row in gold background, bold
- Profit/loss colour-coded

---

### 2. LIVESTOCK (`/livestock`)

**Enterprise selector** — 3 large buttons (Sheep/Goats/Cattle) that switch the active enterprise. Active button fills with enterprise colour.

**For each enterprise, show two side-by-side cards:**

**Left card — Breed Groups:**
- List of breed groups, each showing: breed name (editable inline), breeding females, reproduction rate, avg sale weight, price per kg
- Editable fields for all values (type=number inputs)
- `+ Add Breed` button — adds a new breed row with defaults
- `Remove` button per breed (disabled if only 1 breed)
- Below breeds: Survival Rate (%) and Offtake Rate (%) inputs with hint text
- Auto-calculated display: "Offspring: 176 | Available for Sale: 162 | Animals Sold: 130"

**Right card — Direct Costs:**
- 6 cost fields: Feed, Vet & Health, Shearing/Clipping, Labour, Dipping & Dosing, Other
- Each with a label, N$ input, and hint text describing what to include
- Running total shown at bottom in gold panel

**Additional Products card** (full width below):
- Table of user-defined products with: Name, Unit, Price/Unit, Quantity, Total Revenue, Delete
- `+ Add Product` button opens a modal
- Modal fields: Product Name, Unit of Measure (dropdown: kg/head/litre/bale/fleece/pelt/unit), Price per Unit, Quantity
- Live preview of revenue total in modal
- Empty state: "Primary income is from live animal/meat sales. Add extras like wool, mohair, dairy here."
- **Farmers primarily sell animals for meat to auctions or individuals — this is the default revenue stream**

---

### 3. SALES REGISTER (`/sales`)

**Purpose:** Record every actual sale event — auction results, private sales, abattoir deliveries.

**KPI row:**
- Total Sales Revenue (green)
- Animals Sold / Recorded (blue)
- Average Revenue per Head (gold)

**Record Sale button** → opens modal with:
- Sale Date (date picker)
- Sale Type: Auction 🔨 | Private Sale 🤝 | Abattoir Direct 🏭
- Enterprise: Sheep / Goats / Cattle
- Buyer Name (text, optional)
- Head Count (integer)
- Avg Weight kg/head (decimal)
- Price per kg N$ (decimal)
- **Live total calculation shown prominently**: `45 head × 36.5kg × N$33.50 = N$ 55,149`
- Notes (optional text)

**Sales table** (sorted newest first):
- Columns: Date | Enterprise | Type | Buyer | Head | Avg Wt | Price/kg | Total | Delete
- Enterprise shown as coloured badge
- Type shown as emoji badge
- Delete with confirmation

---

### 4. CASHFLOW TRACKER (`/cashflow`)

**KPI row:**
- Annual Receipts (green)
- Annual Payments (rust)
- Annual Net (blue/rust depending on sign)
- Deficit Months count (rust if >0, green if 0)

**Month selector** — 12 pill buttons (Jan–Dec). Active month highlighted in `--earth`. Deficit months shown with ⚠ icon and rust border.

**Active month — two side-by-side cards:**

Left card (green left border) — **Receipts**:
- Sheep livestock sales
- Goat livestock sales
- Cattle livestock sales
- Other income / grants
- Total Receipts shown in green panel

Right card (rust left border) — **Payments**:
- Feed & Nutrition
- Animal Health & Vet
- Labour & Wages
- Fixed Costs (rent, insurance)
- Operations (fuel, repairs)
- Capital (purchases, infrastructure)
- Total Payments shown in rust panel

**Monthly Position card** below (full width):
- Net Cashflow (green if positive, rust if negative)
- Closing Balance (running cumulative — sky blue if positive, rust if negative)
- Deficit warning alert if closing balance < 0

**Annual Cashflow Table** at bottom:
- All 12 months as rows
- Columns: Month | Receipts | Payments | Net | Closing Balance
- Closing Balance column: running cumulative (each month's balance = previous + net)
- Deficit rows highlighted with ⚠ and rust text
- Annual Total row in gold

---

### 5. REPORTS (`/reports`)

**Report type selector** — Monthly / Quarterly / Annual buttons

**Period selector** (when monthly selected: month dropdown; when quarterly: Q1/Q2/Q3/Q4)

**Download buttons:**
- `Download CSV` — generates and downloads a structured CSV
- `Download Excel` — generates .xlsx using the xlsx library with formatted columns
- `Download PDF` — generates PDF using jsPDF + autotable, landscape A4, with farm logo area
- `Print` — triggers window.print() with print-optimised CSS

**Report Preview** (live, always visible):

1. **Report Header** — dark green banner with farm name, season, report type, date generated

2. **Farm Summary** — 6-metric grid:
   Total Revenue | Total Costs | Net Farm Profit | Animals Sold | Net Margin % | Revenue per Head

3. **Enterprise Performance Table**:
   Enterprise | Animals Sold | Revenue | Direct Costs | Fixed Costs | Net Profit | Net Margin %

4. **Quarterly Cashflow Summary Table**:
   Quarter | Receipts | Payments | Net Position
   (Always show all 4 quarters regardless of report type)

5. **Sales Register** (if sales exist):
   Date | Enterprise | Type | Buyer | Head | Total

6. **Report Footer** — "Generated by Farm Profit System™ · {date} · {farm name}"

**CSV export structure** — must include:
- Farm metadata section
- Enterprise profit breakdown
- Monthly cashflow all 12 months
- Sales register
- All amounts as plain numbers (no currency symbols in CSV)

**Excel export** — use xlsx library:
- Sheet 1: Farm Summary
- Sheet 2: Enterprise Breakdown
- Sheet 3: Monthly Cashflow
- Sheet 4: Sales Register
- Bold headers, number formatting

**PDF export** — use jsPDF + autotable:
- Landscape A4
- Dark green header bar with farm name in white Playfair-style
- Tables with alternating row colours
- Page numbers in footer

---

### 6. SETTINGS (`/settings`)

**Tabs:** Farm Details | Shared Costs | Supabase | Data Management

**Farm Details tab:**
- Farm Name, Owner/Manager, Region/Location, Production Season
- Save button

**Shared Costs tab** (two cards side by side):

Left — Annual shared fixed costs:
- Land Rental/Lease
- Insurance (all livestock & equipment)
- Vehicle & Equipment (fuel, repairs, depreciation)
- Admin, Levies & Other
- Total Farm Debt
- Interest Rate on Debt (%)

Right — Cost Allocation:
- Sheep share %, Goat share %, Cattle share %
- Progress bars per enterprise (enterprise colour)
- Validation: shows green ✓ if sum = 100%, orange ⚠ if not
- Hint: "Must sum to 100%"

**Supabase tab:**
- Info alert explaining backend integration
- Supabase Project URL input
- Supabase Anon Key input (password type)
- "Connect to Supabase" button
- Connection status indicator
- "Show SQL Schema" toggle — reveals the complete setup SQL in a dark code block
- Copy SQL button

**Supabase SQL Schema to display:**
```sql
CREATE TABLE farms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE sales (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  farm_id UUID REFERENCES farms(id) ON DELETE CASCADE,
  sale_date DATE NOT NULL,
  enterprise TEXT NOT NULL CHECK (enterprise IN ('sheep','goat','cattle')),
  sale_type TEXT NOT NULL DEFAULT 'auction',
  buyer_name TEXT,
  head_count INTEGER NOT NULL,
  avg_weight_kg NUMERIC(8,2),
  price_per_kg NUMERIC(8,2),
  total_amount NUMERIC(12,2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE cashflow_entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  farm_id UUID REFERENCES farms(id) ON DELETE CASCADE,
  entry_date DATE NOT NULL,
  entry_type TEXT CHECK (entry_type IN ('receipt','payment')),
  category TEXT NOT NULL,
  enterprise TEXT,
  description TEXT,
  amount NUMERIC(12,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE cashflow_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users own their farms"
  ON farms FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Farm sales access"
  ON sales FOR ALL USING (
    EXISTS (SELECT 1 FROM farms WHERE id = farm_id AND user_id = auth.uid())
  );
CREATE POLICY "Farm cashflow access"
  ON cashflow_entries FOR ALL USING (
    EXISTS (SELECT 1 FROM farms WHERE id = farm_id AND user_id = auth.uid())
  );
```

**Data Management tab:**
- Save to localStorage (manual)
- Load from localStorage
- Export all data as JSON backup
- Import JSON backup (file input)
- Reset all data to defaults (with confirm dialog)

---

## SIDEBAR NAVIGATION

```
[Farm logo / name area]
[Farm badge: name + season + live net profit]

OVERVIEW
  📊 Dashboard
  🐾 Livestock
  🏷️ Sales Register  [badge: sale count]

FINANCE
  💰 Cashflow
  📋 Reports

SYSTEM
  ⚙️ Settings

[Footer: version + copyright]
```

Active nav item: white text, gold left border (3px), subtle white background.

---

## TOPBAR

- Left: Current page title (Playfair Display, 20px, earth green)
- Right: Live net profit display (DM Mono) + "Reports" button

---

## FARMER UX PRINCIPLES

1. **Primary business = selling animals for meat** to auctions or private buyers. Every default, label and hint text must reflect this reality.

2. **All inputs are forgiving** — never crash on empty or zero inputs. Show `—` or `N$ 0` gracefully.

3. **Auto-save everything** — no save buttons required for data entry. Save to localStorage on every change. Sync to Supabase debounced (1 second after last change).

4. **Colour coding is consistent everywhere**:
   - Sheep = blue (#1565C0)
   - Goats = purple (#6A1B9A)
   - Cattle = rust/brown (#BF360C)
   - Profit/positive = green (#2E7D32)
   - Loss/negative = red (#C62828)

5. **Numbers always use DM Mono font** — every currency value, percentage, head count.

6. **Break-even price is always visible** — farmers need to know the minimum price per kg to cover costs.

7. **Deficit months are always flagged** — ⚠ icon, rust colour, warning alert.

8. **Empty states are helpful** — explain what to do next, show a relevant action button.

9. **Modals are dismissible** — click overlay or × to close, always.

10. **Mobile responsive** — sidebar collapses on screens < 900px. All grids collapse to single column.

---

## RECHARTS CONFIGURATION

- All charts: `<ResponsiveContainer width="100%" height={260}>`
- Grid: `<CartesianGrid strokeDasharray="3 3" stroke="#EEE8DC" />`
- Tick font: `fontSize: 12, fontFamily: "'DM Sans'"`
- Number ticks: `fontSize: 11, fontFamily: "'DM Mono'"`
- Custom tooltip component for all charts — white background, `--border` border, 8px radius, DM Sans font
- Legend: `wrapperStyle={{ fontSize: 12, fontFamily: "'DM Sans'" }}`
- Y-axis formatter: values ≥ 1000 shown as `N$ 100K`, values ≥ 1,000,000 as `N$ 1.2M`

---

## REPORT GENERATION (`src/lib/reportGenerator.js`)

```javascript
// CSV
export function generateCSV(farm, calc, period) { ... }

// Excel (.xlsx)
export function generateExcel(farm, calc, period) { ... }
// Uses xlsx library
// 4 sheets: Summary, Enterprises, Cashflow, Sales
// Bold headers, right-aligned numbers, column widths set

// PDF
export function generatePDF(farm, calc, period) { ... }
// Uses jsPDF + autotable
// Landscape A4
// Dark green header (#2D4A1E) with white title
// Alternating row colours: white / #F2EAD3
// Page numbers: "Page X of Y"
// Footer: farm name + generated date
```

---

## SUPABASE SYNC HOOK (`src/hooks/useSupabaseSync.js`)

```javascript
export function useSupabaseSync(farm, setFarm) {
  // 1. On mount: load farm data from Supabase if configured + user logged in
  // 2. Debounced save (1000ms) on every farm change
  // 3. Gracefully no-ops if Supabase not configured (isSupabaseConfigured = false)
  // 4. Shows toast on sync success/failure
  // 5. Handles conflict resolution: Supabase wins on initial load, local wins on updates
}
```

---

## ENVIRONMENT VARIABLES

```bash
# .env (never commit this file)
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Access in code: `import.meta.env.VITE_SUPABASE_URL`

The app must work fully offline without Supabase configured — localStorage is the fallback.

---

## NPM SCRIPTS

```json
"scripts": {
  "dev":     "vite",
  "build":   "vite build",
  "preview": "vite preview",
  "lint":    "eslint src --ext .js,.jsx"
}
```

Run with:
```bash
npm install
npm run dev      # → http://localhost:3000 (auto-opens browser)
npm run build    # → /dist folder ready for deployment
```

---

## DEPLOYMENT

**Vercel (recommended):**
```bash
npm i -g vercel
vercel
# Set env vars: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
```

**Netlify:**
```bash
npm run build
# Deploy /dist folder
# Set env vars in Netlify dashboard
```

---

## QUALITY CHECKLIST

Before considering the build complete, verify:

- [ ] `npm install` completes without errors
- [ ] `npm run dev` starts and opens at localhost:3000
- [ ] All 6 pages render without console errors
- [ ] Changing a livestock input immediately updates Dashboard charts
- [ ] Adding a sale updates the Sales count badge in sidebar
- [ ] Deficit months show ⚠ in cashflow month selector
- [ ] CSV download produces a valid, openable file
- [ ] PDF download opens a properly formatted landscape PDF
- [ ] Excel download opens with 4 sheets
- [ ] Data persists after browser refresh (localStorage)
- [ ] All monetary values use DM Mono font
- [ ] All numbers formatted as `N$ 1,234` (no decimals on whole amounts)
- [ ] Negative numbers shown as `(N$ 1,234)` in rust colour
- [ ] Break-even price per kg shown on Dashboard table and Livestock page
- [ ] Cost allocation % sum validation works in Settings
- [ ] App works fully with Supabase env vars absent (localStorage only mode)
- [ ] Mobile: sidebar collapses, grids stack to single column

---

*Built for commercial livestock farmers in Namibia and southern Africa.*
*Primary enterprise: selling animals for meat at auctions and to private buyers.*
*Farm Profit System™ — Turning farm numbers into useful insights.*
