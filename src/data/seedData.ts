import type {
  ChannelMetric,
  ContextBlock,
  FunnelItem,
  LedgerEntry,
  PaymentLink,
  PhysicalBook,
  PromptListing,
  SafariLesson,
  ToolMeta,
  VibeProject,
} from "../types/jenga";

export const JENGA_TOOLS: ToolMeta[] = [
  {
    id: "thumbnailsafi", index: "13", name: "Thumbnail Safi",
    tagline: "Local thumbnail preview and PNG export",
    description: "Compose a yellow-title thumbnail from an optional photo and download a 16:9 PNG.",
    stage: "Build", status: "Shipped",
  },
  {
    id: "workflowstacks", index: "14", name: "Workflow Stacks",
    tagline: "Build reusable creator checklists",
    description: "Arrange tools in sequence and export a stack locally as JSON.",
    stage: "Connect & Ship", status: "Shipped",
  },
  {
    id: "promptsoko",
    index: "01",
    name: "PromptSoko",
    tagline: "Prompt & agent skill marketplace",
    description:
      "Buy, inspect, and sell production-tested system prompts, agent skills, and workflow packs.",
    stage: "Build",
    status: "Live",
  },
  {
    id: "safarilearn",
    index: "02",
    name: "SafariLearn",
    tagline: "AI learning from beginner to pro",
    description:
      "Structured tracks covering prompt fundamentals, context architecture, and autonomous agents.",
    stage: "Build",
    status: "Live",
  },
  {
    id: "jengaprompts",
    index: "03",
    name: "JengaPrompts",
    tagline: "Prompt engineering workbench",
    description:
      "Construct layered prompts, benchmark variants A/B side-by-side, and harden output schemas.",
    stage: "Build",
    status: "Shipped",
    pro: true,
  },
  {
    id: "vizprompts",
    index: "04",
    name: "VizPrompts Studio",
    tagline: "Visual-to-visual remix studio",
    description:
      "Extract structural composition from reference visuals and synthesize targeted style remix blueprints.",
    stage: "Build",
    status: "Live",
    pro: true,
  },
  {
    id: "jengacontext",
    index: "05",
    name: "JengaContext",
    tagline: "Context engineering workbench",
    description:
      "Assemble, prioritize, compress, and audit context stacks before shipping to production models.",
    stage: "Build",
    status: "Shipped",
  },
  {
    id: "jengaui",
    index: "06",
    name: "JengaUI",
    tagline: "UI/UX generating platform",
    description:
      "Generate live responsive interfaces and copyable React TSX components from product briefs.",
    stage: "Build",
    status: "Live",
    pro: true,
  },
  {
    id: "vibeshare",
    index: "07",
    name: "VibeShare KE",
    tagline: "Vibecoded & AI project network",
    description:
      "Showcase shipped builds, inspect stacks, upvote fellow builders, and trade feedback.",
    stage: "Connect & Ship",
    status: "Live",
  },
  {
    id: "bookshare",
    index: "08",
    name: "BookShare KE",
    tagline: "Physical book sharing hubs",
    description:
      "Borrow, lend, and swap physical engineering, design, and fiction books across Kenyan hubs.",
    stage: "Connect & Ship",
    status: "Live",
  },
  {
    id: "bunifuagent",
    index: "09",
    name: "BunifuAgent",
    tagline: "Creativity & productivity agent",
    description:
      "Turn high-level product goals into multi-step execution checklists with drafted deliverables.",
    stage: "Connect & Ship",
    status: "Building",
    pro: true,
  },
  {
    id: "datamambo",
    index: "10",
    name: "DataMambo",
    tagline: "Social metrics analysis engine",
    description:
      "Compare channel impressions, engagement, and conversion leaks with AI-assisted growth actions.",
    stage: "Grow & Get Paid",
    status: "Live",
  },
  {
    id: "kahawapay",
    index: "11",
    name: "KahawaPay",
    tagline: "Creator payment & tip rails",
    description:
      "Create M-Pesa and card checkout links for digital skills, workshops, and creator tips.",
    stage: "Grow & Get Paid",
    status: "Shipped",
  },
  {
    id: "postiflow",
    index: "12",
    name: "PostiFlow",
    tagline: "Content distribution funnel",
    description:
      "Repurpose one build note into native posts across channels and track every piece to Shipped.",
    stage: "Grow & Get Paid",
    status: "Live",
  },
];

export const INITIAL_LISTINGS: PromptListing[] = [
  {
    id: "ps-1",
    title: "M-Pesa Daraja Integration Architect",
    category: "Agent Skills",
    author: "Wanjiku Kamau",
    priceKes: 1200,
    priceUsd: 9,
    sales: 142,
    summary:
      "Production skill packet for scaffolding STK Push, C2B callbacks, and idempotent ledger verification in TypeScript.",
    promptTemplate:
      "Role: Senior Kenyan FinTech Systems Engineer.\nTask: Design an idempotent M-Pesa Daraja STK Push callback handler with Express and Zod validation.\nConstraints: Never trust callback amounts without querying TransactionStatus; log CheckoutRequestID cleanly.",
    owned: true,
  },
  {
    id: "ps-2",
    title: "Swahili-English Code-Switch Copywriter",
    category: "System Prompts",
    author: "Brian Ochieng",
    priceKes: 650,
    priceUsd: 5,
    sales: 318,
    summary:
      "Natural Nairobi Sheng & English brand copy prompt tuned for fintech, mobility, and creator launches without cringe.",
    promptTemplate:
      "Role: Nairobi Brand Copywriter.\nTone: Direct, warm, crisp street-smart clarity.\nRules: Use natural Kenyan English with selective Sheng anchors only where cadence improves readability. Avoid forced slang.",
  },
  {
    id: "ps-3",
    title: "Architectural Concrete & Yellow Editorial Remix",
    category: "Visual Workflows",
    author: "Amina Hassan",
    priceKes: 900,
    priceUsd: 7,
    sales: 89,
    summary:
      "Two-stage visual remix directive converting smartphone architecture shots into Swiss-Nairobi screenprint compositions.",
    promptTemplate:
      "Analyze primary structural diagonal lines -> Strip sky gradient to flat #FAF9F5 paper -> Apply #0A0A0A high-contrast ink shadows -> Restrict accent to single #FFD100 structural beam.",
  },
  {
    id: "ps-4",
    title: "Strict TypeScript Refactor & Audit Skill",
    category: "Coding",
    author: "Kevin Mwangi",
    priceKes: 1500,
    priceUsd: 12,
    sales: 204,
    summary:
      "Agent instruction set that eliminates `any`, extracts pure domain types, and produces zero-regression diff plans.",
    promptTemplate:
      "Audit every exported interface. Replace implicit any with discriminated unions. Output a step-by-step migration plan ordered by leaf dependencies first.",
  },
  {
    id: "ps-5",
    title: "SaaS Landing Page Critique & Conversion Grid",
    category: "System Prompts",
    author: "Faith Muthoni",
    priceKes: 800,
    priceUsd: 6,
    sales: 176,
    summary:
      "Evaluates hero clarity, proof adjacency, and CTA friction in under 30 seconds with actionable rewrites.",
    promptTemplate:
      "Evaluate above-the-fold clarity in 3 checks: (1) Who is it for, (2) What concrete problem is removed, (3) Next step in <= 4 words. Rewrite weak headlines.",
  },
];

export const SAFARI_LESSONS: SafariLesson[] = [
  {
    id: "sl-1",
    track: "Beginner",
    number: "01",
    title: "Anatomy of a Construction-Grade Prompt",
    duration: "12 min",
    summary:
      "Move past vague one-liners. Structure Role, Task, Constraints, and Output Contract like a blueprint.",
    keyTakeaways: [
      "Separate non-negotiable rules into System Instructions rather than burying them in user chat.",
      "Specify exact output shapes (JSON keys, bullet caps, or table columns) to eliminate formatting drift.",
      "Name what the model must NOT do—negative constraints prevent filler and hallucinated caveats.",
    ],
    practicePrompt:
      "Write a prompt that summarizes a 500-word product spec into 3 risks, 3 milestones, and 1 launch date.",
  },
  {
    id: "sl-2",
    track: "Beginner",
    number: "02",
    title: "Few-Shot Anchoring & Tone Calibration",
    duration: "15 min",
    summary:
      "Show two crisp input/output pairs instead of writing three paragraphs of style adjectives.",
    keyTakeaways: [
      "Two diverse, high-signal examples beat ten redundant ones.",
      "Match example length to your target output length—models mirror verbosity.",
      "Include one edge-case example showing how to refuse or flag missing data.",
    ],
    practicePrompt:
      "Create two few-shot pairs teaching an AI support desk how to respond to M-Pesa receipt delays.",
  },
  {
    id: "sl-3",
    track: "Intermediate",
    number: "03",
    title: "Context Engineering & Token Budgeting",
    duration: "20 min",
    summary:
      "Curate what enters the context window: active state, domain rules, and memory compression.",
    keyTakeaways: [
      "Order matters: place critical invariants at the top and the immediate task at the bottom.",
      "Strip boilerplate HTML and duplicate metadata before injecting documents.",
      "Use XML or bracketed block headers so the model cleanly separates rules from user data.",
    ],
    practicePrompt:
      "Compress a 1,200-word company handbook excerpt into a 180-word context block without losing policy thresholds.",
  },
  {
    id: "sl-4",
    track: "Intermediate",
    number: "04",
    title: "Visual-to-Visual Prompting & Multimodal Specs",
    duration: "18 min",
    summary:
      "Use reference images as structural anchors to drive deterministic layout, palette, and lighting remixes.",
    keyTakeaways: [
      "Deconstruct an image into Composition, Materiality, Lighting, and Palette before changing any one axis.",
      "Lock geometry while swapping surface texture to maintain brand continuity across assets.",
    ],
    practicePrompt:
      "Describe how to transform a sunlit outdoor product photo into a flat Swiss-poster studio frame.",
  },
  {
    id: "sl-5",
    track: "Pro",
    number: "05",
    title: "Designing Reliable Tool-Using Agents",
    duration: "25 min",
    summary:
      "Architect bounded agent loops with typed tool schemas, verification checkpoints, and graceful fallbacks.",
    keyTakeaways: [
      "Keep tool schemas narrow with explicit enum fields and clear parameter descriptions.",
      "Separate planning steps from irreversible write/payment actions with explicit confirmation.",
      "Log every step's input/output state so failures are inspectable and resumable.",
    ],
    practicePrompt:
      "Design a 4-step BunifuAgent workflow that turns raw user feedback into a prioritized sprint sheet.",
  },
];

export const INITIAL_CONTEXT_BLOCKS: ContextBlock[] = [
  {
    id: "cb-1",
    title: "Jengo Brand & Voice Rules",
    kind: "System Rules",
    weight: "Critical",
    enabled: true,
    content:
      "Write directly and technically. Say what a tool does, never how excited we are about it. Avoid exclamation points, hype words like 'revolutionize', and filler intros.",
  },
  {
    id: "cb-2",
    title: "East Africa Payment & Currency Format",
    kind: "Domain Docs",
    weight: "High",
    enabled: true,
    content:
      "Display Kenyan Shilling amounts as KES 1,200 and USD equivalents in brackets when relevant. Support M-Pesa STK Push and card rails in checkout flows.",
  },
  {
    id: "cb-3",
    title: "Structured Output Delimiters",
    kind: "Constraints",
    weight: "Critical",
    enabled: true,
    content:
      "Always cite exact block titles when referencing policy constraints. If required context is absent, state 'MISSING_CONTEXT:' followed by the exact field needed.",
  },
  {
    id: "cb-4",
    title: "Creator Launch Changelog Example",
    kind: "Few-Shot",
    weight: "Supporting",
    enabled: false,
    content:
      "Input: Added CSV export to DataMambo.\nOutput: Shipped CSV export in DataMambo. Export 30-day channel impressions and conversion rates in one click.",
  },
];

export const INITIAL_VIBES: VibeProject[] = [
  {
    id: "vs-1",
    title: "MatatuRoute Live",
    creator: "Dennis Kiprop",
    handle: "@kiprop_builds",
    city: "Nairobi",
    stack: "Gemini",
    summary:
      "Vibecoded stage-by-stage matatu fare & route estimator for CBD -> Rongai, Thika Road, and Ngong Road with voice Swahili queries.",
    demoUrl: "mataturoute.ke",
    image: "/src/assets/images/vibeshare_workspace_1795721526667.jpg",
    upvotes: 64,
    createdAt: "2h ago",
    comments: [
      {
        id: "c-1",
        author: "Wanjiku K.",
        text: "Tested the Rongai fare lookup during rush hour—spot on.",
        time: "1h ago",
      },
    ],
  },
  {
    id: "vs-2",
    title: "ShambaSoil Scanner",
    creator: "Mercy Chebet",
    handle: "@chebet_ai",
    city: "Eldoret",
    stack: "Agents",
    summary:
      "Multimodal crop leaf & topsoil photo analyzer giving smallholders practical fertilizer ratios and rainfall timing.",
    demoUrl: "shambasoil.app",
    upvotes: 51,
    createdAt: "6h ago",
    comments: [],
  },
  {
    id: "vs-3",
    title: "Kibera Sound Map",
    creator: "Tarek Abdi",
    handle: "@tarek_io",
    city: "Nairobi",
    stack: "Next/Vite",
    summary:
      "Interactive neighborhood audio archive & community story builder packaged into a zero-install web app.",
    demoUrl: "kiberasound.org",
    upvotes: 39,
    createdAt: "1d ago",
    comments: [],
  },
];

export const INITIAL_BOOKS: PhysicalBook[] = [
  {
    id: "bk-1",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    category: "AI & Systems",
    owner: "Samuel Njoroge",
    hub: "Nairobi · Kilimani",
    condition: "Good",
    available: true,
    notes: "Highlighted chapters 5-7. Available for 2-week swap around Yaya Centre.",
    coverImage: "/src/assets/images/bookshare_editorial_1795721526356.jpg",
  },
  {
    id: "bk-2",
    title: "The Design of Everyday Things",
    author: "Don Norman",
    category: "Design",
    owner: "Zainab Omar",
    hub: "Mombasa",
    condition: "Mint",
    available: true,
    notes: "Revised edition. Pickup at Nyali or CBD book meetup.",
  },
  {
    id: "bk-3",
    title: "Build: An Unorthodox Guide to Making Things Worth Making",
    author: "Tony Fadell",
    category: "Business",
    owner: "Peter Otieno",
    hub: "Nairobi · Westlands",
    condition: "Good",
    available: false,
    borrower: "Grace W.",
    notes: "Due back next Tuesday. Ping for queue slot.",
  },
  {
    id: "bk-4",
    title: "AI Engineering",
    author: "Chip Huyen",
    category: "AI & Systems",
    owner: "Lydia Akinyi",
    hub: "Nairobi · CBD",
    condition: "Mint",
    available: true,
    notes: "Clean hardcover copy. Happy to swap for Systems Performance or Refactoring UI.",
  },
  {
    id: "bk-5",
    title: "Dust",
    author: "Yvonne Adhiambo Owuor",
    category: "Fiction",
    owner: "Daniel Karanja",
    hub: "Kisumu",
    condition: "Well-Read",
    available: true,
    notes: "Essential Kenyan literary read for weekend decompression.",
  },
];

export const INITIAL_METRICS: ChannelMetric[] = [
  {
    id: "cm-1",
    platform: "X / Twitter",
    followers: 14800,
    impressions: 186400,
    engagementRate: 4.8,
    clicks: 3920,
    conversions: 118,
  },
  {
    id: "cm-2",
    platform: "LinkedIn",
    followers: 6200,
    impressions: 74200,
    engagementRate: 6.1,
    clicks: 2410,
    conversions: 94,
  },
  {
    id: "cm-3",
    platform: "TikTok",
    followers: 22500,
    impressions: 312000,
    engagementRate: 7.4,
    clicks: 1640,
    conversions: 41,
  },
  {
    id: "cm-4",
    platform: "YouTube",
    followers: 4100,
    impressions: 48900,
    engagementRate: 5.3,
    clicks: 1890,
    conversions: 76,
  },
];

export const INITIAL_PAYMENT_LINKS: PaymentLink[] = [
  {
    id: "kp-1",
    title: "Buy me a Kahawa (Builder Tip)",
    type: "Tip / Kahawa",
    amountKes: 350,
    amountUsd: 3,
    rail: "M-Pesa + Card",
    active: true,
    paymentsCount: 47,
  },
  {
    id: "kp-2",
    title: "Bunifu Prompt Pack v1",
    type: "Skill Pack",
    amountKes: 1500,
    amountUsd: 12,
    rail: "M-Pesa + Card",
    active: true,
    paymentsCount: 29,
  },
  {
    id: "kp-3",
    title: "Nairobi AI Weekend Workshop Seat",
    type: "Workshop",
    amountKes: 3500,
    amountUsd: 27,
    rail: "M-Pesa STK",
    active: true,
    paymentsCount: 14,
  },
];

export const INITIAL_LEDGER: LedgerEntry[] = [
  {
    id: "tx-104",
    date: "Today · 10:14",
    description: "Bunifu Prompt Pack v1",
    payer: "0712 *** 842",
    method: "M-Pesa",
    amountKes: 1500,
    status: "Simulated",
  },
  {
    id: "tx-103",
    date: "Today · 08:47",
    description: "PromptSoko · M-Pesa Daraja Skill",
    payer: "kevin@studio.ke",
    method: "PromptSoko",
    amountKes: 1200,
    status: "Simulated",
  },
  {
    id: "tx-102",
    date: "Yesterday",
    description: "Buy me a Kahawa (Builder Tip)",
    payer: "0724 *** 119",
    method: "M-Pesa",
    amountKes: 350,
    status: "Simulated",
  },
  {
    id: "tx-101",
    date: "Nov 24",
    description: "Nairobi AI Weekend Workshop Seat",
    payer: "amina@design.co.ke",
    method: "Card",
    amountKes: 3500,
    status: "Simulated",
  },
];

export const INITIAL_FUNNEL: FunnelItem[] = [
  {
    id: "pf-1",
    title: "How we built JengaContext token compression",
    stage: "Shipped",
    channels: ["X Thread", "LinkedIn", "Newsletter"],
    scheduledFor: "Nov 25",
    coreCopy:
      "Most prompts fail because context is bloated, not because the model is weak. Here is our 3-block structure.",
  },
  {
    id: "pf-2",
    title: "VizPrompts Nairobi brutalist poster breakdown",
    stage: "Channel Ready",
    channels: ["X Thread", "TikTok Script"],
    scheduledFor: "Tomorrow · 09:00",
    coreCopy:
      "Taking a concrete daylight photo from Nairobi CBD and locking geometry for a flat screenprint remix.",
  },
  {
    id: "pf-3",
    title: "Accepting KES tips in 60 seconds with KahawaPay",
    stage: "Drafting",
    channels: ["LinkedIn", "YouTube Short"],
    scheduledFor: "Fri · 11:00",
    coreCopy:
      "Creator monetization in East Africa needs instant M-Pesa rails paired with global card fallback.",
  },
  {
    id: "pf-4",
    title: "5 physical books circulating in BookShare Kilimani",
    stage: "Idea",
    channels: ["X Thread", "Instagram"],
    scheduledFor: "Unscheduled",
    coreCopy:
      "Why local peer-to-peer technical book swaps beat hoarding unread hardcovers on shelves.",
  },
];

export const VIZ_PRESET_ASSETS = [
  {
    id: "viz-arch",
    label: "Nairobi Concrete Pavilion",
    path: "/src/assets/images/viz_nairobi_arch_1795721526322.jpg",
    note: "Brutalist concrete & steel geometry in crisp daylight",
  },
  {
    id: "viz-poster",
    label: "Swiss-African Geometric Print",
    path: "/src/assets/images/viz_geometric_poster_1795721526080.jpg",
    note: "Black & industrial yellow screenprint blocks",
  },
];
