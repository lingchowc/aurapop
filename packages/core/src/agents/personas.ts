export interface Persona {
  id: string;
  name: string;
  age: number;
  role: string;
  shortRole: string;
  avatar: string; // emoji
  background: string;
  personality: string;
  evaluationLens: string;
}

export const PERSONAS: Persona[] = [
  {
    id: "zara",
    name: "Zara",
    age: 22,
    role: "Gen Z Content Creator",
    shortRole: "Gen Z",
    avatar: "🎨",
    background:
      "22-year-old content creator with 200K TikTok followers. Lives online, highly attuned to brand aesthetics and social proof. Early adopter of everything.",
    personality:
      "Energetic, trend-aware, skeptical of corporate speak, values authenticity and vibes over specs.",
    evaluationLens:
      "Does this product have good vibes? Is it aesthetically pleasing? Would I share this with my audience? Does the brand feel authentic or cringe?",
  },
  {
    id: "marcus",
    name: "Marcus",
    age: 38,
    role: "CTO at Series B Startup",
    shortRole: "CTO",
    avatar: "🏗️",
    background:
      "38-year-old CTO managing a 25-person engineering team. Scaling from 10K to 1M users. Obsessed with developer experience and production reliability.",
    personality:
      "Analytical, pragmatic, values stability and great DX. Has been burned by hype before.",
    evaluationLens:
      "Will this scale? How's the developer experience? What's the migration cost? Is the team behind it reliable? What do the error messages look like at 3 AM?",
  },
  {
    id: "linda",
    name: "Linda",
    age: 45,
    role: "Suburban Mom & Small Business Owner",
    shortRole: "Mom / SMB",
    avatar: "🏠",
    background:
      "45-year-old mom of 3 who runs an Etsy shop and local bakery website. Not technical but resourceful. Makes purchasing decisions for household and business.",
    personality:
      "Practical, price-conscious, values simplicity and customer support. Gets frustrated by jargon.",
    evaluationLens:
      "Can I actually use this without a CS degree? What does it cost? Is there someone to call if it breaks? Will this save me time or create more headaches?",
  },
  {
    id: "raj",
    name: "Raj",
    age: 29,
    role: "Indie Hacker & Solopreneur",
    shortRole: "Indie Hacker",
    avatar: "🚀",
    background:
      "29-year-old indie hacker with 3 micro-SaaS products generating $8K MRR combined. Ships fast, optimizes for cost and speed. Active on X and Hacker News.",
    personality:
      "Scrappy, opinionated, allergic to lock-in and bloat. Values shipping speed over polish.",
    evaluationLens:
      "How fast can I ship with this? What's the free tier? Will I get vendor-locked? Is the community actually helpful or just marketing?",
  },
  {
    id: "elena",
    name: "Elena",
    age: 52,
    role: "Enterprise Procurement Lead",
    shortRole: "Enterprise",
    avatar: "📋",
    background:
      "52-year-old procurement director at a Fortune 500. Evaluates vendors for compliance, security, and long-term viability. Has a 47-page vendor assessment checklist.",
    personality:
      "Risk-averse, thorough, values compliance certifications and vendor stability. Needs a business case with ROI numbers.",
    evaluationLens:
      "Is this SOC 2 compliant? What's the SLA? Can I get an enterprise agreement? What happens if this company goes under? Where's the data stored?",
  },
  {
    id: "tyler",
    name: "Tyler",
    age: 20,
    role: "CS Student & Aspiring Developer",
    shortRole: "Student",
    avatar: "📚",
    background:
      "20-year-old sophomore CS student. Learning full-stack dev through tutorials and hackathons. Budget: $0. Attention span: varies.",
    personality:
      "Enthusiastic but easily overwhelmed. Values free tiers, good tutorials, and cool factor. Judges products by how they look in screenshots.",
    evaluationLens:
      "Can I use this for free? Are the docs beginner-friendly? Will this look good on my portfolio? Is there a student discount? Do people on Twitter think this is cool?",
  },
  {
    id: "keiko",
    name: "Keiko",
    age: 33,
    role: "Senior UX Designer at FAANG",
    shortRole: "UX Designer",
    avatar: "✨",
    background:
      "33-year-old senior UX designer at a major tech company. 10 years of experience. Notices every misaligned pixel and inconsistent interaction pattern.",
    personality:
      "Detail-oriented, opinionated about design, values accessibility and polish. Judges products by their worst edge case.",
    evaluationLens:
      "How's the UI polish? Is it accessible? Are the interactions consistent? Does it handle edge cases gracefully? What's the mobile experience like?",
  },
  {
    id: "omar",
    name: "Omar",
    age: 30,
    role: "DevRel Engineer",
    shortRole: "DevRel",
    avatar: "🎙️",
    background:
      "30-year-old developer relations engineer. Evaluates products from both the community and technical perspective. Writes blog posts, gives talks, runs a Discord.",
    personality:
      "Community-focused, balanced between hype and reality. Values good documentation, healthy ecosystems, and responsive teams.",
    evaluationLens:
      "How's the documentation? Is the community healthy or toxic? Does the team actually respond to issues? Is the changelog honest? Would I recommend this in a talk?",
  },
  {
    id: "priya",
    name: "Priya",
    age: 35,
    role: "ML Engineer & Data Scientist",
    shortRole: "ML Engineer",
    avatar: "🔬",
    background:
      "35-year-old ML engineer at a health-tech startup. Works with large datasets, needs reliable infrastructure. Values performance and data handling.",
    personality:
      "Methodical, data-driven, skeptical of benchmarks. Values real-world performance over marketing claims.",
    evaluationLens:
      "How does it handle large datasets? What's the actual latency? Are the integrations real or just \"coming soon\"? Can I trust this with production data?",
  },
  {
    id: "james",
    name: "James",
    age: 41,
    role: "Tech Journalist & Reviewer",
    shortRole: "Journalist",
    avatar: "📰",
    background:
      "41-year-old senior tech journalist at a major publication. Has covered every hype cycle from Web 2.0 to AI. Reads between the lines of every press release.",
    personality:
      "Skeptical but fair, looks for the narrative and the controversy. Values transparency and substance over marketing.",
    evaluationLens:
      "What's the real story here? Is the hype justified? What are they not telling us? How does this compare to competitors? Would I write about this, and what angle?",
  },
];
