/**
 * Pitch agent service layer
 *
 * Four agents are wired here:
 *   1. Research Agent       – analyses uploaded documents, returns structured findings
 *   2. Storycoaster Agent   – takes section notes, returns polished narrative
 *   3. Bold Ideas Generator – takes pitch context, returns creative idea cards
 *   4. TITAN Agent          – reads Storycoaster narratives, pre-fills TITAN structure
 *
 * Calls are routed through the provider-agnostic LLM adapter in `./llm`.
 * When no adapter is configured (no env vars set) each function falls back to
 * realistic mock data so the UI stays fully functional without an API key.
 */

import { getAdapter } from "./llm";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ResearchFindings {
  "The audience": string;
  "Decision-makers and stakeholders": string;
  "The audience's needs": string;
  "The market": string;
  "The audience's competition": string;
  "Our competition": string;
  "Products or services": string;
  "The brief and requirements": string;
  "Evidence": string;
  "Open questions": string;
  "Areas requiring further research": string;
}

export interface BoldIdea {
  type: "Theme" | "Cold open" | "Metaphor" | "Memorable moment" | "Creative transition" | "Experience";
  idea: string;
}

export interface StorycoasterAgentInput {
  sectionId: string;
  sectionTitle: string;
  notes: string[];
  researchContext?: string;
}

export interface BoldIdeasAgentInput {
  pitchContext: string;
  storycoasterSections: { title: string; polished: string }[];
  titanSummary?: string;   // Beginning + Middle headlines + End from TITAN
  researchSummary?: string; // Key findings from Stage 2
}

export interface BoldIdeaChatInput {
  message: string;          // user's specific pitch element or question
  pitchContext?: string;
  storycoasterSections?: { title: string; polished: string }[];
  titanSummary?: string;
}

export interface TitanAgentInput {
  storycoasterSections: { id: string; title: string; polished: string }[];
  pitchContext?: string;
}

export interface TitanAgentOutput {
  beginning: string[];   // 3 items matching BEGINNING_ITEMS order
  middle: {
    headline: string;
    subtopics: { headline: string; evidence: string }[];
  }[];                   // exactly 3 topics, each with 3 subtopics
  end: string[];         // 3 items matching END_ITEMS order
}

// ─── Section description lookup (mirrors INITIAL_STORYCOASTER in App.tsx) ────

const SECTION_DESCRIPTIONS: Record<string, string> = {
  s1: "Set the scene. Why does this matter right now? What is happening in the world that makes this the right moment to act?",
  s2: "What could the future look like if we get this right? Paint an emotional picture of success.",
  s3: "What is standing between today and that future? The obstacles create tension and make the solution necessary.",
  s4: "What is the central idea that changes the direction? This is the pivot point of your story.",
  s5: "What needs to be true or in place for the big idea to work? These are the conditions for success.",
  s6: "Why are you specifically the right people to make this happen? What is genuinely different about you?",
};

// ─── PDF text extraction (mirrors extractPdfText in App.tsx) ─────────────────

async function extractPdfText(file: File): Promise<string> {
  try {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.mjs",
      import.meta.url
    ).toString();

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const pageTexts: string[] = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item: { str?: string }) => item.str ?? "")
        .join(" ");
      pageTexts.push(pageText);
    }
    return pageTexts.join("\n");
  } catch {
    return "";
  }
}

// ─── Agent 1: Research Agent ──────────────────────────────────────────────────

/**
 * Extracts text from each uploaded file and sends a single structured prompt
 * to the LLM. Returns a ResearchFindings object with all 11 categories filled.
 * Falls back to mock data when no adapter is configured or the LLM returns
 * malformed JSON.
 */
export async function callResearchAgent(
  files: File[],
): Promise<ResearchFindings> {
  const adapter = getAdapter();
  if (!adapter) {
    return mockResearchFindings(files.length);
  }

  // Extract text from each file
  const fileTexts = await Promise.all(
    files.map(async (f) => {
      const isPdf = f.name.toLowerCase().endsWith(".pdf");
      const text = isPdf ? await extractPdfText(f) : await f.text().catch(() => "");
      return `--- ${f.name} ---\n${text}`;
    }),
  );
  const combinedContext = fileTexts.join("\n\n");

  const prompt = `You are a pitch research analyst. Analyse the source documents below and return a JSON object with exactly these 11 keys:
"The audience", "Decision-makers and stakeholders", "The audience's needs", "The market", "The audience's competition", "Our competition", "Products or services", "The brief and requirements", "Evidence", "Open questions", "Areas requiring further research".

Each value must be 1-3 concise sentences summarising what the documents reveal about that topic. If a topic is not covered, write "Not covered in the uploaded sources."
Return only valid JSON. No markdown fences, no prose outside the JSON.

DOCUMENTS:
${combinedContext}`;

  // Let API/network errors throw — the UI will surface them.
  // Only fall back to mock when the LLM returns valid text that isn't parseable JSON.
  const raw = await adapter.complete(prompt);

  // Strip markdown fences if the model wraps the JSON anyway
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();

  try {
    return JSON.parse(cleaned) as ResearchFindings;
  } catch (err) {
    console.warn("[callResearchAgent] LLM returned non-JSON — falling back to mock. Raw:", raw.slice(0, 200));
    return mockResearchFindings(files.length);
  }
}

// ─── Agent 2: Storycoaster Agent ─────────────────────────────────────────────

/**
 * Sends a single Storycoaster section (notes + title) to the LLM.
 * Returns a polished narrative string for that section.
 * Falls back to mock when no adapter is configured.
 */
export async function callStorycoasterAgent(
  input: StorycoasterAgentInput,
): Promise<string> {
  const adapter = getAdapter();
  if (!adapter) {
    return mockStorycoasterNarrative(input.sectionId, input.notes);
  }

  const sectionDescription = SECTION_DESCRIPTIONS[input.sectionId] ?? "";
  const notesBlock = input.notes.filter(Boolean).map((n) => `- ${n}`).join("\n");

  const researchBlock = input.researchContext
    ? `\nRESEARCH CONTEXT (from Stage 2 — use this to make the narrative specific and grounded):\n${input.researchContext}\n`
    : "";

  const prompt = `You are a pitch narrative writer. Write a polished, persuasive 3-5 sentence narrative for the following section of a pitch Storycoaster.

Section: ${input.sectionTitle}
Purpose: ${sectionDescription}

The audience is the hero of this story. Write from their perspective.
Use concise British English. Be emotional and specific. Do not use jargon or corporate language.
${researchBlock}
The speaker's raw ideas for this section:
${notesBlock || "- No notes provided"}

Return only the narrative paragraph. No headings, no bullet points, no explanation — just the paragraph.`;

  const raw = await adapter.complete(prompt);
  return raw.trim();
}

// ─── Agent 3: Bold Idea Generator ────────────────────────────────────────────

const BOLD_IDEA_TYPES = new Set<BoldIdea["type"]>([
  "Theme",
  "Cold open",
  "Metaphor",
  "Memorable moment",
  "Creative transition",
  "Experience",
]);

// The Danny Fontaine system prompt — used for both the batch generator and the chat mode.
// Rules extracted from creative.ts: bold, experiential, max 4 lines, no buzzwords,
// no "Pitch idea:" header, sounds like a confident human not AI.
const DANNY_FONTAINE_SYSTEM = `You are a world-class pitch coach inspired by Danny Fontaine.
Your job is to turn normal sales pitches into bold, experiential pitch ideas.

Rules:
- Make it experiential or emotionally impactful
- Suggest something the presenter could DO in a meeting
- No buzzwords
- Sound like a confident human, not AI
- Avoid repeating the user's sentence
- Be bold but plausible
- British English`;

/**
 * Generates 6 typed bold idea cards from the full pitch context.
 * Uses Research + Storycoaster + TITAN as grounding.
 * Falls back to mock data on any parse or validation error.
 */
export async function callBoldIdeasAgent(
  input: BoldIdeasAgentInput,
): Promise<BoldIdea[]> {
  const adapter = getAdapter();
  if (!adapter) {
    return mockBoldIdeas();
  }

  const storycoasterBlock = input.storycoasterSections
    .filter((s) => s.polished)
    .map((s) => `${s.title}: ${s.polished}`)
    .join("\n");

  const contextBlocks = [
    input.researchSummary ? `RESEARCH CONTEXT:\n${input.researchSummary}` : "",
    storycoasterBlock ? `STORYCOASTER:\n${storycoasterBlock}` : "",
    input.titanSummary ? `TITAN STRUCTURE:\n${input.titanSummary}` : "",
  ].filter(Boolean).join("\n\n");

  const prompt = `${DANNY_FONTAINE_SYSTEM}

Based on the pitch content below, generate exactly 6 bold, specific and memorable ideas to make this pitch stand out.

Return a JSON array of exactly 6 objects. Each object must have:
- "type": one of exactly these values: "Theme", "Cold open", "Metaphor", "Memorable moment", "Creative transition", "Experience"
- "idea": one specific, actionable idea — max 4 lines, no buzzwords, sounds human

One object per type. Ideas must be specific to this pitch — not generic advice.
Return only a valid JSON array. No markdown fences, no prose outside the JSON.

PITCH: ${input.pitchContext || "Pitch presentation"}

${contextBlocks || "No pitch content provided yet."}`;

  // Let API/network errors throw — the UI will surface them.
  const raw = await adapter.complete(prompt);

  // Strip markdown fences if the model wraps the JSON anyway
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();

  try {
    const parsed = JSON.parse(cleaned) as unknown[];
    const validated = parsed.filter(
      (item): item is BoldIdea =>
        typeof item === "object" &&
        item !== null &&
        BOLD_IDEA_TYPES.has((item as BoldIdea).type) &&
        typeof (item as BoldIdea).idea === "string" &&
        (item as BoldIdea).idea.length > 0,
    );
    if (validated.length === 0) throw new Error("No valid ideas in response");
    return validated;
  } catch (err) {
    console.warn("[callBoldIdeasAgent] LLM returned non-JSON — falling back to mock. Raw:", raw.slice(0, 200));
    return mockBoldIdeas();
  }
}

/**
 * Chat mode — user types any pitch element or question, gets back one
 * bold experiential suggestion. Mirrors the original creative.ts edge function
 * but runs through the same local adapter (no Supabase dependency).
 */
export async function callBoldIdeaChat(
  input: BoldIdeaChatInput,
): Promise<string> {
  const adapter = getAdapter();
  if (!adapter) {
    return mockBoldIdeaChat(input.message);
  }

  const contextLine = [
    input.pitchContext,
    input.titanSummary,
  ].filter(Boolean).join(" | ");

  const storyLine = (input.storycoasterSections ?? [])
    .filter((s) => s.polished)
    .map((s) => s.title)
    .join(", ");

  const systemPrompt = `${DANNY_FONTAINE_SYSTEM}

Output one creative pitch idea only. Max 4 lines. Do NOT include any header like "Pitch idea:" — just output the idea directly.${
  contextLine ? `\n\nPitch context: ${contextLine}` : ""
}${storyLine ? `\nStory beats: ${storyLine}` : ""}`;

  const prompt = `${systemPrompt}\n\nUser: ${input.message}`;
  const raw = await adapter.complete(prompt);
  return raw.trim();
}

// ─── Agent 4: TITAN Agent ─────────────────────────────────────────────────────

/**
 * Reads all 6 Storycoaster narratives and returns a suggested TITAN structure:
 * 3 Beginning items, 3 Middle topics (each with 3 subtopics + evidence),
 * and 3 End items.
 *
 * Mapping guidance given to the LLM:
 *   Beginning 1 (Cold Open)   ← distilled from Why Now
 *   Beginning 3 (Intent)      ← distilled from A Vision of the Future
 *   Middle topic 1            ← derived from Obstacles + Big Idea
 *   Middle topic 2            ← derived from Dependencies
 *   Middle topic 3            ← derived from Secret Sauce
 *   End item 2 (The Ask)      ← synthesised from Big Idea
 *   End item 3 (Closing Story)← synthesised from Secret Sauce
 *
 * Falls back to mock data when no adapter is configured or on parse failure.
 */
export async function callTitanAgent(
  input: TitanAgentInput,
): Promise<TitanAgentOutput> {
  const adapter = getAdapter();
  if (!adapter) {
    return mockTitanOutput(input.storycoasterSections);
  }

  const storyBlock = input.storycoasterSections
    .filter((s) => s.polished)
    .map((s) => `[${s.title}]\n${s.polished}`)
    .join("\n\n");

  const prompt = `You are a pitch structure expert. Based on the Storycoaster below, create a TITAN pitch structure.

TITAN organises a pitch into three parts:
- The Beginning: 3 items — "The Cold Open", "Introductions", "Your Intent for the Pitch"
- The Middle: 3 main topics, each with 3 subtopics (headline ~8 words) and supporting evidence (~1 sentence)
- The End: 3 items — "A Recap", "Your Ask", "A Closing Story"

Return a JSON object with this exact shape:
{
  "beginning": ["...", "...", "..."],
  "middle": [
    { "headline": "...", "subtopics": [{ "headline": "...", "evidence": "..." }, { "headline": "...", "evidence": "..." }, { "headline": "...", "evidence": "..." }] },
    { "headline": "...", "subtopics": [{ "headline": "...", "evidence": "..." }, { "headline": "...", "evidence": "..." }, { "headline": "...", "evidence": "..." }] },
    { "headline": "...", "subtopics": [{ "headline": "...", "evidence": "..." }, { "headline": "...", "evidence": "..." }, { "headline": "...", "evidence": "..." }] }
  ],
  "end": ["...", "...", "..."]
}

Rules:
- Each beginning/end item is a point-of-view headline of approximately 10 words
- Each topic headline is approximately 10 words
- Each subtopic headline is approximately 8 words
- Evidence is 1 concise sentence
- The audience is the hero — write from their perspective
- British English. Specific and direct. No jargon.
- Return only valid JSON. No markdown fences, no prose.

PITCH CONTEXT: ${input.pitchContext || "Pitch presentation"}

STORYCOASTER:
${storyBlock || "No storycoaster content provided."}`;

  const raw = await adapter.complete(prompt);
  const cleaned = raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();

  try {
    const parsed = JSON.parse(cleaned) as TitanAgentOutput;
    // Basic shape validation
    if (
      !Array.isArray(parsed.beginning) || parsed.beginning.length !== 3 ||
      !Array.isArray(parsed.middle) || parsed.middle.length !== 3 ||
      !Array.isArray(parsed.end) || parsed.end.length !== 3
    ) throw new Error("Invalid TITAN shape");
    return parsed;
  } catch (err) {
    console.warn("[callTitanAgent] LLM returned invalid JSON — falling back to mock. Raw:", raw.slice(0, 200));
    return mockTitanOutput(input.storycoasterSections);
  }
}

// ─── Fallback mocks (used when env vars are not set) ─────────────────────────

function mockResearchFindings(fileCount: number): ResearchFindings {
  const src = fileCount === 1 ? "source" : "sources";
  return {
    "The audience": "Senior procurement and technology leadership. Decision-making committee of five. Primary buyer is the Chief Transformation Officer.",
    "Decision-makers and stakeholders": `Final decision rests with the CTO and CFO. Procurement lead has significant influence. Based on ${fileCount} uploaded ${src}.`,
    "The audience's needs": "Speed of deployment and reduction of internal complexity are the dominant themes across all uploaded documents.",
    "The market": "Category experiencing significant consolidation. Two major competitors have merged in the last 18 months.",
    "The audience's competition": "Facing growing pressure from digital-native competitors entering their core market.",
    "Our competition": "Three shortlisted vendors identified. We are the only specialist in this category.",
    "Products or services": "Core platform plus two recently launched modules directly relevant to their stated priorities.",
    "The brief and requirements": "RFP specifies a 90-day deployment timeline. Integration with existing SAP infrastructure is mandatory.",
    "Evidence": "Five client case studies with directly comparable outcomes. Two reference clients available.",
    "Open questions": "Budget approval process not fully clear. Internal sponsor has not been confirmed.",
    "Areas requiring further research": "Competitive intelligence on the incumbent vendor is incomplete.",
  };
}

function mockStorycoasterNarrative(sectionId: string, notes: string[]): string {
  const noteSummary = notes.filter(Boolean).join(" ");
  const samples: Record<string, string> = {
    s1: noteSummary || "The pace of change in this sector has never been faster. Organisations that were leading two years ago are now playing catch-up. The decisions made in the next six months will determine who leads this category for the next decade.",
    s2: noteSummary || "Imagine a world where your teams spend less time managing complexity and more time creating value. Where integration is invisible, decisions are faster, and the relationship with your clients deepens because you can give them what they actually need.",
    s3: noteSummary || "Three obstacles stand in the way. Legacy infrastructure that slows everything down. A skills gap that no amount of training has bridged. And a buying process designed for a world that no longer exists.",
    s4: noteSummary || "The big idea is a phased capability transformation that starts with what is working, removes what is not, and builds the foundation for what comes next — without disrupting a single day of existing operations.",
    s5: noteSummary || "Success requires three things to be true. Executive sponsorship that lasts beyond the initial commitment. A cross-functional implementation team with the authority to make decisions. And a clear definition of what good looks like at every milestone.",
    s6: noteSummary || "We have solved this exact problem before, twice, in conditions more complex than these. Our methodology is not theoretical. It has been tested, refined and delivered. And the people in this room have done it personally.",
  };
  return samples[sectionId] ?? (noteSummary || "Narrative generated from your ideas.");
}

function mockTitanOutput(sections: { id: string; title: string; polished: string }[]): TitanAgentOutput {
  const get = (id: string) => sections.find((s) => s.id === id)?.polished ?? "";
  return {
    beginning: [
      `The world has changed — and so has the opportunity in front of you.`,
      `We are a specialist team with deep experience in exactly this challenge.`,
      `Today we will show you why this moment demands a different kind of thinking.`,
    ],
    middle: [
      {
        headline: get("s4") ? `The big idea that changes everything for you` : `A proven approach built around your specific needs`,
        subtopics: [
          { headline: `Your current situation creates a genuine window of opportunity`, evidence: get("s1") || "The timing has never been better." },
          { headline: `The vision is clear and the path to it is defined`, evidence: get("s2") || "We can see exactly where this leads." },
          { headline: `The obstacles are known and we know how to remove them`, evidence: get("s3") || "We have solved these before." },
        ],
      },
      {
        headline: get("s5") ? `The conditions for success are already in place` : `What needs to be true for this to work`,
        subtopics: [
          { headline: `Executive sponsorship creates the foundation for change`, evidence: get("s5") || "Leadership alignment is the first dependency." },
          { headline: `A phased approach reduces risk at every stage`, evidence: "Each phase delivers value before the next begins." },
          { headline: `Clear milestones make progress visible and measurable`, evidence: "Everyone knows what good looks like at each point." },
        ],
      },
      {
        headline: get("s6") ? `Why we are uniquely placed to make this happen` : `Our proven methodology and track record`,
        subtopics: [
          { headline: `We have delivered this before in more complex conditions`, evidence: get("s6") || "Our track record speaks for itself." },
          { headline: `Our team has direct experience with your exact challenge`, evidence: "The people in the room have done this personally." },
          { headline: `Our approach is built on evidence not theory`, evidence: "Every recommendation is backed by real-world results." },
        ],
      },
    ],
    end: [
      `Three things matter: the moment, the idea, and the people to deliver it.`,
      `We are asking for the opportunity to prove this in partnership with you.`,
      `The teams that act first will define this category — we would like that to be you.`,
    ],
  };
}

function mockBoldIdeas(): BoldIdea[] {
  return [
    { type: "Theme",               idea: "The Long Game — frame everything around patience, rigour and compound returns." },
    { type: "Cold open",           idea: "Start with a single question written on a blank slide. No introduction. No logo." },
    { type: "Metaphor",            idea: "Use the metaphor of architecture — the plan, the build and the test are all distinct phases." },
    { type: "Memorable moment",    idea: "Place a physical proof point on the table before you begin. Let the room discover it." },
    { type: "Creative transition", idea: "Pause for exactly ten seconds before delivering your Ask. Let the silence do the work." },
    { type: "Experience",          idea: "Give each decision-maker a single card with one key message as they leave." },
  ];
}

function mockBoldIdeaChat(message: string): string {
  const samples = [
    "Before you say a word, hand every person in the room a single blank card. Tell them to write down their biggest fear about this decision. Collect them. Read one aloud. That's your cold open.",
    "Don't open with a slide. Open with silence. Count to five. Then say the one thing they're all thinking but nobody has said yet.",
    "Ask the most senior person in the room a question they can't answer confidently. Not to embarrass them — to show you understand the problem better than anyone.",
    "Put your phone face-down on the table before you start. Ask everyone else to do the same. No explanation needed.",
    "End by asking them what would have to be true for them to say no. Then address each one directly. Leave nothing in the room.",
  ];
  const idx = message.length % samples.length;
  return samples[idx];
}
