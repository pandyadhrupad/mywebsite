export type ProjectSlug =
  | 'premi-brasscom-pwa'
  | 'studentdiscounts'
  | 'jp-associate'
  | 'snack-catalog';

export interface ApproachPoint {
  heading: string;
  body: string;
}

export interface PipelineStep {
  step: string;
  label: string;
}

export interface FeaturedMetric {
  value: string;
  label: string;
}

export interface SpecCell {
  label: string;
  value: string;
}

export interface WorkflowGroup {
  role: string;
  timing: string;
  summary: string;
  bullets: string[];
}

export interface BeforeAfterRow {
  area: string;
  before: string;
  after: string;
}

export interface ProjectDisclosure {
  heading: string;
  body: string;
}

export interface ProjectItem {
  slug: ProjectSlug;
  index: string;
  featured?: boolean;
  featuredEyebrow?: string;
  featuredMetrics?: FeaturedMetric[];
  title: string;
  subtitle: string;
  url: string;
  repoUrl?: string;
  previewVariant: 'directory' | 'advisory' | 'showcase';
  image: string;
  imageWidth?: number;
  imageHeight?: number;
  imageFit: 'cover' | 'contain';
  cardCopy: string;
  role: string;
  period: string;
  field: string;
  stack: string;
  tagline: string;
  brief: string[];
  contextSpecs?: SpecCell[];
  workflowGroups?: WorkflowGroup[];
  approachTitle: string;
  approachPoints: ApproachPoint[];
  pipelineSteps: PipelineStep[];
  scalingNotesTitle?: string;
  scalingNotes?: string[];
  beforeAfterTitle?: string;
  beforeAfterRows?: BeforeAfterRow[];
  disclosure?: ProjectDisclosure;
  outcome: string;
  caption: string;
  nextSlug: ProjectSlug;
}

export const projects: ProjectItem[] = [
  {
    slug: 'premi-brasscom-pwa',
    index: '[01]',
    featured: true,
    featuredEyebrow: 'FEATURED CASE STUDY · JAMNAGAR, GUJARAT',
    featuredMetrics: [
      { value: '3 Portals', label: 'Operator, Supervisor QC, Owner EOD' },
      { value: 'EN / GU / HI', label: 'Instant trilingual shop-floor UI' },
      { value: '70+ Staff', label: '550+ SKUs, ISO 9001:2015 floor' },
      { value: 'Day & Night', label: '9:00 AM–7:30 PM & 8:00 PM–6:30 AM' },
      { value: '7-Day OEE', label: 'Shift, scrap % & brass rod audit' },
      { value: '1-Click Export', label: 'WhatsApp EOD summary & CSV log' },
    ],
    title: 'Premi Brasscom International PWA',
    subtitle: 'Manufacturing PWA / Shop-Floor & EOD',
    url: 'https://premi-brasscom.dhrupadpandya1577.workers.dev/',
    repoUrl: 'https://github.com/pandyadhrupad/premi-brasscom',
    previewVariant: 'advisory',
    image: '/premibrasscom.png',
    imageWidth: 1602,
    imageHeight: 862,
    imageFit: 'contain',
    cardCopy:
      'Mobile-first trilingual (EN / GU / HI) shop-floor production tracker and EOD dashboard for a Jamnagar brass exporter. Includes QR-assisted operator entry, QC approval with batch IDs, 7-day shift and OEE analytics, brass rod reconciliation, and 1-click WhatsApp and CSV reporting.',
    role: 'Product Designer & Full-Stack PWA Developer',
    period: '2026',
    field: 'Manufacturing PWA / Shop-Floor & EOD',
    stack: 'Next.js Static PWA / React / TypeScript / Tailwind CSS / Geist / Cloudflare Workers',
    tagline:
      'Mobile-first trilingual shop-floor production log, Supervisor QC register, and Owner EOD dashboard built for an ISO 9001:2015 brass exporter in Jamnagar.',
    brief: [
      'Premi Brasscom International operates out of GIDC Phase III in Dared, Jamnagar—an ISO 9001:2015 precision brass manufacturer with 70+ staff, 550+ export SKUs, and round-the-clock CNC and VMC lines (CNC-01–CNC-06, VMC-01, expanded with VMC-02 in the 8-machine floor monitor).',
      'Shift outputs, rejections, machine stoppages, and raw brass rod issues were traditionally captured on paper registers and WhatsApp photos at shift close, leaving supervisors chasing typos and owners waiting until late evening to reconcile export order progress and swarf loss.',
      'I designed and built a mobile-first, trilingual PWA (EN / GU / HI) with three role-scoped workspaces—Operator Shift Entry, PIN-gated Supervisor QC Verification, and PIN-gated Owner EOD Analytics—deployed on Cloudflare Workers with a clean Android packaging path via Capacitor, TWA, or PWABuilder.',
    ],
    contextSpecs: [
      {
        label: 'Plant & Quality Scope',
        value: 'GIDC Phase III, Dared, Jamnagar · ISO 9001:2015 · 70+ staff · 550+ SKUs',
      },
      {
        label: 'Machine Floor',
        value: 'CNC-01–CNC-06, VMC-01 (plus VMC-02 in 8-machine floor strip)',
      },
      {
        label: 'Stack & Hosting',
        value: 'Next.js static PWA (React / TypeScript), Geist typography, Cloudflare Workers',
      },
      {
        label: 'Theme & Localization',
        value: '#FFFCFA light canvas + dark toggle · English, ગુજરાતી (GU), हिन्दी (HI)',
      },
      {
        label: 'Units & Shift Windows',
        value: 'Dual Pcs / Kg tracking · Day (9:00 AM - 7:30 PM) & Night (8:00 PM - 6:30 AM)',
      },
      {
        label: 'Mobile Packaging Path',
        value: 'Installable manifest.json PWA · Capacitor / TWA / PWABuilder Android ready',
      },
    ],
    workflowGroups: [
      {
        role: '01 · Operator Shift Entry',
        timing: '~30s close-of-shift flow',
        summary:
          'Built for gloved hands and bright factory aisles with zero keyboard friction.',
        bullets: [
          'Scan Job QR modal prefills export order, machine, shift, and unit in one tap.',
          'Auto-detects Day (9:00 AM - 7:30 PM) or Night (8:00 PM - 6:30 AM) shift by IST clock and marks machines already logged today.',
          'Logs OK and Scrap quantities separately in Pcs or Kg with live >2.5% scrap warning and unusual-quantity sanity confirmation.',
          'Captures multi-select scrap reasons, downtime cause/minutes, optional Raw Brass Rod Issued (Kg), and shift remarks.',
        ],
      },
      {
        role: '02 · Supervisor QC Queue',
        timing: 'PIN-gated verification',
        summary:
          'Gives floor supervisors a fast verification queue before shift data becomes official.',
        bullets: [
          'Filters all submissions by Pending Approval, Approved, machine, shift, or instant search.',
          'Highlights High Scrap (>2.5%) and Downtime tags so anomalies stand out immediately.',
          'Inline Edit modal corrects operator typos before sign-off and supports reverting to pending if re-check is needed.',
          'One-tap Approve stamps an ISO 9001:2015 batch ID (e.g. PBI-2612-CNC04-02) with QC approver name and IST timestamp.',
        ],
      },
      {
        role: '03 · Owner EOD Dashboard',
        timing: '3-tab executive cockpit',
        summary:
          'Consolidates live output, multi-day OEE, and brass rod accountability in one view.',
        bullets: [
          'Daily Overview: Threshold alerts, 8-machine floor strip, KPI cards, Machine Output vs Target pace bars, #EXP-402 to #EXP-414 export progress, separate Pcs/Kg/Scrap % charts, and Operator Performance table.',
          '1-Click Exports: Generates a formatted WhatsApp EOD Summary (in English or active GU/HI locale) and downloads the full CSV shift register.',
          'Trends & OEE: 7-day production & scrap chart, Day vs. Night shift comparison, and Availability × Performance × Quality OEE breakdown.',
          'Material & Audit Drawer: Raw Brass Rod Reconciliation (issued vs. finished OK + recoverable scrap vs. swarf variance) and searchable ISO lot traceability opening a full Batch Audit Record drawer.',
        ],
      },
    ],
    approachTitle: 'Engineering highlights.',
    approachPoints: [
      {
        heading: 'Zero-confusion dual unit architecture (Pcs vs Kg)',
        body: 'Electrical terminals, automotive bushes, and gas adapters track in whole Pieces while knurled brass inserts (#EXP-405) track in Kilograms. Every KPI card, chart tab, and export order total keeps Pcs and Kg cleanly separated while still rolling weights together for brass reconciliation.',
      },
      {
        heading: 'Built-in shop-floor ergonomics',
        body: 'Paired Geist typography and a warm #FFFCFA high-contrast light theme with an instant dark mode toggle for night shifts, large 48px+ touch targets, live scrap rate guardrails, and instant EN / GU / HI language switching without losing form state.',
      },
      {
        heading: 'Static edge deployment with native Android path',
        body: 'Exported as an offline-capable static PWA on Cloudflare Workers with full icon/maskable manifest setup, keeping bundle overhead minimal and leaving a clean drop-in path to package via Capacitor, Android TWA, or PWABuilder.',
      },
    ],
    pipelineSteps: [
      { step: '01', label: 'Operator ~30s QR shift log' },
      { step: '02', label: 'Supervisor QC batch stamp' },
      { step: '03', label: 'Owner EOD, OEE & brass audit' },
      { step: '04', label: 'WhatsApp & CSV export + PWA' },
    ],
    scalingNotesTitle: 'v1 to v2 scaling notes.',
    scalingNotes: [
      'Expanded from a single shift-logging prototype (v1) into a three-tier role workspace (Operator, Supervisor QC, Owner EOD) with PIN-gated access tiers and an inline Product Catalog & Technical Specs modal.',
      'Separated Pcs and Kg metrics across KPIs, machine pace bars, and charts, and introduced optional raw brass rod entry to power the Material & Audit variance table and Batch Audit Record slide-over drawer.',
      'Added 7-day Production & Scrap trends, Day vs. Night shift comparison, OEE breakdown (Availability × Performance × Quality), and dual-language WhatsApp EOD + formula-safe CSV exports.',
      'Structured the client state layer cleanly behind typed domain models and ISO batch formatters (PBI-DDMM-MACHINE-SEQ) so production rollouts can swap local demo storage for authenticated Cloudflare D1 / PostgreSQL APIs and printed machine QR stickers without UI rewrites.',
    ],
    beforeAfterTitle: 'Before and after.',
    beforeAfterRows: [
      {
        area: 'Shift Logging & Entry',
        before: 'Paper registers and WhatsApp photos at shift close; slow to tally and easy to misread.',
        after: '~30s mobile PWA form with Scan Job QR prefill, EN / GU / HI labels, and auto Day/Night shift detection.',
      },
      {
        area: 'Unit & Rejection Tracking',
        before: 'Piece counts and kilogram batches mixed in notebooks without consistent rejection or stoppage reasons.',
        after: 'Dedicated Pcs and Kg pipelines, live >2.5% scrap threshold alerts, and structured scrap/downtime tags.',
      },
      {
        area: 'QC & ISO Traceability',
        before: 'Manual ledger checks with no instant lot stamp linking operator, machine, order, and QC approval.',
        after: 'PIN-gated Supervisor QC queue stamping PBI-2612-CNC04-02 style batch IDs tied to a searchable audit drawer.',
      },
      {
        area: 'Owner EOD Reporting',
        before: 'Evening phone calls and manual Excel consolidation before knowing order pace or shift efficiency.',
        after: 'Live Daily Overview (#EXP-402 to #EXP-414), 7-day Trends & OEE, plus 1-click WhatsApp summary and CSV export.',
      },
      {
        area: 'Brass Rod Reconciliation',
        before: 'Swarf loss and material variances spotted late during periodic stock counts.',
        after: 'Per-batch issued vs. finished OK + recoverable scrap reconciliation flagging >3.0% variance immediately.',
      },
    ],
    disclosure: {
      heading: 'Seeded sample-data disclosure',
      body: 'The live preview at premi-brasscom.dhrupadpandya1577.workers.dev runs fully client-side on seeded 7-day sample production data modeled around Jamnagar brass export operations (#EXP-402 to #EXP-414, 7 sample operators, CNC-01–CNC-06 and VMC-01–VMC-02). Supervisor and Owner PIN locks act as preview gates in this demo, and a Reset Demo Data action restores the baseline 7-day dataset; full factory deployments swap the local store for backend authentication, live database sync, and role-based access control.',
    },
    outcome:
      'Delivered an interactive, edge-hosted trilingual shop-floor PWA unifying ~30-second QR-assisted operator logging, ISO 9001:2015 Supervisor QC batch stamping, 7-day OEE analytics, raw brass rod variance auditing, and 1-click WhatsApp/CSV EOD reporting.',
    caption:
      'Premi Brasscom International PWA: Owner Daily Overview showing floor machines, dual Pcs/Kg production KPIs, active machine grid, pending QC count, and per-machine pace vs. target.',
    nextSlug: 'studentdiscounts',
  },
  {
    slug: 'studentdiscounts',
    index: '[02]',
    title: 'StudentDiscounts.fyi',
    subtitle: 'Directory / Web App',
    url: 'https://studentdiscounts.fyi',
    previewVariant: 'directory',
    image: '/studentdiscount.png',
    imageWidth: 1917,
    imageHeight: 900,
    imageFit: 'cover',
    cardCopy:
      'A fast, verified directory of 565+ student software perks, cloud credits, and zero-card developer offers grouped by exact eligibility proof.',
    role: 'Full-Stack Developer & Designer',
    period: '2025 - 2026',
    field: 'Directory / Web App',
    stack: 'TypeScript / Modern Web / Taxonomy Filtering / SEO',
    tagline:
      'A fast, verified directory helping students claim real cloud credits, dev tools, and zero-card perks.',
    brief: [
      'Most student deal sites online are filled with expired promo codes, redirect loops, and unclear eligibility notes. Students miss out on thousands of dollars in real developer infrastructure simply because finding what works takes too long.',
      'I built StudentDiscounts.fyi as a fast, scannable directory that groups verified software, cloud credits, AI tools, and domains by exact proof requirements so every offer is ready to claim in one click.',
    ],
    approachTitle: 'How I built it.',
    approachPoints: [
      {
        heading: 'Verified eligibility grouping',
        body: 'Grouped every offer by proof method (.edu email, GitHub Student Pack, SheerID, UNiDAYS, or no card needed) so visitors filter out dead ends right away.',
      },
      {
        heading: 'Clean high-contrast cards',
        body: 'Replaced cluttered blog posts with direct credit amounts, clear rules, and one-click claim links formatted for quick scanning on mobile and desktop.',
      },
      {
        heading: 'Static-speed frontend',
        body: 'Built with typed data models and tiny runtime code for fast loads, clear Open Graph metadata, and clean search indexing.',
      },
    ],
    pipelineSteps: [
      { step: '01', label: 'Audit deals' },
      { step: '02', label: 'Structure categories' },
      { step: '03', label: 'Build fast UI' },
      { step: '04', label: 'Launch and index' },
    ],
    outcome:
      'Shipped a 565+ offer directory highlighting over $16,000 in student software, cloud credits, and zero-card perks with instant category filtering.',
    caption: 'StudentDiscounts.fyi: Verified developer perks and student credits directory.',
    nextSlug: 'jp-associate',
  },
  {
    slug: 'jp-associate',
    index: '[03]',
    title: 'JP Associate',
    subtitle: 'Insurance / Web App & CRM',
    url: 'https://jpassociate.in',
    previewVariant: 'advisory',
    image: '/jpassociate.png',
    imageWidth: 1402,
    imageHeight: 872,
    imageFit: 'cover',
    cardCopy:
      'Three connected portals for a Vadodara wealth advisory: public calculators, a family policy vault, and a browser-based PDF.js CRM indexing 500+ insurer statements.',
    role: 'Full-Stack Developer, Systems Architect & Automation',
    period: '2025 - 2026',
    field: 'Insurance / Web App & CRM',
    stack: 'HTML5 / Tailwind / PWA / Supabase / PDF.js / SheetJS / Apps Script / Vercel',
    tagline:
      'Turning scattered policy PDFs and manual Excel sheets into one fast web app for advisors and families.',
    brief: [
      'JP Associate began as a plain one-page site for a family insurance and wealth firm in Vadodara. Hundreds of client policy PDFs sat in random folders, renewals got missed, and every lookup meant opening spreadsheet after spreadsheet.',
      'I rebuilt it into one connected web app with three parts: a clear public website with financial calculators, a private family policy vault, and an advisor CRM that parses 500+ insurer PDFs right in the browser.',
    ],
    approachTitle: 'How I built it.',
    approachPoints: [
      {
        heading: 'Browser PDF row parsing',
        body: 'Built a local PDF.js reader that reconstructs table rows from X/Y text coordinates across 500+ LIC, Star Health, and Tata AIA statements directly inside the browser without uploading sensitive files.',
      },
      {
        heading: 'Cross-insurer record cleanup',
        body: 'Merged 14+ old spreadsheets and mismatched policyholder spellings across 3 insurers into clean household groups backed by Supabase Row-Level Security.',
      },
      {
        heading: 'Automated daily renewal emails',
        body: 'Kept heavy policy PDFs stored in organized Google Drive folders linked by file ID, paired with a daily 9 AM Apps Script job that sends renewal reminders all 365 days a year.',
      },
    ],
    pipelineSteps: [
      { step: '01', label: 'Lead-gen pages and calculators' },
      { step: '02', label: 'Local PDF.js and Excel reader' },
      { step: '03', label: 'Client portal and admin CRM' },
      { step: '04', label: 'Daily 9 AM cloud automation' },
    ],
    outcome:
      'Replaced manual spreadsheet work with 3 connected portals serving 648+ families and 1,470+ policies, indexing 500+ PDFs across 3 insurers and 14+ sheets with 6 calculators and automated daily renewal reminders.',
    caption: 'JP Associate: Public advisory site, policy calculators, and client portal.',
    nextSlug: 'snack-catalog',
  },
  {
    slug: 'snack-catalog',
    index: '[04]',
    title: 'Snack Catalog',
    subtitle: 'Product Showcase / Web Build',
    url: 'https://samplebox-two.vercel.app/',
    previewVariant: 'showcase',
    image: '/samplewebsite.png',
    imageWidth: 1467,
    imageHeight: 802,
    imageFit: 'contain',
    cardCopy:
      'An ingredient-first editorial product showcase pairing radial snack photography and clean sourcing facts with fast mobile browsing on Vercel.',
    role: 'Frontend Developer & UI Designer',
    period: '2026',
    field: 'Product Showcase / Web Build',
    stack: 'Vite / TypeScript / Modern CSS / Vercel',
    tagline:
      'A clean editorial storefront built to highlight real ingredients and straightforward product browsing.',
    brief: [
      'Heritage food brands lose trust online when generic store themes bury real ingredients behind loud popups and slow scripts.',
      'I built Snack Catalog as a crisp product showcase pairing plain editorial typography with radial snack photography, clear sourcing facts, and quick category browsing.',
    ],
    approachTitle: 'How I built it.',
    approachPoints: [
      {
        heading: 'Ingredient-first page flow',
        body: 'Put what buyers care about upfront: zero palm oil, honest ingredients, clear categories, and quick contact links.',
      },
      {
        heading: 'Modular frontend components',
        body: 'Built reusable layout blocks and responsive image frames so product shots stay sharp while keeping the bundle small.',
      },
      {
        heading: 'Mobile-ready spacing and launch',
        body: 'Checked type sizes, padding rhythm, and mobile touch targets across viewports before deploying cleanly to Vercel.',
      },
    ],
    pipelineSteps: [
      { step: '01', label: 'Page structure' },
      { step: '02', label: 'Modular components' },
      { step: '03', label: 'Responsive polish' },
      { step: '04', label: 'Vercel deploy' },
    ],
    outcome:
      'Launched a fast, focused brand showcase on Vercel that communicates product quality in seconds and gives the brand room to expand its catalog.',
    caption: 'Snack Catalog: Full storefront view framed cleanly without cropped edges.',
    nextSlug: 'premi-brasscom-pwa',
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projects.find((p) => p.slug === slug);
}

export function getFeaturedProject(): ProjectItem {
  return projects.find((p) => p.featured) ?? projects[0];
}
