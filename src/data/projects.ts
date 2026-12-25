export type ProjectSlug = 'studentdiscounts' | 'jp-associate' | 'snack-catalog';

export interface ApproachPoint {
  heading: string;
  body: string;
}

export interface PipelineStep {
  step: string;
  label: string;
}

export interface ProjectItem {
  slug: ProjectSlug;
  index: string;
  title: string;
  subtitle: string;
  url: string;
  previewVariant: 'directory' | 'advisory' | 'showcase';
  image: string;
  imageFit: 'cover' | 'contain';
  role: string;
  period: string;
  field: string;
  stack: string;
  tagline: string;
  brief: string[];
  approachTitle: string;
  approachPoints: ApproachPoint[];
  pipelineSteps: PipelineStep[];
  outcome: string;
  caption: string;
  nextSlug: ProjectSlug;
}

export const projects: ProjectItem[] = [
  {
    slug: 'studentdiscounts',
    index: '[01]',
    title: 'StudentDiscounts.fyi',
    subtitle: 'Directory / Web App',
    url: 'https://studentdiscounts.fyi',
    previewVariant: 'directory',
    image: '/studentdiscount.png',
    imageFit: 'cover',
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
    index: '[02]',
    title: 'JP Associate',
    subtitle: 'Insurance / Web App & CRM',
    url: 'https://jpassociate.in',
    previewVariant: 'advisory',
    image: '/jpassociate.png',
    imageFit: 'cover',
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
    index: '[03]',
    title: 'Snack Catalog',
    subtitle: 'Product Showcase / Web Build',
    url: 'https://samplebox-two.vercel.app/',
    previewVariant: 'showcase',
    image: '/samplewebsite.png',
    imageFit: 'contain',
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
    nextSlug: 'studentdiscounts',
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projects.find((p) => p.slug === slug);
}
