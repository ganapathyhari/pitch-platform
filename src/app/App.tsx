import { useState, useEffect, useRef, useCallback } from "react";
import {
  callResearchAgent,
  callStorycoasterAgent,
  callBoldIdeasAgent,
  callBoldIdeaChat,
  callTitanAgent,
  type ResearchFindings,
  type BoldIdea,
} from "../services/agents";
import {
  Upload, X, Check, Play, Copy, Download, FileText, ArrowLeft,
  ChevronRight, ChevronDown, Plus, Trash2, BookOpen, RefreshCw, Users, MoreHorizontal,
  SkipForward, AlertTriangle, LayoutDashboard, LogOut, ArrowRight,
} from "lucide-react";
import heroImage from "../imports/rnprnk_cinematic_portrait_of_a_happy_speaker_captured_mid-pit_8888784c-1cf4-4c90-8176-3d2005957d39_1-1.png";
// Video served as a static file — not imported at build time so the
// build succeeds even when the file is not committed to git.
const PITCH_INTRO_VIDEO = "/assets/pitch-intro.m4v";

// ——— Types ——————————————————————————————————————————

type AppStage = "welcome" | "s1" | "s2" | "s3" | "s4" | "s5" | "s6";
type StageStatus = "not-started" | "in-progress" | "completed" | "skipped";
type AutosaveStatus = "idle" | "saving" | "saved" | "error";
type AppView = "landing" | "dashboard" | "overview" | "tool" | "methodology";
type ToolId = "principles" | "qualify" | "team" | "research" | "emotion" | "storytelling" | "storycoaster" | "titan" | "bold-ideas" | "script" | "decks" | "experiential" | "preparing" | "the-pitch" | "post-pitch";
type ToolStatus = "not-started" | "in-progress" | "complete" | "not-needed";
interface ToolDef { id: ToolId; act: "I" | "II" | "III"; actLabel: string; type: string; name: string; description: string; }
interface ProjectMeta { id: string; name: string; client: string; stage: AppStage; stageStatuses: Record<string, StageStatus>; lastEdited: string; }
type QAnswer = { value: "yes" | "partly" | "no" | "unknown" | null; reasoning: string };
type FileData = { name: string; size: number; ext: string };
type TeamMember = { id: string; name: string; role: string };
type NoteItem = { id: string; text: string };

interface StorySection {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  notes: NoteItem[];
  polished: string;
}

interface TitanTopic {
  id: string;
  headline: string;
  subtopics: { id: string; headline: string; evidence: string }[];
}

// ——— Constants ————————————————————————————————————

const STORAGE_KEY = "pitch-platform-v4";
const PROJECTS_KEY = "pitch-projects-v1";

const PITCHING_PRINCIPLES = [
  {
    n: "01",
    text: "A PowerPoint deck is not a pitch",
    body: "Slides are a support tool, not the pitch itself. A great pitch is a live, human performance. The story, the room, the relationships and the emotion you create matter far more than any slide. Build the pitch first. Then, if you need them, build the slides around it.",
  },
  {
    n: "02",
    text: "Think before doing",
    body: "The pressure to start producing work early is real, but starting without thinking leads to rework, wasted effort and a weaker pitch. Take the time to understand the audience, qualify the opportunity and clarify the story before anything gets made.",
  },
  {
    n: "03",
    text: "Create anomalies",
    body: "Decision-makers sit through dozens of pitches that follow the same format. Anything unexpected — an unusual structure, a bold opening, a surprising piece of evidence, a moment of genuine creativity — breaks the pattern and makes you memorable.",
  },
  {
    n: "04",
    text: "Start every new pitch as a new pitch",
    body: "It is tempting to reuse what worked before. But each audience, opportunity and context is different. Recycled work rarely fits and audiences can tell. Treat every pitch as a fresh challenge and build the story from scratch around this specific opportunity.",
  },
  {
    n: "05",
    text: "Find your true differentiation",
    body: "Most teams default to describing what they do, not what makes them genuinely different. Real differentiation is specific, evidenced and relevant to this audience. It answers the question: why you, and not anyone else?",
  },
  {
    n: "06",
    text: "Be emotional",
    body: "People make decisions emotionally and justify them rationally. A pitch that only presents logic and facts will struggle to move anyone. Think about how you want the audience to feel at every point in the room — and build those moments deliberately.",
  },
  {
    n: "07",
    text: "Be authentic",
    body: "Audiences are good at detecting performance. The most persuasive pitches feel honest, human and real. This does not mean being unprepared — it means preparing in a way that allows your genuine voice, conviction and personality to come through.",
  },
  {
    n: "08",
    text: "Embrace failure",
    body: "Pitching is uncertain. You will not win every opportunity. The teams that improve fastest treat every pitch — won or lost — as a source of learning. Debrief honestly, capture what you learn and use it to get sharper.",
  },
  {
    n: "09",
    text: "Protect the wellbeing of the team",
    body: "Pitches are demanding. The pressure, pace and high stakes can wear people down, especially if pitches are lost. Great pitch leaders manage the energy of the room as carefully as they manage the work. Look after the people, and the pitches will improve.",
  },
];

const QUALIFY_QUESTIONS = [
  { group: "About the Audience", q: "Did you know this opportunity was coming?" },
  { group: "About the Audience", q: "Do you have a good relationship with the audience?" },
  { group: "About the Audience", q: "Is there an opportunity to speak with the audience before the pitch?" },
  { group: "About the Audience", q: "Can they afford you?" },
  { group: "About the Audience", q: "Are you 100 per cent sure that you're dealing with the final decision-maker?" },
  { group: "About the Audience", q: "Do they have a genuine need for your product or service right now?" },
  { group: "About You", q: "Do you have a genuine point of differentiation against your competitors?" },
  { group: "About You", q: "Does the business case stack up?" },
  { group: "About You", q: "Can you serve their need?" },
  { group: "About You", q: "Have you done this before?" },
  { group: "About You", q: "Do you accept the iron triangle?" },
  { group: "About You", q: "Do your values align?" },
];

const TEAM_ROLES = [
  "Pitch leader",
  "Client or audience expert",
  "Story or creative lead",
  "Proposition or solution expert",
  "Commercial expert",
  "Facilitator",
  "Additional specialist",
];

const RESEARCH_CATEGORIES = [
  "The audience",
  "Decision-makers and stakeholders",
  "The audience's needs",
  "The market",
  "The audience's competition",
  "Our competition",
  "Products or services",
  "The brief and requirements",
  "Evidence",
  "Open questions",
  "Areas requiring further research",
];

const INITIAL_STORYCOASTER: StorySection[] = [
  { id: "s1", number: "01", title: "Why Now", subtitle: "The current moment", description: "Set the scene. Why does this matter right now? What is happening in the world that makes this the right moment to act?", notes: [], polished: "" },
  { id: "s2", number: "02", title: "A Vision of the Future", subtitle: "Where we could be", description: "What could the future look like if we get this right? Paint an emotional picture of success.", notes: [], polished: "" },
  { id: "s3", number: "03", title: "Obstacles", subtitle: "What stands in the way", description: "What is standing between today and that future? The obstacles create tension and make the solution necessary.", notes: [], polished: "" },
  { id: "s4", number: "04", title: "The Big Idea", subtitle: "The turning point", description: "What is the central idea that changes the direction? This is the pivot point of your story.", notes: [], polished: "" },
  { id: "s5", number: "05", title: "Dependencies", subtitle: "What needs to be in place", description: "What needs to be true or in place for the big idea to work? These are the conditions for success.", notes: [], polished: "" },
  { id: "s6", number: "06", title: "Secret Sauce", subtitle: "Why you specifically", description: "Why are you specifically the right people to make this happen? What is genuinely different about you?", notes: [], polished: "" },
];

const newTitanTopic = (): TitanTopic => ({
  id: Math.random().toString(36).slice(2),
  headline: "",
  subtopics: [
    { id: Math.random().toString(36).slice(2), headline: "", evidence: "" },
    { id: Math.random().toString(36).slice(2), headline: "", evidence: "" },
    { id: Math.random().toString(36).slice(2), headline: "", evidence: "" },
  ],
});

const STAGE_DEFS = [
  { id: "s1", n: "1", label: "To Pitch or Not to Pitch", act: "I" },
  { id: "s2", n: "2", label: "Research Everything", act: "I" },
  { id: "s3", n: "3", label: "The Storycoaster", act: "I" },
  { id: "s4", n: "4", label: "TITAN", act: "I" },
  { id: "s5", n: "5", label: "Refine", act: "II" },
  { id: "s6", n: "6", label: "Finalise", act: "III" },
] as const;

const TOOLS: ToolDef[] = [
  { id: "principles",   act: "I",   actLabel: "Formulate",  type: "Learn",          name: "Pitching Principles",                   description: "Explore the eleven principles that shape the mindset behind every powerful pitch." },
  { id: "qualify",      act: "I",   actLabel: "Formulate",  type: "Assess",         name: "To Pitch or Not to Pitch",              description: "Pressure-test the opportunity using twelve questions about the audience and your position." },
  { id: "team",         act: "I",   actLabel: "Formulate",  type: "Plan",           name: "The Right Leader and the Right Team",   description: "Build the right pitch team and clarify the roles needed for this opportunity." },
  { id: "research",     act: "I",   actLabel: "Formulate",  type: "Research",       name: "Research Everything",                   description: "Upload your sources and build a stronger understanding of the audience, opportunity and context." },
  { id: "emotion",      act: "I",   actLabel: "Formulate",  type: "Learn and create", name: "Emotion First, Information Second",   description: "Identify how the audience should feel and where emotion can strengthen your pitch." },
  { id: "storytelling", act: "I",   actLabel: "Formulate",  type: "Create",         name: "Storytelling",                          description: "Develop stories that make ideas clearer, more human and easier to remember." },
  { id: "storycoaster", act: "I",   actLabel: "Formulate",  type: "Create",         name: "The Storycoaster",                      description: "Create the emotional story foundation using Why Now, Vision, Obstacles, Big Idea, Dependencies and Secret Sauce." },
  { id: "titan",        act: "I",   actLabel: "Formulate",  type: "Structure",      name: "TITAN: Beyond Storytelling",            description: "Structure the complete pitch around a clear beginning, middle and end." },
  { id: "bold-ideas",   act: "I",   actLabel: "Formulate", type: "Create",         name: "Bold Idea Generator",                   description: "Generate bold, experiential ideas to make your pitch memorable. Themes, cold opens, metaphors and more." },
  { id: "script",       act: "II",  actLabel: "Refine",    type: "Create",         name: "Scripting Your Pitch",                  description: "Turn the pitch structure into a clear, natural and persuasive spoken narrative." },
  { id: "decks",        act: "II",  actLabel: "Refine",    type: "Build",          name: "Pitch Decks",                           description: "Translate the approved story and structure into a focused presentation outline." },
  { id: "experiential", act: "II",  actLabel: "Refine",    type: "Create",         name: "Experiential Pitching",                 description: "Design meaningful moments, demonstrations and experiences that bring the pitch to life." },
  { id: "preparing",    act: "III", actLabel: "Finalise", type: "Prepare",        name: "Preparing to Pitch",                    description: "Assign presenters, rehearse, test timings and prepare for difficult questions." },
  { id: "the-pitch",    act: "III", actLabel: "Finalise", type: "Deliver",        name: "The Pitch",                             description: "Access the final structure, presenter order, timings and essential pitch-day information." },
  { id: "post-pitch",   act: "III", actLabel: "Finalise", type: "Review",         name: "Post-Pitch",                            description: "Capture feedback, questions, follow-up actions, outcomes and lessons for the future." },
];

const ACT_COLORS: Record<string, string> = {
  "I":   "#060606",
  "II":  "#fdc010",
  "III": "#4cc157",
};

// ——— Utilities ——————————————————————————————————————

function getFileExt(name: string): string {
  return name.split(".").pop()?.toUpperCase() ?? "FILE";
}
function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}
function uid() { return Math.random().toString(36).slice(2); }

// ——— Shared UI ——————————————————————————————————————

function PlatformHeader({
  onPrinciples,
  onHome,
  projectName,
  autosaveStatus,
  onProjectMenu,
  onSaveExit,
  showProjectControls,
}: {
  onPrinciples: () => void;
  onHome?: () => void;
  projectName?: string;
  autosaveStatus?: AutosaveStatus;
  onProjectMenu?: () => void;
  onSaveExit?: () => void;
  showProjectControls?: boolean;
}) {
  const autosaveLabel: Record<AutosaveStatus, string> = {
    idle: "",
    saving: "Saving…",
    saved: "Saved just now",
    error: "Unable to save — Retry",
  };

  return (
    <header className="w-full border-b border-[rgba(6,6,6,0.08)] bg-white sticky top-0 z-20">
      <div className="max-w-[1400px] mx-auto px-10 h-[72px] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onHome}
            className="flex items-center gap-3 hover:opacity-70 transition-opacity"
            aria-label="Go to home"
          >
            <div className="flex gap-[2px]">
              {(["#060606", "#fdc010", "#4cc157", "#f53131", "#00aeee"] as const).map((c) => (
                <div key={c} className="w-2 h-6" style={{ background: c }} />
              ))}
            </div>
            <span className="text-[20px] text-[#060606] tracking-[-0.4px]" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
              PITCH
            </span>
          </button>
          <span className="pl-2 ml-1 border-l border-[rgba(6,6,6,0.12)] font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)]">
            Pursuit Platform
          </span>
          {showProjectControls && projectName && (
            <div className="ml-2 pl-3 border-l border-[rgba(6,6,6,0.12)]">
              <button
                onClick={onProjectMenu}
                className="flex items-center gap-1.5 text-[14px] font-semibold text-[#060606] hover:text-[rgba(6,6,6,0.65)] transition-colors"
              >
                {projectName}
                <ChevronDown size={13} className="text-[rgba(6,6,6,0.4)]" />
              </button>
            </div>
          )}
        </div>
        <nav className="flex items-center gap-6">
          {showProjectControls && autosaveStatus && autosaveStatus !== "idle" && (
            <span className={`text-[11px] font-medium ${autosaveStatus === "error" ? "text-[#f53131]" : "text-[rgba(6,6,6,0.35)]"}`}>
              {autosaveLabel[autosaveStatus]}
            </span>
          )}
          <button onClick={onPrinciples} className="flex items-center gap-1.5 font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors">
            <BookOpen size={11} /> Pitching Principles
          </button>
          {showProjectControls && onSaveExit && (
            <button
              onClick={onSaveExit}
              className="flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(6,6,6,0.15)] text-[12px] font-semibold text-[#060606] hover:border-[rgba(6,6,6,0.3)] transition-colors"
            >
              <LogOut size={12} /> Save &amp; exit
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}

const ACT_DEFS = [
  { label: "Formulate",  shortLabel: "Formulate",  stages: ["s1", "s2", "s3", "s4"] as const },
  { label: "Refine",    shortLabel: "Refine", stages: ["s5"] as const },
  { label: "Finalise", shortLabel: "Finalise", stages: ["s6"] as const },
];

function getActForStage(stageId: string) {
  return ACT_DEFS.find((a) => (a.stages as readonly string[]).includes(stageId)) ?? ACT_DEFS[0];
}

// ——— Tool Header (replaces stage nav inside tool view) ————

function ToolHeader({
  tool,
  projectName,
  autosaveStatus,
  onBack,
}: {
  tool: ToolDef;
  projectName: string;
  autosaveStatus: AutosaveStatus;
  onBack: () => void;
}) {
  const autosaveLabel: Record<AutosaveStatus, string> = { idle: "", saving: "Saving…", saved: "Saved", error: "Unable to save" };
  return (
    <div className="w-full bg-white border-b border-[rgba(6,6,6,0.08)] sticky top-[72px] z-10">
      <div className="max-w-[1400px] mx-auto px-10 h-[56px] flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-[12px] font-medium text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors shrink-0"
          >
            <ArrowLeft size={12} /> Overview
          </button>
          <div className="w-px h-4 bg-[rgba(6,6,6,0.1)] shrink-0" />
          <div
            className="w-1 h-4 rounded-full shrink-0"
            style={{ background: ACT_COLORS[tool.act] }}
          />
          <span className="text-[10px] font-bold tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] shrink-0 hidden sm:block">{tool.actLabel}</span>
          <div className="w-px h-4 bg-[rgba(6,6,6,0.1)] shrink-0 hidden sm:block" />
          <span className="text-[13px] font-semibold text-[#060606] truncate">{tool.name}</span>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          {autosaveStatus !== "idle" && (
            <span className={`text-[11px] font-medium hidden sm:block ${autosaveStatus === "error" ? "text-[#f53131]" : "text-[rgba(6,6,6,0.35)]"}`}>
              {autosaveLabel[autosaveStatus]}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function ActProgressBar({
  current,
  stageStatuses,
  onActClick,
}: {
  current: AppStage;
  stageStatuses: Record<string, StageStatus>;
  onActClick: (s: AppStage) => void;
}) {
  const completedCount = STAGE_DEFS.filter((s) => stageStatuses[s.id] === "completed").length;
  const currentAct = getActForStage(current);

  const getSegmentStatus = (stageId: string): StageStatus => {
    if (stageId === current && stageStatuses[stageId] !== "completed") return "in-progress";
    return stageStatuses[stageId] ?? "not-started";
  };

  return (
    <div className="w-full bg-white border-b border-[rgba(6,6,6,0.06)] sticky top-[72px] z-10">
      <div className="max-w-[1400px] mx-auto px-10 h-[48px] flex items-center justify-between">
        {/* Act segmented labels */}
        <div className="flex items-center gap-0.5">
          {ACT_DEFS.map((act, i) => {
            const isActive = act.label === currentAct.label;
            return (
              <button
                key={act.label}
                onClick={() => onActClick(act.stages[0] as AppStage)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded text-[10px] font-bold tracking-[2px] uppercase transition-colors ${
                  isActive
                    ? "text-[#060606] bg-[rgba(6,6,6,0.04)]"
                    : "text-[rgba(6,6,6,0.3)] hover:text-[rgba(6,6,6,0.6)]"
                }`}
              >
                {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#fdc010] shrink-0" />}
                {act.shortLabel}: {act.label.split(": ")[1]}
                {i < ACT_DEFS.length - 1 && <span className="ml-2 text-[rgba(6,6,6,0.15)] font-normal">·</span>}
              </button>
            );
          })}
        </div>
        {/* Progress indicator */}
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-[rgba(6,6,6,0.4)] font-medium hidden sm:block">
            {completedCount} of 6 completed
          </span>
          <div className="flex gap-[3px]">
            {STAGE_DEFS.map((s) => {
              const status = getSegmentStatus(s.id);
              const bgClass =
                status === "completed" ? "bg-[#4cc157]" :
                status === "in-progress" ? "bg-[#fdc010]" :
                status === "skipped" ? "bg-transparent border border-dashed border-[rgba(6,6,6,0.3)]" :
                "bg-[rgba(6,6,6,0.1)]";
              return (
                <div
                  key={s.id}
                  title={`${s.label} — ${status.replace("-", " ")}`}
                  className={`w-6 h-2 rounded-[2px] transition-all ${bgClass}`}
                  style={status === "skipped" ? {
                    backgroundImage: "repeating-linear-gradient(45deg, rgba(6,6,6,0.12) 0px, rgba(6,6,6,0.12) 2px, transparent 2px, transparent 5px)",
                  } : {}}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function StageNavBar({
  current,
  stageStatuses,
  onSelect,
}: {
  current: AppStage;
  stageStatuses: Record<string, StageStatus>;
  onSelect: (s: AppStage) => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentStageIdx = STAGE_DEFS.findIndex((s) => s.id === current);
  const currentAct = getActForStage(current);

  const getState = (stageId: string): StageStatus => {
    if (stageId === current && stageStatuses[stageId] !== "completed") return "in-progress";
    return stageStatuses[stageId] ?? "not-started";
  };

  const CircleIcon = ({ state, n }: { state: StageStatus; n: string }) => (
    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors ${
      state === "completed" ? "bg-[#4cc157] text-white" :
      state === "in-progress" ? "bg-[#fdc010] text-[#060606]" :
      state === "skipped" ? "bg-transparent border-2 border-dashed border-[rgba(6,6,6,0.28)] text-[rgba(6,6,6,0.3)]" :
      "bg-[rgba(6,6,6,0.07)] text-[rgba(6,6,6,0.3)]"
    }`}>
      {state === "completed" ? <Check size={9} strokeWidth={3} /> : n}
    </span>
  );

  return (
    <div className="w-full border-b border-[rgba(6,6,6,0.08)] bg-white sticky top-[120px] z-10">

      {/* Desktop */}
      <div className="hidden md:block max-w-[1400px] mx-auto px-10 overflow-x-auto">
        <div className="flex min-w-[760px]">
          {STAGE_DEFS.map((s) => {
            const state = getState(s.id);
            const isActive = current === s.id;
            return (
              <button
                key={s.id}
                onClick={() => onSelect(s.id as AppStage)}
                className={`flex items-center gap-2.5 py-[17px] px-4 text-[12.5px] font-semibold whitespace-nowrap transition-colors border-b-2 flex-1 ${
                  isActive
                    ? "border-[#060606] text-[#060606]"
                    : state === "completed"
                    ? "border-transparent text-[rgba(6,6,6,0.5)] hover:text-[#060606] cursor-pointer"
                    : state === "skipped"
                    ? "border-transparent text-[rgba(6,6,6,0.35)] hover:text-[rgba(6,6,6,0.65)] cursor-pointer"
                    : "border-transparent text-[rgba(6,6,6,0.35)] hover:text-[rgba(6,6,6,0.65)] cursor-pointer"
                }`}
              >
                <CircleIcon state={state} n={s.n} />
                {s.label}
                {state === "skipped" && (
                  <span className="ml-1 text-[10px] font-normal text-[rgba(6,6,6,0.28)]">Skipped</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile: current stage + drawer button */}
      <div className="md:hidden px-5 py-3 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-bold tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-1">
            {currentAct.label}
          </p>
          <div className="flex items-center gap-2">
            <CircleIcon state={getState(current)} n={STAGE_DEFS[Math.max(0, currentStageIdx)]?.n ?? "1"} />
            <span className="text-[13px] font-semibold text-[#060606]">
              {STAGE_DEFS[Math.max(0, currentStageIdx)]?.label}
            </span>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="flex items-center gap-1 text-[11px] font-bold tracking-[1.5px] uppercase text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors"
        >
          All stages <ChevronRight size={11} />
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setMobileOpen(false)}>
          <div className="absolute inset-0 bg-[rgba(6,6,6,0.3)]" />
          <div
            className="absolute inset-x-0 top-0 bg-white shadow-lg border-b border-[rgba(6,6,6,0.1)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-[rgba(6,6,6,0.07)]">
              <p className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)]">Workflow</p>
              <button onClick={() => setMobileOpen(false)} className="text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors">
                <X size={16} />
              </button>
            </div>
            {ACT_DEFS.map((group) => (
              <div key={group.label} className="px-5 py-3 border-b border-[rgba(6,6,6,0.06)]">
                <p className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.28)] mb-2">{group.label}</p>
                {group.stages.map((sid) => {
                  const s = STAGE_DEFS.find((x) => x.id === sid)!;
                  const state = getState(sid);
                  const isActive = current === sid;
                  return (
                    <button
                      key={sid}
                      onClick={() => { onSelect(sid as AppStage); setMobileOpen(false); }}
                      className={`w-full flex items-center gap-3 py-2.5 text-left transition-colors ${
                        isActive ? "text-[#060606]" : state === "completed" ? "text-[rgba(6,6,6,0.55)]" : "text-[rgba(6,6,6,0.4)]"
                      }`}
                    >
                      <CircleIcon state={state} n={s.n} />
                      <span className="text-[14px] font-medium">{s.label}</span>
                      {state === "skipped" && <span className="text-[10px] text-[rgba(6,6,6,0.3)]">Skipped</span>}
                    </button>
                  );
                })}
              </div>
            ))}
            <div className="h-3" />
          </div>
        </div>
      )}

    </div>
  );
}

function DependencyWarning({ message, goToLabel, onGoTo, onDismiss }: {
  message: string; goToLabel: string; onGoTo: () => void; onDismiss: () => void;
}) {
  return (
    <div className="bg-[rgba(253,192,16,0.08)] border border-[rgba(253,192,16,0.35)] rounded-xl p-4 mb-8 flex items-start gap-3">
      <AlertTriangle size={15} className="text-[#c8960a] mt-0.5 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-[13px] text-[#060606] leading-snug">{message}</p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <button onClick={onGoTo} className="text-[12px] font-semibold text-[#060606] underline whitespace-nowrap">
          {goToLabel}
        </button>
        <button onClick={onDismiss} className="text-[12px] text-[rgba(6,6,6,0.4)] hover:text-[#060606] whitespace-nowrap">
          Continue anyway
        </button>
      </div>
    </div>
  );
}

function Tool_Principles({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <div className="max-w-[1400px] mx-auto px-10 py-12">
      <div className="max-w-[760px]">
        <StepLabel text="Formulate · Learn" />
        <h1 className="text-[42px] text-[#060606] tracking-[-1px] uppercase leading-[1.06] mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          Pitching Principles
        </h1>
        <p className="text-[16px] text-[rgba(6,6,6,0.55)] leading-relaxed mb-10 max-w-[560px]">
          Nine principles that shape the mindset behind every powerful pitch. They are not rules — they are a way of thinking that, once understood, should inform every decision you make.
        </p>
        <div className="space-y-3 mb-12">
          {PITCHING_PRINCIPLES.map((p) => {
            const isOpen = expanded === p.n;
            return (
              <div
                key={p.n}
                className="rounded-xl border border-[rgba(6,6,6,0.08)] overflow-hidden transition-all"
              >
                <button
                  onClick={() => setExpanded(isOpen ? null : p.n)}
                  className="w-full flex items-center gap-4 p-5 text-left hover:bg-[rgba(6,6,6,0.02)] transition-colors"
                >
                  <span className="font-bold text-[10px] tracking-[1.5px] text-[rgba(6,6,6,0.25)] shrink-0 w-6">{p.n}</span>
                  <p className="text-[15px] text-[#060606] leading-snug font-semibold flex-1">{p.text}</p>
                  <ChevronDown
                    size={15}
                    className="shrink-0 text-[rgba(6,6,6,0.3)] transition-transform duration-200"
                    style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pl-[52px]">
                    <p className="text-[14px] text-[rgba(6,6,6,0.6)] leading-relaxed">{p.body}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 pt-6 border-t border-[rgba(6,6,6,0.08)]">
          <button
            onClick={onComplete}
            className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#4cc157] text-white text-[14px] font-semibold hover:bg-[#3aad45] transition-colors"
          >
            <Check size={14} strokeWidth={2.5} /> Mark as read
          </button>
          <button
            onClick={onBack}
            className="text-[13px] font-medium text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors"
          >
            Back to overview
          </button>
        </div>
      </div>
    </div>
  );
}

function Tool_RightLeader({ onBack, onComplete }: { onBack: () => void; onComplete: () => void }) {
  const [members, setMembers] = useState<TeamMember[]>([{ id: uid(), name: "", role: TEAM_ROLES[0] }]);
  const [notes, setNotes] = useState("");
  const addMember = () => setMembers((prev) => [...prev, { id: uid(), name: "", role: TEAM_ROLES[0] }]);
  const removeMember = (id: string) => setMembers((prev) => prev.filter((m) => m.id !== id));
  return (
    <div className="max-w-[1400px] mx-auto px-10 py-12">
      <div className="max-w-[760px]">
        <StepLabel text="Formulate · Plan" />
        <h1 className="text-[42px] text-[#060606] tracking-[-1px] uppercase leading-[1.06] mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          The Right Leader and the Right Team
        </h1>
        <p className="text-[16px] text-[rgba(6,6,6,0.55)] leading-relaxed mb-10">
          Identify who should lead this pitch and which roles need to be filled. Getting the right people involved early is one of the most important decisions you can make.
        </p>
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[14px] font-bold text-[#060606] uppercase tracking-[0.5px]">Pitch team</h2>
            <button onClick={addMember} className="flex items-center gap-1.5 text-[12px] font-semibold text-[#060606] hover:text-[rgba(6,6,6,0.6)]">
              <Plus size={12} /> Add member
            </button>
          </div>
          <div className="space-y-3">
            {members.map((m) => (
              <div key={m.id} className="flex items-center gap-3 p-4 bg-white rounded-xl border border-[rgba(6,6,6,0.1)]">
                <div className="w-8 h-8 rounded-full bg-[rgba(6,6,6,0.06)] flex items-center justify-center shrink-0">
                  <Users size={13} className="text-[rgba(6,6,6,0.4)]" />
                </div>
                <input
                  type="text"
                  value={m.name}
                  onChange={(e) => setMembers((prev) => prev.map((x) => x.id === m.id ? { ...x, name: e.target.value } : x))}
                  placeholder="Name"
                  className="flex-1 text-[14px] text-[#060606] placeholder-[rgba(6,6,6,0.3)] outline-none bg-white border-b border-[rgba(6,6,6,0.1)] focus:border-[#060606] transition-colors py-0.5"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                />
                <select
                  value={m.role}
                  onChange={(e) => setMembers((prev) => prev.map((x) => x.id === m.id ? { ...x, role: e.target.value } : x))}
                  className="text-[13px] text-[rgba(6,6,6,0.7)] bg-white outline-none border border-[rgba(6,6,6,0.12)] rounded-lg px-3 py-1.5 cursor-pointer hover:border-[rgba(6,6,6,0.3)] transition-colors"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                >
                  {TEAM_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                <button onClick={() => removeMember(m.id)} className="text-[rgba(6,6,6,0.25)] hover:text-[#060606] transition-colors"><X size={13} /></button>
              </div>
            ))}
          </div>
        </div>
        <div className="mb-10">
          <label className="block text-[12px] font-bold uppercase tracking-[1.5px] text-[rgba(6,6,6,0.4)] mb-3">Team notes and considerations</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            placeholder="Note any constraints, gaps in expertise, or decisions to make about the team structure…"
            className="w-full text-[14px] text-[#060606] placeholder-[rgba(6,6,6,0.25)] border border-[rgba(6,6,6,0.1)] rounded-xl p-4 outline-none focus:border-[rgba(6,6,6,0.25)] resize-none bg-white"
            style={{ fontFamily: "'Inter', sans-serif" }}
          />
        </div>
        <div className="flex items-center gap-4 pt-6 border-t border-[rgba(6,6,6,0.08)]">
          <button
            onClick={onComplete}
            className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#4cc157] text-white text-[14px] font-semibold hover:bg-[#3aad45] transition-colors"
          >
            <Check size={14} strokeWidth={2.5} /> Mark as complete
          </button>
          <button onClick={onBack} className="text-[13px] font-medium text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors">
            Back to overview
          </button>
        </div>
      </div>
    </div>
  );
}

function Tool_EmotionFirst({ onBack }: { onBack: () => void }) {
  const [notes, setNotes] = useState("");
  const prompts = [
    "How do you want the audience to feel at the start of the pitch?",
    "What emotion should the pitch build towards at its peak?",
    "What feeling should linger after you leave the room?",
    "Where in the pitch can a personal story or unexpected moment create real connection?",
    "What information could be held back to create a more emotional reveal?",
  ];
  return (
    <div className="max-w-[1400px] mx-auto px-10 py-12">
      <div className="max-w-[760px]">
        <StepLabel text="Formulate · Learn and create" />
        <h1 className="text-[42px] text-[#060606] tracking-[-1px] uppercase leading-[1.06] mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          Emotion First, Information Second
        </h1>
        <p className="text-[16px] text-[rgba(6,6,6,0.55)] leading-relaxed mb-10">
          Great pitches lead with feeling, not facts. Before you decide what to say, decide how you want the audience to feel. Emotion is not a decoration — it is the strategy.
        </p>
        <div className="space-y-4 mb-8">
          {prompts.map((p, i) => (
            <div key={i} className="p-5 bg-[rgba(6,6,6,0.025)] rounded-xl border border-[rgba(6,6,6,0.05)]">
              <p className="text-[13px] font-semibold text-[rgba(6,6,6,0.5)] mb-2">Prompt {i + 1}</p>
              <p className="text-[15px] text-[#060606] font-medium">{p}</p>
            </div>
          ))}
        </div>
        <div>
          <label className="block text-[12px] font-bold uppercase tracking-[1.5px] text-[rgba(6,6,6,0.4)] mb-3">Your emotional strategy</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={6}
            placeholder="Work through the prompts above and capture your thinking here…"
            className="w-full text-[14px] text-[#060606] placeholder-[rgba(6,6,6,0.25)] border border-[rgba(6,6,6,0.1)] rounded-xl p-4 outline-none focus:border-[rgba(6,6,6,0.25)] resize-none"
            style={{ fontFamily: "'Inter', sans-serif" }}
          />
        </div>
      </div>
    </div>
  );
}

function Tool_Storytelling({ onBack }: { onBack: () => void }) {
  const [stories, setStories] = useState([{ id: uid(), title: "", body: "" }]);
  const addStory = () => setStories((prev) => [...prev, { id: uid(), title: "", body: "" }]);
  return (
    <div className="max-w-[1400px] mx-auto px-10 py-12">
      <div className="max-w-[760px]">
        <StepLabel text="Formulate · Create" />
        <h1 className="text-[42px] text-[#060606] tracking-[-1px] uppercase leading-[1.06] mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
          Storytelling
        </h1>
        <p className="text-[16px] text-[rgba(6,6,6,0.55)] leading-relaxed mb-4">
          Stories make ideas clearer, more human and easier to remember. A well-chosen story can do more in thirty seconds than a slide full of data.
        </p>
        <div className="p-5 bg-[rgba(253,192,16,0.08)] border border-[rgba(253,192,16,0.25)] rounded-xl mb-10">
          <p className="text-[13px] text-[rgba(6,6,6,0.7)] leading-relaxed">
            <span className="font-semibold text-[#060606]">How to use this tool: </span>
            Capture any stories, anecdotes or human moments that could strengthen your pitch. Don't filter — write down anything that feels relevant to your audience, your solution or the moment you're pitching into.
          </p>
        </div>
        <div className="space-y-4 mb-6">
          {stories.map((s, i) => (
            <div key={s.id} className="p-5 border border-[rgba(6,6,6,0.09)] rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-[rgba(6,6,6,0.3)]">Story {i + 1}</span>
                {stories.length > 1 && (
                  <button onClick={() => setStories((prev) => prev.filter((x) => x.id !== s.id))} className="text-[rgba(6,6,6,0.25)] hover:text-[#060606]">
                    <X size={13} />
                  </button>
                )}
              </div>
              <input
                type="text"
                value={s.title}
                onChange={(e) => setStories((prev) => prev.map((x) => x.id === s.id ? { ...x, title: e.target.value } : x))}
                placeholder="Give this story a working title…"
                className="w-full text-[14px] font-semibold text-[#060606] placeholder-[rgba(6,6,6,0.25)] outline-none bg-transparent mb-3"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
              <textarea
                value={s.body}
                onChange={(e) => setStories((prev) => prev.map((x) => x.id === s.id ? { ...x, body: e.target.value } : x))}
                rows={4}
                placeholder="Tell the story in your own words…"
                className="w-full text-[14px] text-[rgba(6,6,6,0.7)] placeholder-[rgba(6,6,6,0.2)] outline-none bg-transparent resize-none"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>
          ))}
        </div>
        <button onClick={addStory} className="flex items-center gap-1.5 text-[13px] font-semibold text-[rgba(6,6,6,0.5)] hover:text-[#060606] transition-colors">
          <Plus size={13} /> Add another story
        </button>
      </div>
    </div>
  );
}

// ——— PDF text extraction ——————————————————————————————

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

// Parse Storycoaster sections from extracted PDF text
function parseStorycoasterFromText(raw: string): Partial<Record<string, string>> {
  const result: Record<string, string> = {};
  const lower = raw.toLowerCase();

  const sections: Array<{ key: string; patterns: string[] }> = [
    { key: "s1", patterns: ["why now", "why now?"] },
    { key: "s2", patterns: ["a vision of the future", "vision of the future", "the vision", "vision"] },
    { key: "s3", patterns: ["obstacles", "the obstacles", "obstacle"] },
    { key: "s4", patterns: ["the big idea", "big idea"] },
    { key: "s5", patterns: ["dependencies", "the dependencies", "dependency"] },
    { key: "s6", patterns: ["secret sauce", "the secret sauce"] },
  ];

  const findFirst = (patterns: string[], after = 0): { idx: number; len: number } => {
    let best = { idx: -1, len: 0 };
    for (const p of patterns) {
      const idx = lower.indexOf(p, after);
      if (idx !== -1 && (best.idx === -1 || idx < best.idx)) {
        best = { idx, len: p.length };
      }
    }
    return best;
  };

  for (let i = 0; i < sections.length; i++) {
    const { key, patterns } = sections[i];
    const match = findFirst(patterns);
    if (match.idx === -1) continue;

    const contentStart = match.idx + match.len;

    // End = where next section heading appears
    let endIdx = raw.length;
    if (i < sections.length - 1) {
      const nextMatch = findFirst(sections[i + 1].patterns, contentStart);
      if (nextMatch.idx !== -1) endIdx = nextMatch.idx;
    }

    const chunk = raw
      .slice(contentStart, Math.min(endIdx, contentStart + 1200))
      .split(/\s{2,}|\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 10 && !/^\d+$/.test(l) && !/^(page|©|copyright)/i.test(l))
      .join(" ")
      .replace(/\s{2,}/g, " ")
      .trim();

    if (chunk.length > 20) result[key] = chunk.slice(0, 600);
  }
  return result;
}

// Parse TITAN sections from raw PDF text
function parseTitanFromText(raw: string): { beginning: string[]; middle: string[]; end: string[] } {
  const lower = raw.toLowerCase();
  const extract = (pattern: string, endPattern?: string): string => {
    const idx = lower.indexOf(pattern);
    if (idx === -1) return "";
    const endIdx = endPattern ? (lower.indexOf(endPattern, idx + pattern.length) ?? raw.length) : idx + 300;
    return raw.slice(idx + pattern.length, endIdx)
      .split("\n").map((l) => l.trim()).filter((l) => l.length > 6).slice(0, 2).join(" ").trim().slice(0, 120);
  };
  return {
    beginning: [
      extract("cold open", "introduction"),
      extract("introduction", "intent"),
      extract("intent", "middle"),
    ],
    middle: [
      extract("topic 1", "topic 2") || extract("main topic 1", "main topic 2"),
      extract("topic 2", "topic 3") || extract("main topic 2", "main topic 3"),
      extract("topic 3", "end") || extract("main topic 3", "end"),
    ],
    end: [
      extract("recap", "ask"),
      extract("ask", "closing"),
      extract("closing story") || extract("closing"),
    ],
  };
}

// Shared upload zone component
function PdfUploadZone({
  label,
  onExtracted,
  fileName,
  processing,
  onProcess,
}: {
  label: string;
  onExtracted: (text: string, fileName: string) => void;
  fileName?: string;
  processing: boolean;
  onProcess: (file: File) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (file: File) => {
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) return;
    onProcess(file);
    extractPdfText(file).then((text) => onExtracted(text, file.name));
  };

  return (
    <div
      className={`border-2 border-dashed rounded-xl p-6 transition-colors cursor-pointer ${
        dragOver ? "border-[#060606] bg-[rgba(6,6,6,0.03)]" : "border-[rgba(6,6,6,0.15)] hover:border-[rgba(6,6,6,0.3)]"
      }`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
      onClick={() => inputRef.current?.click()}
    >
      <input ref={inputRef} type="file" accept=".pdf,application/pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-[rgba(6,6,6,0.05)] flex items-center justify-center shrink-0">
          {processing ? (
            <RefreshCw size={16} className="text-[rgba(6,6,6,0.4)] animate-spin" />
          ) : fileName ? (
            <Check size={16} className="text-[#4cc157]" />
          ) : (
            <Upload size={16} className="text-[rgba(6,6,6,0.4)]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          {fileName ? (
            <>
              <p className="text-[13px] font-semibold text-[#060606] truncate">{fileName}</p>
              <p className="text-[11px] text-[rgba(6,6,6,0.4)]">{processing ? "Extracting content…" : "Extracted — fields auto-filled below. Click to replace."}</p>
            </>
          ) : (
            <>
              <p className="text-[13px] font-semibold text-[#060606]">{label}</p>
              <p className="text-[11px] text-[rgba(6,6,6,0.4)]">Drop a PDF or click to browse. Content will be extracted and pre-filled.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function PrinciplesPanel({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex" onClick={onClose}>
      <div className="flex-1 bg-[rgba(6,6,6,0.4)]" />
      <div
        className="w-[440px] bg-white h-full overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8 border-b border-[rgba(6,6,6,0.08)] flex items-start justify-between">
          <div>
            <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)] mb-2">From the book</p>
            <h2 className="text-[24px] text-[#060606] tracking-[-0.5px] uppercase leading-tight" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
              Pitching Principles
            </h2>
          </div>
          <button onClick={onClose} className="text-[rgba(6,6,6,0.3)] hover:text-[#060606] transition-colors mt-1"><X size={18} /></button>
        </div>
        <div className="p-8">
          <p className="text-[14px] text-[rgba(6,6,6,0.55)] leading-relaxed mb-8">
            These principles provide the mindset behind every stage of a great pitch. They inform the platform's AI assistants and should guide every decision you make.
          </p>
          <div className="space-y-4">
            {PITCHING_PRINCIPLES.map((p) => (
              <div key={p.n} className="flex items-start gap-4">
                <span className="font-bold text-[10px] tracking-[1.5px] text-[rgba(6,6,6,0.25)] mt-0.5 shrink-0">{p.n}</span>
                <p className="text-[15px] text-[#060606] leading-snug font-medium">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PrimaryBtn({ children, onClick, disabled }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className={`inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold text-[15px] leading-6 transition-all ${
        disabled ? "bg-[rgba(6,6,6,0.07)] text-[rgba(6,6,6,0.25)] cursor-not-allowed" : "bg-[#060606] text-white hover:bg-[#2a2a2a] cursor-pointer"
      }`}>
      {children}
    </button>
  );
}

function ActionBtn({ children, onClick, active }: { children: React.ReactNode; onClick?: () => void; active?: boolean }) {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-full border text-[13px] font-medium transition-colors ${
        active ? "border-[#060606] bg-[#060606] text-white" : "border-[rgba(6,6,6,0.12)] text-[#060606] hover:border-[rgba(6,6,6,0.3)]"
      }`}>
      {children}
    </button>
  );
}

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-2 text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors text-[13px] font-medium mb-8">
      <ArrowLeft size={13} /> Back
    </button>
  );
}

function StepLabel({ text }: { text: string }) {
  return <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)] mb-5">{text}</p>;
}

function UploadedFileRow({ file, onReplace, onRemove }: { file: FileData; onReplace: () => void; onRemove: () => void }) {
  return (
    <div className="flex items-center justify-between p-3 bg-[rgba(6,6,6,0.025)] rounded-lg border border-[rgba(6,6,6,0.07)]">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 bg-[#060606] rounded-md flex items-center justify-center shrink-0">
          <FileText size={12} className="text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-[#060606] truncate leading-tight">{file.name}</p>
          <p className="text-[11px] text-[rgba(6,6,6,0.38)]">{file.ext} · {formatSize(file.size)}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0 ml-1">
          <Check size={11} className="text-[#4cc157]" />
          <span className="text-[11px] font-semibold text-[#4cc157]">Uploaded</span>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0 ml-4">
        <button onClick={onReplace} className="text-[12px] text-[rgba(6,6,6,0.4)] hover:text-[#060606] underline transition-colors">Replace</button>
        <button onClick={onRemove} className="text-[rgba(6,6,6,0.28)] hover:text-[#060606] transition-colors"><X size={13} /></button>
      </div>
    </div>
  );
}

function ProcessingScreen({ label, heading, messages, activeIdx }: {
  label: string; heading: string; messages: string[]; activeIdx: number;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-[380px] px-6">
        <div className="w-10 h-1 bg-[#fdc010] mx-auto mb-10" />
        <StepLabel text={label} />
        <h1 className="text-[38px] text-[#060606] tracking-[-1px] uppercase leading-[1.08] mb-8" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{heading}</h1>
        <div className="flex flex-col gap-3">
          {messages.map((msg, i) => (
            <div key={msg} className={`flex items-center gap-3 justify-center transition-all duration-400 ${i < activeIdx ? "opacity-35" : i === activeIdx ? "opacity-100" : "opacity-15"}`}>
              {i < activeIdx ? <Check size={11} className="text-[#4cc157] shrink-0" /> : i === activeIdx ? <div className="w-2.5 h-2.5 rounded-full bg-[#fdc010] shrink-0 animate-pulse" /> : <div className="w-2.5 h-2.5 rounded-full bg-[rgba(6,6,6,0.1)] shrink-0" />}
              <p className="text-[14px] font-medium text-[#060606]">{msg}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ——— Welcome ————————————————————————————————————————

function StepWelcome({ onStart, onPrinciples }: { onStart: () => void; onPrinciples: () => void }) {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-10 py-16">
        <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)] mb-12">PITCH · Pursuit Platform</p>

        <div className="max-w-[820px] mb-14">
          <h1 className="text-[76px] text-[#060606] tracking-[-2.2px] uppercase leading-[1.02] mb-8" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            Create<br /><span className="text-[#fdc010]">belief.</span>
          </h1>
          <p className="text-[20px] text-[rgba(6,6,6,0.65)] leading-[1.65] max-w-[600px]">
            A guided pitch journey built around the PITCH methodology. From qualifying the opportunity to walking into the room with conviction.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-5 mb-14 max-w-[860px]">
          {[
            { act: "I", title: "Formulate", body: "Qualify, research, build your emotional story and structure the complete pitch." },
            { act: "II", title: "Refine", body: "Turn the structure into a script, theme, deck and memorable experience." },
            { act: "III", title: "Finalise", body: "Prepare the team, support the delivery and capture what you learn." },
          ].map((item) => (
            <div key={item.act} className="border border-[rgba(6,6,6,0.1)] rounded-xl p-6">
              <h3 className="text-[18px] text-[#060606] tracking-[-0.3px] mb-2 uppercase" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{item.title}</h3>
              <p className="text-[14px] text-[rgba(6,6,6,0.55)] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-5">
          <PrimaryBtn onClick={onStart}>Start your pitch →</PrimaryBtn>
          <button onClick={onPrinciples} className="flex items-center gap-2 text-[14px] font-medium text-[rgba(6,6,6,0.45)] hover:text-[#060606] transition-colors underline">
            <BookOpen size={14} /> Read the Pitching Principles
          </button>
        </div>
      </div>
    </div>
  );
}

// ——— Stage 1: To Pitch or Not to Pitch ——————————————

const ANSWER_OPTIONS: { value: QAnswer["value"]; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "partly", label: "Partly" },
  { value: "no", label: "No" },
  { value: "unknown", label: "I don't know yet" },
];

function scoreAnswers(answers: QAnswer[]): number {
  return answers.reduce((acc, a) => {
    if (a.value === "yes") return acc + 2;
    if (a.value === "partly") return acc + 1;
    if (a.value === "no") return acc + 0;
    return acc + 1;
  }, 0);
}

function Stage1_Qualify({ onComplete, onBack, onSkip, initialAnswers, onSaveAnswers, isReview }: {
  onComplete: () => void;
  onBack: () => void;
  onSkip?: () => void;
  initialAnswers?: QAnswer[];
  onSaveAnswers?: (answers: QAnswer[]) => void;
  isReview?: boolean;
}) {
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<QAnswer[]>(
    initialAnswers ?? QUALIFY_QUESTIONS.map(() => ({ value: null, reasoning: "" }))
  );
  const [showTransition, setShowTransition] = useState(false);
  const [phase, setPhase] = useState<"questions" | "assessment" | "review">(
    isReview && initialAnswers?.some((a) => a.value !== null) ? "review" : "questions"
  );

  // Persist answers whenever they change
  useEffect(() => {
    onSaveAnswers?.(answers);
  }, [answers]);

  const current = QUALIFY_QUESTIONS[qIdx];
  const currentAnswer = answers[qIdx];
  const prevGroup = qIdx > 0 ? QUALIFY_QUESTIONS[qIdx - 1].group : null;
  const groupChanged = prevGroup !== null && prevGroup !== current.group;

  const setAnswer = (value: QAnswer["value"]) => {
    setAnswers((prev) => prev.map((a, i) => (i === qIdx ? { ...a, value } : a)));
  };
  const setReasoning = (text: string) => {
    setAnswers((prev) => prev.map((a, i) => (i === qIdx ? { ...a, reasoning: text } : a)));
  };

  const handleNext = () => {
    if (qIdx === 5 && QUALIFY_QUESTIONS[6].group !== current.group) {
      setShowTransition(true);
      return;
    }
    if (qIdx < QUALIFY_QUESTIONS.length - 1) {
      setQIdx(qIdx + 1);
    } else {
      setPhase("assessment");
    }
  };

  const handleTransitionContinue = () => {
    setShowTransition(false);
    setQIdx(6);
  };

  const score = scoreAnswers(answers);
  const maxScore = QUALIFY_QUESTIONS.length * 2;
  const pct = Math.round((score / maxScore) * 100);
  const positive = answers.filter((a) => a.value === "yes");
  const gaps = answers.filter((a) => a.value === "no" || a.value === "partly");
  const uncertain = answers.filter((a) => a.value === "unknown");

  if (showTransition) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[1400px] mx-auto px-10 py-12">
          <div className="max-w-[560px]">
            <div className="w-10 h-1 bg-[#4cc157] mb-10" />
            <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)] mb-5">About the Audience — Complete</p>
            <h1 className="text-[44px] text-[#060606] tracking-[-1.1px] uppercase leading-[1.06] mb-5" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
              Now let's look at you.
            </h1>
            <p className="text-[16px] text-[rgba(6,6,6,0.55)] leading-relaxed mb-10">
              You've answered six questions about the audience. The next six questions are about your team, your capability and your readiness.
            </p>
            <PrimaryBtn onClick={handleTransitionContinue}>Continue to About You →</PrimaryBtn>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "assessment") {
    const assessmentLevel = pct >= 75 ? "Strong" : pct >= 50 ? "Moderate" : "Weak";
    const assessmentColour = pct >= 75 ? "#4cc157" : pct >= 50 ? "#fdc010" : "#f53131";
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[1400px] mx-auto px-10 py-12">
          <StepLabel text="Stage 1 · To Pitch or Not to Pitch" />
          <div className="max-w-[680px] mb-10">
            <h1 className="text-[48px] text-[#060606] tracking-[-1.2px] uppercase leading-[1.04] mb-3" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
              Opportunity assessment.
            </h1>
            <p className="text-[14px] text-[rgba(6,6,6,0.4)]">
              A platform-generated indicator based on your answers. Not a statistically reliable win probability.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-10 max-w-[900px]">
            <div className="border border-[rgba(6,6,6,0.1)] rounded-xl p-6">
              <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-4">Overall assessment</p>
              <div className="flex items-end gap-3 mb-3">
                <span className="text-[56px] font-['Archivo_Black',sans-serif] tracking-[-2px] text-[#060606] leading-none" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{pct}%</span>
                <span className="text-[14px] font-semibold mb-2" style={{ color: assessmentColour }}>{assessmentLevel} signal</span>
              </div>
              <div className="h-2 bg-[rgba(6,6,6,0.07)] rounded-full overflow-hidden">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: assessmentColour }} />
              </div>
            </div>

            <div className="border border-[rgba(6,6,6,0.1)] rounded-xl p-6 space-y-4">
              <div>
                <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-2">Strongest positive signals</p>
                {positive.length > 0 ? positive.slice(0, 3).map((_, i) => {
                  const q = QUALIFY_QUESTIONS[answers.indexOf(_)];
                  return <p key={i} className="text-[13px] text-[rgba(6,6,6,0.6)] leading-snug mb-1">· {q?.q}</p>;
                }) : <p className="text-[13px] text-[rgba(6,6,6,0.35)]">No clear positive signals yet.</p>}
              </div>
            </div>

            <div className="border border-[rgba(6,6,6,0.1)] rounded-xl p-6">
              <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-2">Most important gaps</p>
              {gaps.length > 0 ? gaps.slice(0, 3).map((a, i) => {
                const idx = answers.indexOf(a);
                return <p key={i} className="text-[13px] text-[rgba(6,6,6,0.6)] leading-snug mb-1">· {QUALIFY_QUESTIONS[idx]?.q}</p>;
              }) : <p className="text-[13px] text-[rgba(6,6,6,0.35)]">No significant gaps identified.</p>}
            </div>

            <div className="border border-[rgba(6,6,6,0.1)] rounded-xl p-6">
              <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-2">Requires more evidence</p>
              {uncertain.length > 0 ? uncertain.slice(0, 3).map((a, i) => {
                const idx = answers.indexOf(a);
                return <p key={i} className="text-[13px] text-[rgba(6,6,6,0.6)] leading-snug mb-1">· {QUALIFY_QUESTIONS[idx]?.q}</p>;
              }) : <p className="text-[13px] text-[rgba(6,6,6,0.35)]">No open questions.</p>}
            </div>
          </div>

          <div className="max-w-[680px] border border-[rgba(6,6,6,0.08)] rounded-xl p-6 mb-10">
            <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-3">Recommended next actions</p>
            <ul className="space-y-2">
              {pct < 50 && <li className="text-[14px] text-[rgba(6,6,6,0.6)]">· Resolve the gaps above before investing significant time in this pitch.</li>}
              {uncertain.length > 0 && <li className="text-[14px] text-[rgba(6,6,6,0.6)]">· Gather more evidence on the questions marked "I don't know yet".</li>}
              <li className="text-[14px] text-[rgba(6,6,6,0.6)]">· Identify the right pitch leader and team before moving to Research Everything.</li>
              <li className="text-[14px] text-[rgba(6,6,6,0.6)]">· Begin research with the gaps and open questions in mind.</li>
            </ul>
          </div>

          <p className="text-[13px] text-[rgba(6,6,6,0.38)] mb-6">You can continue to the next stage regardless of the outcome.</p>
          <div className="flex items-center gap-5">
            <PrimaryBtn onClick={onComplete}>Continue to Research Everything →</PrimaryBtn>
            <button onClick={() => setPhase("review")} className="text-[13px] font-medium text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors">Review answers</button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "review") {
    const answerLabel: Record<string, string> = { yes: "Yes", partly: "Partly", no: "No", unknown: "I don't know yet" };
    const answerColor: Record<string, string> = { yes: "#4cc157", partly: "#fdc010", no: "#f53131", unknown: "rgba(6,6,6,0.3)" };
    const groups = Array.from(new Set(QUALIFY_QUESTIONS.map((q) => q.group)));
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-[1400px] mx-auto px-10 py-12">
          <StepLabel text="Formulate · Assess" />
          <div className="max-w-[720px]">
            <div className="flex items-start justify-between mb-8">
              <div>
                <h1 className="text-[42px] text-[#060606] tracking-[-1px] uppercase leading-[1.06] mb-2" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
                  Your answers
                </h1>
                <p className="text-[15px] text-[rgba(6,6,6,0.5)]">Review and update any answer below, then return to the assessment.</p>
              </div>
            </div>
            <div className="space-y-8 mb-10">
              {groups.map((group) => (
                <div key={group}>
                  <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-3">{group}</p>
                  <div className="space-y-2">
                    {QUALIFY_QUESTIONS.map((q, i) => {
                      if (q.group !== group) return null;
                      const a = answers[i];
                      const isEditing = qIdx === i && phase === "review";
                      return (
                        <div key={i} className="border border-[rgba(6,6,6,0.08)] rounded-xl overflow-hidden">
                          <div className="flex items-start gap-4 p-4">
                            <div className="flex-1">
                              <p className="text-[14px] font-medium text-[#060606] leading-snug mb-2">{q.q}</p>
                              <div className="flex items-center gap-2 flex-wrap">
                                {(["yes", "partly", "no", "unknown"] as const).map((v) => (
                                  <button
                                    key={v}
                                    onClick={() => setAnswers((prev) => prev.map((x, idx) => idx === i ? { ...x, value: v } : x))}
                                    className="px-3 py-1.5 rounded-lg border text-[12px] font-medium transition-all"
                                    style={{
                                      borderColor: a.value === v ? answerColor[v] : "rgba(6,6,6,0.1)",
                                      background: a.value === v ? `${answerColor[v]}15` : "transparent",
                                      color: a.value === v ? answerColor[v] : "rgba(6,6,6,0.45)",
                                    }}
                                  >
                                    {answerLabel[v]}
                                  </button>
                                ))}
                              </div>
                              {a.reasoning && (
                                <p className="mt-2 text-[12px] text-[rgba(6,6,6,0.45)] italic">"{a.reasoning}"</p>
                              )}
                            </div>
                          </div>
                          <div className="px-4 pb-3">
                            <textarea
                              value={a.reasoning}
                              onChange={(e) => setAnswers((prev) => prev.map((x, idx) => idx === i ? { ...x, reasoning: e.target.value } : x))}
                              placeholder="Add notes or reasoning… (optional)"
                              rows={2}
                              className="w-full text-[12px] text-[rgba(6,6,6,0.6)] placeholder-[rgba(6,6,6,0.2)] border border-[rgba(6,6,6,0.08)] rounded-lg px-3 py-2 outline-none focus:border-[rgba(6,6,6,0.2)] resize-none bg-[rgba(6,6,6,0.01)]"
                              style={{ fontFamily: "'Inter', sans-serif" }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 pt-6 border-t border-[rgba(6,6,6,0.08)]">
              <PrimaryBtn onClick={() => setPhase("assessment")}>See updated assessment →</PrimaryBtn>
              <button onClick={onBack} className="text-[13px] font-medium text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors">Back to overview</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-10 py-12">
        <StepLabel text={`Stage 1 · ${current.group}`} />

        <div className="max-w-[640px]">
          <div className="flex items-center gap-3 mb-8">
            <div className="flex gap-1">
              {QUALIFY_QUESTIONS.map((_, i) => (
                <div key={i} className={`h-1 rounded-full transition-all ${i < qIdx ? "w-4 bg-[#060606]" : i === qIdx ? "w-6 bg-[#fdc010]" : "w-4 bg-[rgba(6,6,6,0.1)]"}`} />
              ))}
            </div>
            <p className="text-[12px] font-medium text-[rgba(6,6,6,0.4)]">Question {qIdx + 1} of 12</p>
          </div>

          <h1 className="text-[38px] text-[#060606] tracking-[-0.9px] leading-[1.12] mb-10" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            {current.q}
          </h1>

          <div className="grid grid-cols-2 gap-3 mb-8">
            {ANSWER_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setAnswer(opt.value)}
                className={`px-6 py-4 rounded-xl border text-[15px] font-medium text-left transition-all ${
                  currentAnswer.value === opt.value
                    ? "border-[#060606] bg-[rgba(6,6,6,0.04)] text-[#060606]"
                    : "border-[rgba(6,6,6,0.1)] text-[rgba(6,6,6,0.6)] hover:border-[rgba(6,6,6,0.3)]"
                }`}
              >
                <div className="flex items-center justify-between">
                  {opt.label}
                  {currentAnswer.value === opt.value && <Check size={14} className="text-[#060606]" />}
                </div>
              </button>
            ))}
          </div>

          <div className="mb-10">
            <label className="block font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.38)] mb-2">
              Reasoning or evidence <span className="normal-case font-normal tracking-normal text-[rgba(6,6,6,0.28)]">— optional</span>
            </label>
            <textarea
              value={currentAnswer.reasoning}
              onChange={(e) => setReasoning(e.target.value)}
              placeholder="Add any context, evidence or notes."
              rows={3}
              className="w-full border border-[rgba(6,6,6,0.12)] rounded-lg px-4 py-3 text-[14px] text-[#060606] placeholder-[rgba(6,6,6,0.22)] outline-none focus:border-[#060606] transition-colors resize-none"
              style={{ fontFamily: "'Inter', sans-serif" }}
            />
          </div>

          <div className="flex items-center gap-4">
            {qIdx > 0 && (
              <button onClick={() => setQIdx(qIdx - 1)} className="flex items-center gap-2 text-[13px] font-medium text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors">
                <ArrowLeft size={13} /> Previous
              </button>
            )}
            <PrimaryBtn onClick={handleNext} disabled={currentAnswer.value === null}>
              {qIdx === QUALIFY_QUESTIONS.length - 1 ? "See assessment →" : "Next question →"}
            </PrimaryBtn>
          </div>
        </div>
      </div>
    </div>
  );
}

// ——— Stage 2: Research Everything ———————————————————

function Stage2_Research({ onComplete, onBack, onSkip, onSaveFindings, initialFindings }: {
  onComplete: () => void;
  onBack: () => void;
  onSkip?: () => void;
  onSaveFindings?: (findings: ResearchFindings) => void;
  initialFindings?: ResearchFindings | null;
}) {
  const [tab, setTab] = useState<"upload" | "synthesis">(initialFindings ? "synthesis" : "upload");
  const [team, setTeam] = useState<TeamMember[]>([{ id: uid(), name: "", role: TEAM_ROLES[0] }]);
  const [files, setFiles] = useState<FileData[]>([]);
  const [rawFiles, setRawFiles] = useState<File[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);
  const [synthesised, setSynthesised] = useState(!!initialFindings);
  const [synthesisData, setSynthesisData] = useState<ResearchFindings | null>(initialFindings ?? null);
  const [agentError, setAgentError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const PROCESS_MSGS = ["Reading source material", "Identifying key themes", "Mapping the audience", "Organising research findings"];

  const addTeamMember = () => setTeam((prev) => [...prev, { id: uid(), name: "", role: TEAM_ROLES[0] }]);
  const removeTeamMember = (id: string) => setTeam((prev) => prev.filter((m) => m.id !== id));
  const updateMember = (id: string, field: "name" | "role", value: string) =>
    setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, [field]: value } : m)));

  const handleFiles = (newFiles: File[]) => {
    const mapped = newFiles.map((f) => ({ name: f.name, size: f.size, ext: getFileExt(f.name) }));
    setFiles((prev) => [...prev, ...mapped]);
    setRawFiles((prev) => [...prev, ...newFiles]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(Array.from(e.dataTransfer.files));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(Array.from(e.target.files));
    e.target.value = "";
  };

  const runSynthesis = async () => {
    setProcessing(true);
    setAgentError(null);
    setMsgIdx(0);

    // Advance the progress messages while the agent is working
    const interval = setInterval(() => {
      setMsgIdx((i) => (i < PROCESS_MSGS.length - 1 ? i + 1 : i));
    }, 1000);

    try {
      const findings = await callResearchAgent(rawFiles);
      clearInterval(interval);
      setSynthesisData(findings);
      setSynthesised(true);
      setTab("synthesis");
      onSaveFindings?.(findings);   // persist to toolData so Storycoaster can use it
    } catch (err) {
      clearInterval(interval);
      setAgentError("Something went wrong analysing your sources. Please try again.");
    } finally {
      setProcessing(false);
    }
  };

  if (processing) {
    return (
      <ProcessingScreen
        label="Stage 2 · Research Everything"
        heading="Analysing your sources."
        messages={PROCESS_MSGS}
        activeIdx={msgIdx}
      />
    );
  }

  const tabs = [
    { id: "upload", label: "Source Material" },
    { id: "synthesis", label: "Research Findings", locked: !synthesised },
  ] as const;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-10 py-12">
        <StepLabel text="Stage 2 · Research Everything" />

        <div className="max-w-[760px] mb-10">
          <h1 className="text-[48px] text-[#060606] tracking-[-1.2px] uppercase leading-[1.04] mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            Research Everything.
          </h1>
          <p className="text-[16px] text-[rgba(6,6,6,0.55)] leading-relaxed">
            Upload everything you know — RFPs, reports, notes, transcripts and any other relevant material. The more context you provide, the stronger the platform can make your pitch.
          </p>
        </div>

        {/* Tab navigation */}
        <div className="flex items-center gap-0 border-b border-[rgba(6,6,6,0.08)] mb-10">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => !t.locked && setTab(t.id)}
              disabled={t.locked}
              className={`px-5 py-3 text-[12px] font-bold tracking-[0.5px] border-b-2 transition-colors ${
                tab === t.id ? "border-[#060606] text-[#060606]" : t.locked ? "border-transparent text-[rgba(6,6,6,0.2)] cursor-not-allowed" : "border-transparent text-[rgba(6,6,6,0.4)] hover:text-[#060606]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "upload" && (
          <div className="max-w-[640px]">
            <p className="text-[14px] text-[rgba(6,6,6,0.5)] mb-6">
              Upload all available material — RFPs, annual reports, Storycoasters, transcripts, research, notes, images and anything else relevant.
            </p>

            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors mb-6 ${
                dragOver ? "border-[#060606] bg-[rgba(6,6,6,0.02)]" : "border-[rgba(6,6,6,0.15)] hover:border-[rgba(6,6,6,0.3)]"
              }`}
            >
              <Upload size={20} className="mx-auto mb-3 text-[rgba(6,6,6,0.2)]" />
              <p className="text-[14px] font-medium text-[rgba(6,6,6,0.5)]">
                <span className="text-[#060606] underline">Choose files</span> or drag and drop
              </p>
              <p className="text-[12px] text-[rgba(6,6,6,0.3)] mt-1">PDF, Word, PowerPoint, Excel, images, text files and more</p>
              <input ref={fileRef} type="file" multiple className="hidden" onChange={handleInputChange} />
            </div>

            {files.length > 0 && (
              <div className="space-y-2 mb-8">
                {files.map((f, i) => (
                  <UploadedFileRow key={i} file={f} onReplace={() => fileRef.current?.click()} onRemove={() => setFiles((prev) => prev.filter((_, j) => j !== i))} />
                ))}
              </div>
            )}

            {agentError && (
              <p className="text-[13px] text-red-600 mb-4">{agentError}</p>
            )}
            <div className="flex items-center justify-between border-t border-[rgba(6,6,6,0.08)] pt-6">
              <p className="text-[12px] text-[rgba(6,6,6,0.38)]">{files.length} {files.length === 1 ? "file" : "files"} uploaded</p>
              <PrimaryBtn onClick={runSynthesis} disabled={files.length === 0}>
                Analyse sources →
              </PrimaryBtn>
            </div>
          </div>
        )}

        {tab === "synthesis" && synthesised && (
          <div className="max-w-[860px]">
            <div className="flex items-center gap-2 mb-8">
              <div className="inline-flex items-center gap-2 bg-[rgba(76,193,87,0.08)] border border-[rgba(76,193,87,0.25)] rounded-full px-3 py-1">
                <Check size={10} className="text-[#4cc157]" />
                <span className="text-[10px] font-bold tracking-[1.5px] uppercase text-[#4cc157]">Research complete</span>
              </div>
              <p className="text-[12px] text-[rgba(6,6,6,0.38)]">Based on {files.length} uploaded {files.length === 1 ? "source" : "sources"}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-10">
              {RESEARCH_CATEGORIES.map((cat) => (
                <div key={cat} className="border border-[rgba(6,6,6,0.1)] rounded-xl p-5">
                  <p className="font-bold text-[10px] tracking-[1.8px] uppercase text-[rgba(6,6,6,0.35)] mb-2">{cat}</p>
                  <p className="text-[13px] text-[rgba(6,6,6,0.65)] leading-relaxed">
                    {synthesisData?.[cat as keyof ResearchFindings] ?? "No relevant findings from uploaded sources."}
                  </p>
                  <button className="flex items-center gap-1 text-[11px] text-[rgba(6,6,6,0.3)] hover:text-[#060606] mt-3 transition-colors">
                    <MoreHorizontal size={11} /> View sources
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-5">
              <PrimaryBtn onClick={onComplete}>Continue to The Storycoaster →</PrimaryBtn>
              {onSkip && (
                <button onClick={onSkip} className="flex items-center gap-1.5 text-[12px] text-[rgba(6,6,6,0.35)] hover:text-[rgba(6,6,6,0.65)] transition-colors">
                  <SkipForward size={12} /> Skip for now
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ——— Stage 3: The Storycoaster ———————————————————————

// Maps each storycoaster section to the research categories most relevant to it
const SECTION_RESEARCH_MAP: Record<string, string[]> = {
  s1: ["The market", "The audience's competition", "The audience's needs"],
  s2: ["The audience", "The audience's needs", "Products or services"],
  s3: ["The brief and requirements", "Open questions", "Areas requiring further research"],
  s4: ["Products or services", "Our competition", "The brief and requirements"],
  s5: ["The brief and requirements", "Evidence", "Open questions"],
  s6: ["Our competition", "Evidence", "The audience"],
};

function ResearchContextPanel({ sectionId, researchContext }: { sectionId: string; researchContext: import("../services/agents").ResearchFindings }) {
  const [open, setOpen] = useState(false);
  const relevantKeys = SECTION_RESEARCH_MAP[sectionId] ?? [];
  const entries = relevantKeys
    .map((key) => ({ key, value: researchContext[key as keyof import("../services/agents").ResearchFindings] }))
    .filter(({ value }) => value && !value.startsWith("Not covered"));

  if (entries.length === 0) return null;

  return (
    <div className="mb-6 border border-[rgba(6,6,6,0.08)] rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[rgba(6,6,6,0.02)] transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)]">Research context</span>
          <span className="text-[10px] text-[rgba(6,6,6,0.25)] font-medium">{entries.length} relevant findings</span>
        </div>
        <ChevronRight size={12} className={`text-[rgba(6,6,6,0.3)] transition-transform shrink-0 ${open ? "rotate-90" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-[rgba(6,6,6,0.08)] divide-y divide-[rgba(6,6,6,0.05)]">
          {entries.map(({ key, value }) => (
            <div key={key} className="px-4 py-3">
              <p className="text-[10px] font-semibold tracking-[1.5px] uppercase text-[rgba(6,6,6,0.3)] mb-1">{key}</p>
              <p className="text-[13px] text-[rgba(6,6,6,0.65)] leading-relaxed">{value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const SC_PROCESS_MSGS = ["Reading your ideas", "Finding the emotional thread", "Building the narrative", "Checking the flow"];

function Stage3_Storycoaster({ onComplete, onBack, onSkip, researchContext, onSaveSections, initialSections }: {
  onComplete: () => void;
  onBack: () => void;
  onSkip?: () => void;
  researchContext?: ResearchFindings | null;
  onSaveSections?: (sections: StorySection[]) => void;
  initialSections?: StorySection[];
}) {
  const [sections, setSections] = useState<StorySection[]>(initialSections ?? INITIAL_STORYCOASTER);
  const [active, setActive] = useState<string>("s1");
  const [generating, setGenerating] = useState<string | null>(null);
  const [genMsgIdx, setGenMsgIdx] = useState(0);
  const [pdfFileName, setPdfFileName] = useState<string | undefined>();
  const [pdfProcessing, setPdfProcessing] = useState(false);

  const updateNote = (sectionId: string, noteId: string, text: string) => {
    setSections((prev) => prev.map((s) => s.id === sectionId
      ? { ...s, notes: s.notes.map((n) => n.id === noteId ? { ...n, text } : n) }
      : s
    ));
  };

  const addNote = (sectionId: string) => {
    setSections((prev) => prev.map((s) => s.id === sectionId
      ? { ...s, notes: [...s.notes, { id: uid(), text: "" }] }
      : s
    ));
  };

  const removeNote = (sectionId: string, noteId: string) => {
    setSections((prev) => prev.map((s) => s.id === sectionId
      ? { ...s, notes: s.notes.filter((n) => n.id !== noteId) }
      : s
    ));
  };

  const updatePolished = (sectionId: string, text: string) => {
    setSections((prev) => prev.map((s) => s.id === sectionId ? { ...s, polished: text } : s));
  };

  const [scAgentError, setScAgentError] = useState<string | null>(null);

  // Persist sections to toolData whenever they change
  useEffect(() => {
    onSaveSections?.(sections);
  }, [sections]);

  // Build a concise research summary to give the LLM context from Stage 2
  const researchSummary = researchContext
    ? Object.entries(researchContext)
        .filter(([, v]) => v && !v.startsWith("Not covered"))
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n")
    : undefined;

  const generatePolished = useCallback(async (sectionId: string) => {
    const section = sections.find((s) => s.id === sectionId);
    if (!section) return;

    setGenerating(sectionId);
    setGenMsgIdx(0);
    setScAgentError(null);

    // Advance progress messages while the agent works
    const interval = setInterval(() => {
      setGenMsgIdx((i) => (i < SC_PROCESS_MSGS.length - 1 ? i + 1 : i));
    }, 900);

    try {
      const narrative = await callStorycoasterAgent({
        sectionId,
        sectionTitle: section.title,
        notes: section.notes.map((n) => n.text).filter(Boolean),
        researchContext: researchSummary,   // pass research findings as context
      });
      clearInterval(interval);
      setSections((prev) => prev.map((s) => s.id === sectionId ? { ...s, polished: narrative } : s));
    } catch {
      clearInterval(interval);
      setScAgentError("Something went wrong building the narrative. Please try again.");
    } finally {
      setGenerating(null);
    }
  }, [sections, researchSummary]);

  const handleStorycoasterPdf = (text: string, _fileName: string) => {
    setPdfProcessing(false);
    const parsed = parseStorycoasterFromText(text);
    setSections((prev) => prev.map((s) => {
      const extracted = parsed[s.id];
      if (!extracted) return s;
      return { ...s, polished: extracted };
    }));
    // Jump to first section that got populated
    const first = ["s1","s2","s3","s4","s5","s6"].find((id) => parsed[id]);
    if (first) setActive(first);
  };

  const allPolished = sections.every((s) => s.polished.length > 0);
  const activeSection = sections.find((s) => s.id === active)!;

  return (
    <div className="min-h-screen bg-white">
      <div className="flex">
        {/* Section nav sidebar */}
        <div className="w-[280px] shrink-0 border-r border-[rgba(6,6,6,0.08)] min-h-screen pt-12 pb-6 px-6">
          <div className="mb-6">
            <PdfUploadZone
              label="Upload Storycoaster PDF"
              fileName={pdfFileName}
              processing={pdfProcessing}
              onProcess={(f) => { setPdfFileName(f.name); setPdfProcessing(true); }}
              onExtracted={handleStorycoasterPdf}
            />
          </div>
          <p className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-5">Storycoaster</p>
          <div className="space-y-1">
            {sections.map((s) => {
              const isDone = s.polished.length > 0;
              return (
                <button
                  key={s.id}
                  onClick={() => setActive(s.id)}
                  className={`w-full text-left px-3 py-3 rounded-lg transition-colors ${
                    active === s.id ? "bg-[rgba(6,6,6,0.06)] text-[#060606]" : "text-[rgba(6,6,6,0.5)] hover:text-[#060606] hover:bg-[rgba(6,6,6,0.03)]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[10px] tracking-[1.5px] text-[rgba(6,6,6,0.3)] shrink-0">{s.number}</span>
                    <span className="text-[13px] font-medium leading-snug">{s.title}</span>
                    {isDone && <Check size={10} className="text-[#4cc157] shrink-0 ml-auto" />}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="mt-8 pt-6 border-t border-[rgba(6,6,6,0.08)]">
            <p className="text-[11px] text-[rgba(6,6,6,0.4)] leading-relaxed">
              The audience is the hero of your story. Build from their perspective.
            </p>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 px-12 py-12">
          <StepLabel text={`Stage 3 · The Storycoaster · ${activeSection.number}`} />

          <div className="max-w-[680px]">
            <h1 className="text-[44px] text-[#060606] tracking-[-1.1px] uppercase leading-[1.04] mb-1" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
              {activeSection.title}
            </h1>
            <p className="text-[15px] text-[rgba(6,6,6,0.45)] mb-2">{activeSection.subtitle}</p>
            <p className="text-[14px] text-[rgba(6,6,6,0.55)] leading-relaxed mb-10">{activeSection.description}</p>

            {generating === activeSection.id ? (
              <div className="border border-[rgba(6,6,6,0.1)] rounded-xl p-8 mb-6 text-center">
                <div className="w-8 h-0.5 bg-[#fdc010] mx-auto mb-6" />
                <div className="flex flex-col gap-2">
                  {SC_PROCESS_MSGS.map((msg, i) => (
                    <div key={msg} className={`flex items-center gap-2 justify-center transition-all ${i < genMsgIdx ? "opacity-35" : i === genMsgIdx ? "opacity-100" : "opacity-15"}`}>
                      {i < genMsgIdx ? <Check size={10} className="text-[#4cc157] shrink-0" /> : i === genMsgIdx ? <div className="w-2 h-2 rounded-full bg-[#fdc010] shrink-0 animate-pulse" /> : <div className="w-2 h-2 rounded-full bg-[rgba(6,6,6,0.1)] shrink-0" />}
                      <p className="text-[13px] font-medium text-[#060606]">{msg}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeSection.polished ? (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-3">
                  <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)]">Narrative</p>
                  <button
                    onClick={() => generatePolished(activeSection.id)}
                    className="flex items-center gap-1.5 text-[12px] text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors"
                  >
                    <RefreshCw size={11} /> Regenerate
                  </button>
                </div>
                <div className="border border-[rgba(6,6,6,0.1)] rounded-xl p-6">
                  <textarea
                    value={activeSection.polished}
                    onChange={(e) => updatePolished(activeSection.id, e.target.value)}
                    className="w-full text-[15px] leading-[1.8] text-[#060606] resize-none bg-transparent outline-none min-h-[120px]"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  />
                </div>
              </div>
            ) : null}

            {/* Research context panel — shows relevant findings from Stage 2 */}
            {researchContext && (
              <ResearchContextPanel sectionId={activeSection.id} researchContext={researchContext} />
            )}

            {/* Notes */}
            <div className="mb-6">
              <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-3">Your ideas</p>
              {activeSection.notes.length === 0 ? (
                <div className="border border-dashed border-[rgba(6,6,6,0.15)] rounded-xl p-6 text-center">
                  <p className="text-[13px] text-[rgba(6,6,6,0.35)]">Add your raw ideas before turning them into a narrative.</p>
                </div>
              ) : (
                <div className="space-y-2 mb-3">
                  {activeSection.notes.map((note) => (
                    <div key={note.id} className="flex items-start gap-2">
                      <textarea
                        value={note.text}
                        onChange={(e) => updateNote(activeSection.id, note.id, e.target.value)}
                        placeholder="Add an idea, fact or thought…"
                        rows={2}
                        className="flex-1 border border-[rgba(6,6,6,0.1)] rounded-lg px-3 py-2 text-[14px] text-[#060606] placeholder-[rgba(6,6,6,0.22)] outline-none focus:border-[rgba(6,6,6,0.3)] transition-colors resize-none"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      />
                      <button onClick={() => removeNote(activeSection.id, note.id)} className="text-[rgba(6,6,6,0.25)] hover:text-[#060606] mt-2 transition-colors shrink-0">
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={() => addNote(activeSection.id)} className="flex items-center gap-2 text-[13px] font-medium text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors mt-3">
                <Plus size={13} /> Add idea
              </button>
            </div>

            {scAgentError && (
              <p className="text-[13px] text-red-600 mb-4">{scAgentError}</p>
            )}
            {!activeSection.polished && (
              <button
                onClick={() => generatePolished(activeSection.id)}
                disabled={activeSection.notes.length === 0 && generating !== activeSection.id}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border text-[13px] font-medium transition-colors mb-8 ${
                  activeSection.notes.length === 0 ? "border-[rgba(6,6,6,0.1)] text-[rgba(6,6,6,0.25)] cursor-not-allowed" : "border-[rgba(6,6,6,0.2)] text-[#060606] hover:border-[#060606]"
                }`}
              >
                <RefreshCw size={13} /> Build narrative from ideas
              </button>
            )}

            {/* Section navigation */}
            <div className="flex items-center gap-3 pt-6 border-t border-[rgba(6,6,6,0.08)]">
              {sections.findIndex((s) => s.id === active) < sections.length - 1 ? (
                <button
                  onClick={() => {
                    const idx = sections.findIndex((s) => s.id === active);
                    setActive(sections[idx + 1].id);
                  }}
                  className="flex items-center gap-2 text-[14px] font-medium text-[rgba(6,6,6,0.5)] hover:text-[#060606] transition-colors"
                >
                  Next section <ChevronRight size={14} />
                </button>
              ) : (
                <div className="flex items-center gap-4 flex-wrap">
                  <PrimaryBtn onClick={onComplete} disabled={!allPolished}>
                    Continue to TITAN →
                  </PrimaryBtn>
                  {onSkip && (
                    <button onClick={onSkip} className="flex items-center gap-1.5 text-[12px] text-[rgba(6,6,6,0.35)] hover:text-[rgba(6,6,6,0.65)] transition-colors">
                      <SkipForward size={12} /> Skip for now
                    </button>
                  )}
                </div>
              )}
              {!allPolished && sections.findIndex((s) => s.id === active) === sections.length - 1 && (
                <p className="text-[12px] text-[rgba(6,6,6,0.35)]">Complete all six sections to continue.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ——— Stage 4: TITAN ——————————————————————————————————

const BEGINNING_ITEMS = ["The Cold Open", "Introductions", "Your Intent for the Pitch"];
const END_ITEMS = ["A Recap", "Your Ask", "A Closing Story"];

// Collapsible sidebar panel showing the 6 Storycoaster narratives for reference while building TITAN
function StorycoasterReferencePanel({ sections }: { sections: StorySection[] }) {
  const [open, setOpen] = useState(false);
  const polished = sections.filter((s) => s.polished);
  if (polished.length === 0) return null;

  return (
    <div className="mb-8 border border-[rgba(6,6,6,0.08)] rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-3.5 text-left hover:bg-[rgba(6,6,6,0.02)] transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)]">Storycoaster narratives</span>
          <span className="text-[10px] text-[rgba(6,6,6,0.25)] font-medium">{polished.length} of 6 sections complete</span>
        </div>
        <ChevronRight size={12} className={`text-[rgba(6,6,6,0.3)] transition-transform shrink-0 ${open ? "rotate-90" : ""}`} />
      </button>
      {open && (
        <div className="border-t border-[rgba(6,6,6,0.08)] divide-y divide-[rgba(6,6,6,0.05)]">
          {polished.map((s) => (
            <div key={s.id} className="px-5 py-4">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="font-bold text-[9px] tracking-[1.5px] text-[rgba(6,6,6,0.25)]">{s.number}</span>
                <p className="text-[11px] font-semibold tracking-[1.2px] uppercase text-[rgba(6,6,6,0.4)]">{s.title}</p>
              </div>
              <p className="text-[13px] text-[rgba(6,6,6,0.6)] leading-relaxed">{s.polished}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Shape persisted to toolData["titan"]
interface TitanData {
  topics: TitanTopic[];
  beginning: string[];
  end: string[];
}

function Stage4_TITAN({ onComplete, onBack, onSkip, showDependencyWarning, onGoToStorycoaster, storycoasterSections, initialTitan, onSaveTitan }: {
  onComplete: () => void;
  onBack: () => void;
  onSkip?: () => void;
  showDependencyWarning?: boolean;
  onGoToStorycoaster?: () => void;
  storycoasterSections?: StorySection[];
  initialTitan?: TitanData | null;
  onSaveTitan?: (data: TitanData) => void;
}) {
  const [topics, setTopics] = useState<TitanTopic[]>(initialTitan?.topics ?? [newTitanTopic(), newTitanTopic(), newTitanTopic()]);
  const [beginning, setBeginning] = useState(initialTitan?.beginning ?? ["", "", ""]);
  const [end, setEnd] = useState(initialTitan?.end ?? ["", "", ""]);
  const [expandedTopic, setExpandedTopic] = useState<string | null>(topics[0]?.id ?? null);
  const [pdfFileName, setPdfFileName] = useState<string | undefined>();
  const [pdfProcessing, setPdfProcessing] = useState(false);

  // Persist to toolData on every change
  useEffect(() => {
    onSaveTitan?.({ topics, beginning, end });
  }, [topics, beginning, end]);

  const handleTitanPdf = (text: string, _fileName: string) => {
    setPdfProcessing(false);
    const parsed = parseTitanFromText(text);
    if (parsed.beginning.some((v) => v)) setBeginning((prev) => prev.map((v, i) => parsed.beginning[i] || v));
    if (parsed.end.some((v) => v)) setEnd((prev) => prev.map((v, i) => parsed.end[i] || v));
    if (parsed.middle.some((v) => v)) {
      setTopics((prev) => prev.map((t, i) => parsed.middle[i] ? { ...t, headline: parsed.middle[i] } : t));
    }
  };

  const updateTopicHeadline = (id: string, val: string) =>
    setTopics((prev) => prev.map((t) => t.id === id ? { ...t, headline: val } : t));

  const updateSubtopic = (topicId: string, subId: string, field: "headline" | "evidence", val: string) =>
    setTopics((prev) => prev.map((t) => t.id === topicId
      ? { ...t, subtopics: t.subtopics.map((s) => s.id === subId ? { ...s, [field]: val } : s) }
      : t
    ));

  const [depDismissed, setDepDismissed] = useState(false);
  const [preFilling, setPreFilling] = useState(false);
  const [preFillError, setPreFillError] = useState<string | null>(null);

  const handlePreFill = useCallback(async () => {
    if (!storycoasterSections) return;
    setPreFilling(true);
    setPreFillError(null);
    try {
      const result = await callTitanAgent({
        storycoasterSections: storycoasterSections.map((s) => ({ id: s.id, title: s.title, polished: s.polished })),
      });
      setBeginning(result.beginning);
      setEnd(result.end);
      setTopics((prev) => prev.map((t, i) => {
        const src = result.middle[i];
        if (!src) return t;
        return {
          ...t,
          headline: src.headline,
          subtopics: t.subtopics.map((sub, j) => ({
            ...sub,
            headline: src.subtopics[j]?.headline ?? sub.headline,
            evidence: src.subtopics[j]?.evidence ?? sub.evidence,
          })),
        };
      }));
      // Expand topic 1 so the user sees the result immediately
      setExpandedTopic(topics[0]?.id ?? null);
    } catch {
      setPreFillError("Something went wrong generating the structure. Please try again.");
    } finally {
      setPreFilling(false);
    }
  }, [storycoasterSections, topics]);

  const hasStorycoaster = (storycoasterSections ?? []).some((s) => s.polished);

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-10 py-12">
        <StepLabel text="Stage 4 · TITAN" />
        {showDependencyWarning && !depDismissed && (
          <DependencyWarning
            message="TITAN works best with an approved Storycoaster. You can continue and add it later."
            goToLabel="Go to Storycoaster"
            onGoTo={() => { setDepDismissed(true); onGoToStorycoaster?.(); }}
            onDismiss={() => setDepDismissed(true)}
          />
        )}

        <div className="max-w-[760px] mb-6 flex items-start gap-4 flex-wrap">
          <div className="flex-1 min-w-[260px]">
            <PdfUploadZone
              label="Upload TITAN PDF"
              fileName={pdfFileName}
              processing={pdfProcessing}
              onProcess={(f) => { setPdfFileName(f.name); setPdfProcessing(true); }}
              onExtracted={(text, name) => { setPdfFileName(name); handleTitanPdf(text, name); }}
            />
          </div>
          {hasStorycoaster && (
            <div className="flex flex-col gap-1 pt-1">
              <button
                onClick={handlePreFill}
                disabled={preFilling}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-[13px] font-medium transition-colors ${
                  preFilling
                    ? "border-[rgba(6,6,6,0.1)] text-[rgba(6,6,6,0.3)] cursor-not-allowed"
                    : "border-[rgba(6,6,6,0.2)] text-[#060606] hover:border-[#060606] hover:bg-[rgba(6,6,6,0.02)]"
                }`}
              >
                {preFilling ? (
                  <><div className="w-3 h-3 rounded-full border-2 border-[rgba(6,6,6,0.2)] border-t-[#060606] animate-spin" /> Generating structure…</>
                ) : (
                  <><RefreshCw size={12} /> Pre-fill from Storycoaster</>
                )}
              </button>
              {preFillError && <p className="text-[11px] text-red-500">{preFillError}</p>}
            </div>
          )}
        </div>

        <div className="max-w-[760px] mb-10">
          <h1 className="text-[48px] text-[#060606] tracking-[-1.2px] uppercase leading-[1.04] mb-4" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            Structure the pitch.
          </h1>
          <div className="flex items-start gap-4 p-5 bg-[rgba(253,192,16,0.08)] border border-[rgba(253,192,16,0.3)] rounded-xl mb-4">
            <div className="w-10 h-10 bg-[#fdc010] rounded-full flex items-center justify-center shrink-0">
              <span className="text-[13px] text-[#060606]" style={{ fontFamily: "'Archivo Black', sans-serif" }}>T</span>
            </div>
            <div>
              <p className="font-bold text-[13px] text-[#060606] mb-1">Three Is The Awesomest Number</p>
              <p className="text-[13px] text-[rgba(6,6,6,0.55)] leading-relaxed">
                TITAN organises your complete pitch through groups of three. A Beginning, a Middle with three main topics, and an End. Everything else is detail.
              </p>
            </div>
          </div>
          <p className="text-[14px] text-[rgba(6,6,6,0.45)]">
            This is a structure, not a slide deck. Scripts, timings and visuals come in the Refine stage.
          </p>
        </div>

        {/* Storycoaster reference panel — collapses to save space */}
        {storycoasterSections && storycoasterSections.length > 0 && (
          <div className="max-w-[860px]">
            <StorycoasterReferencePanel sections={storycoasterSections} />
          </div>
        )}

        <div className="max-w-[860px] space-y-6">
          {/* The Beginning */}
          <div className="border border-[rgba(6,6,6,0.1)] rounded-xl overflow-hidden">
            <div className="bg-[rgba(6,6,6,0.03)] px-6 py-4 border-b border-[rgba(6,6,6,0.08)]">
              <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)]">The Beginning</p>
            </div>
            <div className="p-6 grid grid-cols-3 gap-4">
              {BEGINNING_ITEMS.map((label, i) => (
                <div key={label}>
                  <p className="font-bold text-[10px] tracking-[1.5px] uppercase text-[rgba(6,6,6,0.3)] mb-2">{String(i + 1).padStart(2, "0")} {label}</p>
                  <textarea
                    value={beginning[i]}
                    onChange={(e) => setBeginning((prev) => prev.map((v, j) => j === i ? e.target.value : v))}
                    placeholder="Point-of-view headline (≈10 words)"
                    rows={2}
                    className="w-full border border-[rgba(6,6,6,0.1)] rounded-lg px-3 py-2 text-[13px] text-[#060606] placeholder-[rgba(6,6,6,0.2)] outline-none focus:border-[rgba(6,6,6,0.3)] resize-none transition-colors"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* The Middle */}
          <div className="border border-[rgba(6,6,6,0.1)] rounded-xl overflow-hidden">
            <div className="bg-[rgba(6,6,6,0.03)] px-6 py-4 border-b border-[rgba(6,6,6,0.08)]">
              <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)]">The Middle — Three main topics</p>
            </div>
            <div className="divide-y divide-[rgba(6,6,6,0.06)]">
              {topics.map((topic, ti) => (
                <div key={topic.id}>
                  <button
                    className="w-full flex items-center gap-4 px-6 py-4 hover:bg-[rgba(6,6,6,0.02)] transition-colors text-left"
                    onClick={() => setExpandedTopic(expandedTopic === topic.id ? null : topic.id)}
                  >
                    <div className="w-7 h-7 bg-[#fdc010] rounded-full flex items-center justify-center shrink-0">
                      <span className="text-[11px] text-[#060606]" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{ti + 1}</span>
                    </div>
                    <div className="flex-1">
                      {topic.headline ? (
                        <p className="text-[14px] font-medium text-[#060606]">{topic.headline}</p>
                      ) : (
                        <p className="text-[14px] text-[rgba(6,6,6,0.3)]">Topic {ti + 1} headline…</p>
                      )}
                    </div>
                    <ChevronRight size={14} className={`text-[rgba(6,6,6,0.3)] transition-transform ${expandedTopic === topic.id ? "rotate-90" : ""}`} />
                  </button>
                  {expandedTopic === topic.id && (
                    <div className="px-6 pb-6">
                      <input
                        type="text"
                        value={topic.headline}
                        onChange={(e) => updateTopicHeadline(topic.id, e.target.value)}
                        placeholder="Main topic headline — approximately ten words"
                        className="w-full border border-[rgba(6,6,6,0.12)] rounded-lg px-3 py-2.5 text-[14px] text-[#060606] placeholder-[rgba(6,6,6,0.22)] outline-none focus:border-[#060606] mb-4 transition-colors"
                        style={{ fontFamily: "'Inter', sans-serif" }}
                      />
                      <div className="grid grid-cols-3 gap-4">
                        {topic.subtopics.map((sub, si) => (
                          <div key={sub.id} className="border border-[rgba(6,6,6,0.08)] rounded-lg p-4">
                            <p className="font-bold text-[10px] tracking-[1.5px] uppercase text-[rgba(6,6,6,0.28)] mb-2">Subtopic {si + 1}</p>
                            <input
                              type="text"
                              value={sub.headline}
                              onChange={(e) => updateSubtopic(topic.id, sub.id, "headline", e.target.value)}
                              placeholder="Headline"
                              className="w-full text-[13px] text-[#060606] placeholder-[rgba(6,6,6,0.22)] outline-none border-b border-[rgba(6,6,6,0.1)] pb-2 mb-3 bg-transparent transition-colors focus:border-[rgba(6,6,6,0.3)]"
                              style={{ fontFamily: "'Inter', sans-serif" }}
                            />
                            <textarea
                              value={sub.evidence}
                              onChange={(e) => updateSubtopic(topic.id, sub.id, "evidence", e.target.value)}
                              placeholder="Supporting evidence"
                              rows={2}
                              className="w-full text-[12px] text-[rgba(6,6,6,0.55)] placeholder-[rgba(6,6,6,0.2)] outline-none resize-none bg-transparent"
                              style={{ fontFamily: "'Inter', sans-serif" }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* The End */}
          <div className="border border-[rgba(6,6,6,0.1)] rounded-xl overflow-hidden">
            <div className="bg-[rgba(6,6,6,0.03)] px-6 py-4 border-b border-[rgba(6,6,6,0.08)]">
              <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)]">The End</p>
            </div>
            <div className="p-6 grid grid-cols-3 gap-4">
              {END_ITEMS.map((label, i) => (
                <div key={label}>
                  <p className="font-bold text-[10px] tracking-[1.5px] uppercase text-[rgba(6,6,6,0.3)] mb-2">{String(i + 1).padStart(2, "0")} {label}</p>
                  <textarea
                    value={end[i]}
                    onChange={(e) => setEnd((prev) => prev.map((v, j) => j === i ? e.target.value : v))}
                    placeholder="Point-of-view headline (≈10 words)"
                    rows={2}
                    className="w-full border border-[rgba(6,6,6,0.1)] rounded-lg px-3 py-2 text-[13px] text-[#060606] placeholder-[rgba(6,6,6,0.2)] outline-none focus:border-[rgba(6,6,6,0.3)] resize-none transition-colors"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-[rgba(6,6,6,0.08)] pt-8">
          <div className="flex items-center gap-5">
            <PrimaryBtn onClick={onComplete}>Continue to Refine →</PrimaryBtn>
            {onSkip && (
              <button onClick={onSkip} className="flex items-center gap-1.5 text-[12px] text-[rgba(6,6,6,0.35)] hover:text-[rgba(6,6,6,0.65)] transition-colors">
                <SkipForward size={12} /> Skip for now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ——— Bold Idea Generator (standalone tool — Act I, after TITAN) ——————————————

interface BoldIdeasPersistedData {
  ideas: BoldIdea[];
  selectedIdeas: string[];
  chatHistory: { role: "user" | "assistant"; text: string }[];
}

function Stage_BoldIdeas({
  onComplete, onBack, onSkip,
  storycoasterSections, titanData, researchContext, pitchName,
  initialData, onSaveData,
}: {
  onComplete: () => void;
  onBack: () => void;
  onSkip?: () => void;
  storycoasterSections?: StorySection[];
  titanData?: TitanData | null;
  researchContext?: ResearchFindings | null;
  pitchName?: string;
  initialData?: BoldIdeasPersistedData | null;
  onSaveData?: (d: BoldIdeasPersistedData) => void;
}) {
  const [ideas, setIdeas] = useState<BoldIdea[]>(initialData?.ideas ?? []);
  const [selectedIdeas, setSelectedIdeas] = useState<string[]>(initialData?.selectedIdeas ?? []);
  const [ideasLoading, setIdeasLoading] = useState(false);
  const [ideasError, setIdeasError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "assistant"; text: string }[]>(initialData?.chatHistory ?? []);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Build titan summary string for LLM context
  const titanSummary = titanData
    ? [
        `Beginning: ${titanData.beginning.filter(Boolean).join(" | ")}`,
        ...titanData.topics.map((t, i) => `Topic ${i + 1}: ${t.headline}`),
        `End: ${titanData.end.filter(Boolean).join(" | ")}`,
      ].filter((l) => !l.endsWith(": ")).join("\n")
    : undefined;

  // Build research summary string for LLM context
  const researchSummary = researchContext
    ? Object.entries(researchContext)
        .filter(([, v]) => v && !v.startsWith("Not covered"))
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n")
    : undefined;

  // Persist on every change
  useEffect(() => {
    onSaveData?.({ ideas, selectedIdeas, chatHistory });
  }, [ideas, selectedIdeas, chatHistory]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const loadIdeas = useCallback(async () => {
    setIdeasLoading(true);
    setIdeasError(null);
    try {
      const result = await callBoldIdeasAgent({
        pitchContext: pitchName ?? "",
        storycoasterSections: (storycoasterSections ?? []).filter((s) => s.polished).map((s) => ({ title: s.title, polished: s.polished })),
        titanSummary,
        researchSummary,
      });
      setIdeas(result);
    } catch {
      setIdeasError("Something went wrong generating ideas. Please try again.");
    } finally {
      setIdeasLoading(false);
    }
  }, [pitchName, storycoasterSections, titanSummary, researchSummary]);

  // Auto-load on first open if empty
  useEffect(() => {
    if (ideas.length === 0 && !ideasLoading) {
      loadIdeas();
    }
  }, []);

  const toggleIdea = (idea: string) => {
    setSelectedIdeas((prev) => prev.includes(idea) ? prev.filter((i) => i !== idea) : [...prev, idea]);
  };

  const sendChat = async () => {
    const msg = chatInput.trim();
    if (!msg || chatLoading) return;
    setChatInput("");
    setChatLoading(true);
    setChatError(null);
    const newHistory = [...chatHistory, { role: "user" as const, text: msg }];
    setChatHistory(newHistory);
    try {
      const reply = await callBoldIdeaChat({
        message: msg,
        pitchContext: pitchName,
        storycoasterSections: (storycoasterSections ?? []).filter((s) => s.polished).map((s) => ({ title: s.title, polished: s.polished })),
        titanSummary,
      });
      setChatHistory([...newHistory, { role: "assistant" as const, text: reply }]);
    } catch {
      setChatError("Something went wrong. Please try again.");
    } finally {
      setChatLoading(false);
    }
  };

  const IDEA_TYPE_COLORS: Record<string, string> = {
    "Theme": "#7c5cd8",
    "Cold open": "#e85d3a",
    "Metaphor": "#2d8f6f",
    "Memorable moment": "#d4860e",
    "Creative transition": "#2e6fbf",
    "Experience": "#c94f8a",
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-10 py-12">
        <StepLabel text="Act I · Bold Idea Generator" />
        <div className="max-w-[760px] mb-8">
          <h1 className="text-[48px] text-[#060606] tracking-[-1.2px] uppercase leading-[1.04] mb-3" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            Make it memorable.
          </h1>
          <p className="text-[16px] text-[rgba(6,6,6,0.55)] leading-relaxed">
            Bold, experiential ideas that give your pitch a distinctive edge. Generated from your full story — theme, cold open, metaphor, moments and more.
          </p>
        </div>

        <div className="grid grid-cols-[1fr_400px] gap-10 items-start">

          {/* Left — idea cards */}
          <div>
            <div className="flex items-center justify-between mb-5">
              <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.38)]">
                Generated ideas {selectedIdeas.length > 0 && <span className="text-[#4cc157]">· {selectedIdeas.length} selected</span>}
              </p>
              <button
                onClick={loadIdeas}
                disabled={ideasLoading}
                className="flex items-center gap-1.5 text-[12px] text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors disabled:opacity-40"
              >
                <RefreshCw size={11} className={ideasLoading ? "animate-spin" : ""} /> Regenerate all
              </button>
            </div>

            {ideasLoading && (
              <div className="flex items-center gap-3 py-10 justify-center border border-[rgba(6,6,6,0.08)] rounded-xl">
                <div className="w-2 h-2 rounded-full bg-[#fdc010] animate-pulse" />
                <p className="text-[13px] text-[rgba(6,6,6,0.5)]">Danny Fontaine is thinking…</p>
              </div>
            )}
            {ideasError && <p className="text-[13px] text-red-600 mb-4">{ideasError}</p>}

            {!ideasLoading && ideas.length > 0 && (
              <div className="space-y-3 mb-8">
                {ideas.map((item) => {
                  const color = IDEA_TYPE_COLORS[item.type] ?? "#060606";
                  const selected = selectedIdeas.includes(item.idea);
                  return (
                    <button
                      key={item.idea}
                      onClick={() => toggleIdea(item.idea)}
                      className={`w-full text-left flex items-start gap-4 p-5 rounded-xl border transition-all ${
                        selected ? "border-[#060606] bg-[rgba(6,6,6,0.02)]" : "border-[rgba(6,6,6,0.1)] hover:border-[rgba(6,6,6,0.25)]"
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${selected ? "bg-[#060606]" : "bg-[rgba(6,6,6,0.07)]"}`}>
                        {selected && <Check size={9} className="text-white" strokeWidth={3} />}
                      </div>
                      <div className="flex-1">
                        <span
                          className="inline-block font-bold text-[9px] tracking-[1.8px] uppercase px-2 py-0.5 rounded-full mb-2"
                          style={{ background: `${color}18`, color }}
                        >
                          {item.type}
                        </span>
                        <p className="text-[14px] text-[#060606] leading-relaxed">{item.idea}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-[rgba(6,6,6,0.08)] flex items-center gap-5">
              <PrimaryBtn onClick={onComplete}>Continue to Scripting →</PrimaryBtn>
              {onSkip && (
                <button onClick={onSkip} className="flex items-center gap-1.5 text-[12px] text-[rgba(6,6,6,0.35)] hover:text-[rgba(6,6,6,0.65)] transition-colors">
                  <SkipForward size={12} /> Skip for now
                </button>
              )}
            </div>
          </div>

          {/* Right — chat panel */}
          <div className="border border-[rgba(6,6,6,0.1)] rounded-2xl overflow-hidden flex flex-col" style={{ height: "600px" }}>
            <div className="px-5 py-4 border-b border-[rgba(6,6,6,0.08)] shrink-0">
              <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.38)]">Ask Danny</p>
              <p className="text-[12px] text-[rgba(6,6,6,0.4)] mt-0.5">Describe any part of your pitch and get one bold idea back.</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {chatHistory.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-[13px] text-[rgba(6,6,6,0.3)] leading-relaxed">
                    Try: "Our cold open needs to be bolder" or "How do I make the ask feel natural?"
                  </p>
                </div>
              )}
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] px-4 py-3 rounded-xl text-[13px] leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#060606] text-white rounded-br-sm"
                        : "bg-[rgba(6,6,6,0.05)] text-[#060606] rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-[rgba(6,6,6,0.05)] px-4 py-3 rounded-xl rounded-bl-sm flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#fdc010] animate-pulse" />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#fdc010] animate-pulse" style={{ animationDelay: "0.2s" }} />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#fdc010] animate-pulse" style={{ animationDelay: "0.4s" }} />
                  </div>
                </div>
              )}
              {chatError && <p className="text-[11px] text-red-500 text-center">{chatError}</p>}
              <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-[rgba(6,6,6,0.08)] shrink-0">
              <div className="flex items-end gap-2">
                <textarea
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(); } }}
                  placeholder="Describe a pitch element…"
                  rows={2}
                  className="flex-1 text-[13px] text-[#060606] placeholder-[rgba(6,6,6,0.25)] outline-none resize-none bg-transparent"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                />
                <button
                  onClick={sendChat}
                  disabled={!chatInput.trim() || chatLoading}
                  className="w-8 h-8 rounded-full bg-[#060606] flex items-center justify-center shrink-0 disabled:opacity-30 hover:bg-[rgba(6,6,6,0.8)] transition-colors mb-0.5"
                >
                  <ArrowRight size={13} className="text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ——— Stage 5: Refine ————————————————————————————————

function Stage5_Refine({ onComplete, onBack, onSkip, storycoasterSections, pitchName }: { onComplete: () => void; onBack: () => void; onSkip?: () => void; storycoasterSections?: StorySection[]; pitchName?: string }) {
  const [tab, setTab] = useState(0);
  const [script, setScript] = useState("Begin with the Cold Open as agreed. Introduce the team briefly — no more than 30 seconds each.\n\n[SECTION 1 — Topic 1]\nPresenter: TBC\nEstimated time: 8 minutes\n\nOpen with the point-of-view headline. Deliver the three subtopics in order. Pause before moving to evidence.\n\n[SECTION 2 — Topic 2]\nPresenter: TBC\nEstimated time: 8 minutes\n\n[SECTION 3 — Topic 3]\nPresenter: TBC\nEstimated time: 8 minutes\n\n[THE END]\nRecap: 2 minutes. Your Ask: 1 minute. Closing Story: 3 minutes.");
  const [copied, setCopied] = useState(false);

  // Bold Ideas tab removed — it is now a standalone Act I tool (Stage_BoldIdeas)
  const TABS = ["Scripting Your Pitch", "Pitch Decks", "Experiential Pitching"];

  const handleCopy = () => {
    navigator.clipboard.writeText(script).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-10 py-12">
        <StepLabel text="Stage 5 · Refine" />
        <div className="max-w-[760px] mb-8">
          <h1 className="text-[48px] text-[#060606] tracking-[-1.2px] uppercase leading-[1.04] mb-3" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            Refine the pitch.
          </h1>
          <p className="text-[16px] text-[rgba(6,6,6,0.55)] leading-relaxed">
            Turn your TITAN structure into a script, a deck and a memorable experience.
          </p>
        </div>

        <div className="flex items-center gap-0 border-b border-[rgba(6,6,6,0.08)] mb-10">
          {TABS.map((t, i) => (
            <button
              key={t}
              onClick={() => setTab(i)}
              className={`px-5 py-3 text-[12px] font-bold tracking-[0.3px] border-b-2 transition-colors whitespace-nowrap ${
                tab === i ? "border-[#060606] text-[#060606]" : "border-transparent text-[rgba(6,6,6,0.38)] hover:text-[#060606]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab 0 — Scripting */}
        {tab === 0 && (
          <div className="max-w-[760px]">
            <div className="flex items-center gap-3 mb-6">
              <ActionBtn onClick={handleCopy}><Copy size={13} /> {copied ? "Copied" : "Copy script"}</ActionBtn>
              <ActionBtn onClick={() => {}}><Download size={13} /> Download Word</ActionBtn>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-6">
              {[["Sections", "5"], ["Total words", "~1,200"], ["Speaking time", "~28 min"]].map(([label, val]) => (
                <div key={label} className="border border-[rgba(6,6,6,0.1)] rounded-xl p-4">
                  <p className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-1">{label}</p>
                  <p className="text-[24px] tracking-[-0.5px] text-[#060606]" style={{ fontFamily: "'Archivo Black', sans-serif" }}>{val}</p>
                </div>
              ))}
            </div>
            <div className="border border-[rgba(6,6,6,0.08)] rounded-xl p-8">
              <textarea
                value={script}
                onChange={(e) => setScript(e.target.value)}
                className="w-full text-[15px] leading-[1.85] text-[#060606] resize-none bg-transparent outline-none min-h-[420px]"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>
            <div className="mt-8">
              <PrimaryBtn onClick={() => setTab(1)}>Continue to Pitch Decks →</PrimaryBtn>
            </div>
          </div>
        )}

        {/* Tab 1 — Pitch Decks */}
        {tab === 1 && (
          <div className="max-w-[640px]">
            <div className="border-l-2 border-[#fdc010] pl-5 mb-8">
              <p className="text-[15px] text-[rgba(6,6,6,0.65)] leading-relaxed">
                Build the deck only after the Storycoaster, TITAN and script have been developed. The deck supports the pitch. It is not the pitch itself.
              </p>
            </div>
            <div className="space-y-4 mb-8">
              {["Structure", "Slide headlines", "Evidence slides", "Appendix"].map((section) => (
                <div key={section} className="border border-[rgba(6,6,6,0.1)] rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-[14px] text-[#060606]">{section}</p>
                    <span className="text-[11px] text-[rgba(6,6,6,0.35)] font-medium">Ready to build</span>
                  </div>
                </div>
              ))}
            </div>
            <PrimaryBtn onClick={() => setTab(2)}>Continue to Experiential Pitching →</PrimaryBtn>
          </div>
        )}

        {/* Tab 2 — Experiential */}
        {tab === 2 && (
          <div className="max-w-[640px]">
            <p className="text-[14px] text-[rgba(6,6,6,0.55)] mb-6">
              Develop meaningful experiences that support the story and proposition. Every suggestion must explain why it supports the pitch.
            </p>
            <div className="grid grid-cols-2 gap-4 mb-8">
              {["Demonstration", "Prototype or prop", "Audience participation", "Video or audio", "Physical environment", "Technology", "Use of the five senses"].map((type) => (
                <div key={type} className="border border-[rgba(6,6,6,0.1)] rounded-xl p-4">
                  <p className="font-medium text-[13px] text-[#060606] mb-2">{type}</p>
                  <textarea
                    rows={2}
                    placeholder="Describe your idea and why it supports the pitch…"
                    className="w-full text-[12px] text-[rgba(6,6,6,0.6)] placeholder-[rgba(6,6,6,0.2)] outline-none resize-none bg-transparent border-t border-[rgba(6,6,6,0.08)] pt-2 mt-1"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center gap-5">
              <PrimaryBtn onClick={onComplete}>Continue to Finalise →</PrimaryBtn>
              {onSkip && (
                <button onClick={onSkip} className="flex items-center gap-1.5 text-[12px] text-[rgba(6,6,6,0.35)] hover:text-[rgba(6,6,6,0.65)] transition-colors">
                  <SkipForward size={12} /> Skip for now
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ——— Pitch Analyser ——————————————————————————————————
// Uploads a recorded pitch video to the AI coaching backend and
// displays structured feedback: transcript, coaching notes, flag count.
// API URL is configured via VITE_PITCH_ANALYZER_URL env var so it works
// with ngrok locally and a real server URL in production.

const PITCH_ANALYZER_URL = import.meta.env.VITE_PITCH_ANALYZER_URL as string | undefined;

interface AnalysisResult {
  coaching: string;
  transcript: string;
  flag_count: number;
}

function PitchAnalyser() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  if (!PITCH_ANALYZER_URL) {
    return (
      <div className="border border-dashed border-[rgba(6,6,6,0.15)] rounded-xl p-6 mb-8 text-center">
        <p className="text-[13px] text-[rgba(6,6,6,0.4)] mb-1">Pitch Analyser not configured</p>
        <p className="text-[11px] text-[rgba(6,6,6,0.3)]">Set <code className="bg-[rgba(6,6,6,0.06)] px-1 rounded">VITE_PITCH_ANALYZER_URL</code> to enable AI coaching feedback.</p>
      </div>
    );
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setLoading(true);
    setError(null);
    setResult(null);

    const form = new FormData();
    form.append("video", file);

    try {
      const res = await fetch(`${PITCH_ANALYZER_URL}/analyze`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: "Analysis failed" }));
        throw new Error(err.detail || "Analysis failed");
      }
      const data = await res.json() as AnalysisResult;
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3">
        <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.38)]">Pitch Analyser</p>
        <span className="text-[10px] font-medium text-[rgba(6,6,6,0.3)] bg-[rgba(6,6,6,0.05)] px-2 py-0.5 rounded-full">AI coaching</span>
      </div>
      <p className="text-[13px] text-[rgba(6,6,6,0.5)] mb-4 leading-relaxed">
        Record your pitch, upload the video and get instant AI coaching feedback — transcript, issues flagged and suggestions.
      </p>

      {/* Upload zone */}
      <label className={`flex items-center gap-3 border rounded-xl px-5 py-4 cursor-pointer transition-all mb-4 ${
        loading
          ? "border-[rgba(6,6,6,0.1)] bg-[rgba(6,6,6,0.02)] cursor-not-allowed"
          : "border-[rgba(6,6,6,0.15)] hover:border-[rgba(6,6,6,0.3)] hover:bg-[rgba(6,6,6,0.01)]"
      }`}>
        <input
          type="file"
          accept="video/*"
          className="hidden"
          disabled={loading}
          onChange={handleUpload}
        />
        <Upload size={16} className="text-[rgba(6,6,6,0.35)] shrink-0" />
        <div>
          <p className="text-[13px] font-medium text-[#060606]">
            {loading ? "Analysing…" : fileName ? fileName : "Upload pitch recording"}
          </p>
          <p className="text-[11px] text-[rgba(6,6,6,0.35)]">
            {loading ? "Takes 20–30 seconds" : "MP4, MOV or M4V — max 500 MB"}
          </p>
        </div>
        {loading && (
          <div className="ml-auto w-4 h-4 rounded-full border-2 border-[rgba(6,6,6,0.15)] border-t-[#fdc010] animate-spin shrink-0" />
        )}
      </label>

      {/* Error */}
      {error && (
        <div className="border border-red-200 bg-red-50 rounded-xl px-4 py-3 mb-4">
          <p className="text-[13px] text-red-700">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="border border-[rgba(6,6,6,0.1)] rounded-xl overflow-hidden">
          {/* Header strip */}
          <div className="bg-[rgba(6,6,6,0.03)] px-5 py-3 border-b border-[rgba(6,6,6,0.08)] flex items-center justify-between">
            <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)]">Analysis complete</p>
            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
              result.flag_count === 0
                ? "bg-[rgba(76,193,87,0.12)] text-[#2d7a38]"
                : result.flag_count <= 3
                  ? "bg-[rgba(253,192,16,0.15)] text-[#7a5c00]"
                  : "bg-[rgba(245,49,49,0.1)] text-[#c02020]"
            }`}>
              {result.flag_count} issue{result.flag_count !== 1 ? "s" : ""} flagged
            </span>
          </div>

          {/* Coaching */}
          <div className="px-5 py-4 border-b border-[rgba(6,6,6,0.06)]">
            <p className="font-bold text-[10px] tracking-[1.5px] uppercase text-[rgba(6,6,6,0.35)] mb-2">Coaching feedback</p>
            <p className="text-[14px] text-[#060606] leading-relaxed whitespace-pre-wrap">{result.coaching}</p>
          </div>

          {/* Transcript */}
          <div className="px-5 py-4">
            <p className="font-bold text-[10px] tracking-[1.5px] uppercase text-[rgba(6,6,6,0.35)] mb-2">Transcript</p>
            <p className="text-[13px] text-[rgba(6,6,6,0.6)] leading-relaxed">{result.transcript}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ——— Stage 6: Finalise ———————————————————————————————

function Stage6_Finalise({ onComplete, onBack, onSkip }: { onComplete: () => void; onBack: () => void; onSkip?: () => void }) {
  const [sub, setSub] = useState<"preparing" | "pitch" | "post">("preparing");
  const [outcomeText, setOutcomeText] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [lessonText, setLessonText] = useState("");
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});

  const PREPARING_ITEMS = [
    "Final presenter roles confirmed",
    "Team responsibilities assigned",
    "Full rehearsal completed",
    "Timings confirmed per section",
    "Segues and handovers practised",
    "Technology checked and backed up",
    "Q&A preparation done",
    "Red Team challenge completed",
    "Readiness checklist signed off",
    "Team confidence prepared",
  ];

  const toggleCheck = (item: string) => setChecklist((prev) => ({ ...prev, [item]: !prev[item] }));
  const checkedCount = Object.values(checklist).filter(Boolean).length;

  const SUBS = ["Preparing to Pitch", "The Pitch", "Post-Pitch"] as const;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-[1400px] mx-auto px-10 py-12">
        <StepLabel text="Stage 6 · Finalise" />
        <div className="max-w-[760px] mb-8">
          <h1 className="text-[48px] text-[#060606] tracking-[-1.2px] uppercase leading-[1.04] mb-3" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            Finalise.
          </h1>
          <p className="text-[16px] text-[rgba(6,6,6,0.55)] leading-relaxed">
            Prepare the team, support the delivery and capture what you learn.
          </p>
        </div>

        <div className="flex items-center gap-0 border-b border-[rgba(6,6,6,0.08)] mb-10">
          {SUBS.map((s, i) => {
            const key = ["preparing", "pitch", "post"][i] as typeof sub;
            return (
              <button key={s} onClick={() => setSub(key)}
                className={`px-5 py-3 text-[12px] font-bold tracking-[0.3px] border-b-2 transition-colors ${sub === key ? "border-[#060606] text-[#060606]" : "border-transparent text-[rgba(6,6,6,0.38)] hover:text-[#060606]"}`}>
                {s}
              </button>
            );
          })}
        </div>

        {sub === "preparing" && (
          <div className="max-w-[600px]">
            <div className="flex items-center justify-between mb-6">
              <p className="text-[14px] font-medium text-[rgba(6,6,6,0.5)]">{checkedCount} of {PREPARING_ITEMS.length} complete</p>
              <div className="h-1.5 w-48 bg-[rgba(6,6,6,0.07)] rounded-full overflow-hidden">
                <div className="h-full bg-[#4cc157] rounded-full transition-all duration-300" style={{ width: `${(checkedCount / PREPARING_ITEMS.length) * 100}%` }} />
              </div>
            </div>
            <div className="space-y-2 mb-10">
              {PREPARING_ITEMS.map((item) => (
                <button key={item} onClick={() => toggleCheck(item)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${checklist[item] ? "border-[rgba(6,6,6,0.15)] bg-[rgba(6,6,6,0.02)]" : "border-[rgba(6,6,6,0.1)] hover:border-[rgba(6,6,6,0.2)]"}`}>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${checklist[item] ? "bg-[#4cc157] border-[#4cc157]" : "border-[rgba(6,6,6,0.2)]"}`}>
                    {checklist[item] && <Check size={9} className="text-white" strokeWidth={3} />}
                  </div>
                  <p className={`text-[14px] transition-colors ${checklist[item] ? "text-[rgba(6,6,6,0.4)] line-through" : "text-[#060606]"}`}>{item}</p>
                </button>
              ))}
            </div>
            <PrimaryBtn onClick={() => setSub("pitch")}>Continue to The Pitch →</PrimaryBtn>
          </div>
        )}

        {sub === "pitch" && (
          <div className="max-w-[640px]">
            <p className="text-[14px] text-[rgba(6,6,6,0.5)] mb-8">
              Your presentation-day view. No new content at this stage — this is your reference.
            </p>
            <div className="space-y-4 mb-10">
              {[
                { label: "Pitch structure", value: "Beginning · 3 topics · End" },
                { label: "Presenter order", value: "To be confirmed in rehearsal" },
                { label: "Estimated total time", value: "~45 minutes including Q&A" },
                { label: "Your Ask", value: "Complete in TITAN before the pitch" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-start justify-between border border-[rgba(6,6,6,0.08)] rounded-xl p-5">
                  <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)]">{label}</p>
                  <p className="text-[14px] text-[rgba(6,6,6,0.65)] text-right max-w-[280px]">{value}</p>
                </div>
              ))}
            </div>
            <div className="p-5 bg-[rgba(253,192,16,0.08)] border border-[rgba(253,192,16,0.25)] rounded-xl mb-10">
              <p className="text-[13px] text-[rgba(6,6,6,0.6)]">
                <span className="font-semibold text-[#060606]">Last-minute preparation:</span> Arrive early. Walk the room. Brief the team on any changes. Trust your preparation.
              </p>
            </div>

            {/* ── Pitch Analyser ── */}
            <PitchAnalyser />

            <PrimaryBtn onClick={() => setSub("post")}>Continue to Post-Pitch →</PrimaryBtn>
          </div>
        )}

        {sub === "post" && (
          <div className="max-w-[640px]">
            <p className="text-[14px] text-[rgba(6,6,6,0.5)] mb-8">
              Capture what happened and what comes next. Any contribution to shared resources requires your explicit approval.
            </p>
            <div className="space-y-5 mb-10">
              {[
                { label: "Outcome", placeholder: "Win, loss, shortlisted, pending…", val: outcomeText, set: setOutcomeText, rows: 2 },
                { label: "The most important lesson", placeholder: "What would you do differently?", val: lessonText, set: setLessonText, rows: 3 },
                { label: "Audience questions and feedback", placeholder: "Note the questions that surprised you, challenged you or revealed something important.", val: feedbackText, set: setFeedbackText, rows: 4 },
              ].map(({ label, placeholder, val, set, rows }) => (
                <div key={label}>
                  <label className="block font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)] mb-2">{label}</label>
                  <textarea
                    value={val}
                    onChange={(e) => set(e.target.value)}
                    placeholder={placeholder}
                    rows={rows}
                    className="w-full border border-[rgba(6,6,6,0.12)] rounded-lg px-4 py-3 text-[14px] text-[#060606] placeholder-[rgba(6,6,6,0.22)] outline-none focus:border-[#060606] transition-colors resize-none"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                  />
                </div>
              ))}
              <div>
                <label className="block font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)] mb-2">Follow-up actions</label>
                <div className="border border-[rgba(6,6,6,0.12)] rounded-lg p-3 space-y-2">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="grid grid-cols-[1fr_160px_120px] gap-3 items-center">
                      <input type="text" placeholder={`Action ${n}`} className="text-[13px] text-[#060606] placeholder-[rgba(6,6,6,0.2)] outline-none bg-transparent" style={{ fontFamily: "'Inter', sans-serif" }} />
                      <input type="text" placeholder="Owner" className="text-[13px] text-[rgba(6,6,6,0.5)] placeholder-[rgba(6,6,6,0.2)] outline-none bg-transparent" style={{ fontFamily: "'Inter', sans-serif" }} />
                      <input type="text" placeholder="Deadline" className="text-[13px] text-[rgba(6,6,6,0.5)] placeholder-[rgba(6,6,6,0.2)] outline-none bg-transparent" style={{ fontFamily: "'Inter', sans-serif" }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-5 border-t border-[rgba(6,6,6,0.08)] pt-8">
              <PrimaryBtn onClick={onComplete}>Save and complete →</PrimaryBtn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ——— Landing Page ————————————————————————————————————

function LandingHeader({ onGetStarted, onMethodology }: { onGetStarted: () => void; onMethodology: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`w-full sticky top-0 z-30 transition-all duration-300 ${scrolled ? "bg-white border-b border-[rgba(6,6,6,0.08)] shadow-[0_1px_8px_rgba(6,6,6,0.05)]" : "bg-white border-b border-transparent"}`}>
      <div className="max-w-[1280px] mx-auto px-8 h-[72px] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex gap-[2px]">
            {(["#060606", "#fdc010", "#4cc157", "#f53131", "#00aeee"] as const).map((c) => (
              <div key={c} className="w-2 h-6" style={{ background: c }} />
            ))}
          </div>
          <span className="text-[20px] text-[#060606] tracking-[-0.4px]" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            PITCH
          </span>
          <span className="hidden sm:block pl-2 ml-1 border-l border-[rgba(6,6,6,0.12)] font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)]">
            Pursuit Platform
          </span>
        </div>
        <nav className="hidden md:flex items-center gap-8">
          <button onClick={onMethodology} className="font-medium text-[13px] text-[rgba(6,6,6,0.55)] hover:text-[#060606] transition-colors">Methodology</button>
          <button className="font-medium text-[13px] text-[rgba(6,6,6,0.55)] hover:text-[#060606] transition-colors">The Flow</button>
          <button className="font-medium text-[13px] text-[rgba(6,6,6,0.55)] hover:text-[#060606] transition-colors">AI Strategist</button>
        </nav>
        <button
          onClick={onGetStarted}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#060606] text-white text-[13px] font-semibold hover:bg-[#2a2a2a] transition-colors"
        >
          Get started
        </button>
      </div>
    </header>
  );
}

function LandingPage({ onGetStarted, onMethodology }: { onGetStarted: () => void; onMethodology: () => void }) {
  return (
    <div className="bg-[#060606] min-h-screen flex flex-col" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* ── Nav ── */}
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-3">
          <div className="flex gap-[2px]">
            {(["#060606", "#fdc010", "#4cc157", "#f53131", "#00aeee"] as const).map((c) => (
              <div key={c} className="w-1 h-4" style={{ background: c }} />
            ))}
          </div>
          <span className="text-[15px] text-white tracking-[-0.2px]" style={{ fontFamily: "'Archivo Black', sans-serif" }}>PITCH</span>
        </div>
        <button
          onClick={onMethodology}
          className="text-[13px] font-medium text-[rgba(255,255,255,0.5)] hover:text-white transition-colors"
        >
          Methodology
        </button>
      </header>

      {/* ── Hero image ── */}
      <div className="relative w-full" style={{ aspectRatio: "16/7" }}>
        <img
          src={heroImage}
          alt="Speaker in action"
          className="w-full h-full object-cover"
          style={{ objectPosition: "50% 40%" }}
        />
        {/* bottom fade into page bg */}
        <div
          className="absolute bottom-0 left-0 right-0 h-32"
          style={{ background: "linear-gradient(to bottom, transparent, #060606)" }}
        />
      </div>

      {/* ── Content ── */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-16 -mt-8 relative z-10">
        <p className="font-bold text-[10px] tracking-[3px] uppercase text-[rgba(255,255,255,0.3)] mb-6">
          Based on Danny Fontaine&apos;s PITCH
        </p>
        <h1
          className="text-[52px] sm:text-[68px] lg:text-[82px] text-white tracking-[-2.5px] uppercase leading-[1.0] mb-8 max-w-[820px]"
          style={{ fontFamily: "'Archivo Black', sans-serif" }}
        >
          Walk into the room<br />
          <span style={{ color: "#fdc010" }}>ready.</span>
        </h1>
        <p className="text-[17px] text-[rgba(255,255,255,0.45)] leading-relaxed max-w-[460px] mb-12">
          A guided toolkit for building stronger stories, sharper pitches and more confident delivery.
        </p>
        <button
          onClick={onGetStarted}
          className="flex items-center gap-3 px-10 py-4 rounded-full text-[15px] font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{ background: "#fdc010", color: "#060606" }}
        >
          Start a pitch <ArrowRight size={15} />
        </button>
      </div>

      {/* ── Footer ── */}
      <footer className="text-center pb-8 pt-4">
        <p className="text-[11px] text-[rgba(255,255,255,0.18)]">Based on Danny Fontaine&apos;s PITCH</p>
      </footer>
    </div>
  );
}

// ——— Methodology Page ——————————————————————————————

function MethodologyPage({ onGetStarted, onBack }: { onGetStarted: () => void; onBack: () => void }) {
  const acts = [
    {
      label: "Formulate",
      chapters: [
        "Pitching Principles",
        "To Pitch or Not to Pitch",
        "The Right Leader and the Right Team",
        "Research Everything",
        "Emotion First, Information Second",
        "Storytelling",
        "The Storycoaster",
        "TITAN",
      ],
    },
    {
      label: "Refine",
      chapters: [
        "Scripting Your Pitch",
        "Creative Ideas and Finding Your Theme",
        "Pitch Decks",
        "Experiential Pitching",
      ],
    },
    {
      label: "Finalise",
      chapters: [
        "Preparing to Pitch",
        "The Pitch",
        "Post-Pitch",
      ],
    },
  ];

  const frameworks = [
    {
      label: "To Pitch or Not to Pitch",
      desc: "A qualification lens for deciding whether to pursue the opportunity. Twelve questions across two groups — About the Audience and About You — help teams assess readiness before investing significant time.",
    },
    {
      label: "The Storycoaster",
      desc: "A storytelling framework that structures the emotional journey of the pitch.",
      items: ["Why Now", "A Vision of the Future", "Obstacles", "The Big Idea", "Dependencies", "Secret Sauce"],
    },
    {
      label: "TITAN",
      desc: '"Three Is The Awesomest Number" — a way to structure the complete pitch into a strong beginning, middle and end. Three topics. Three subtopics per topic. Every section organised around the power of three.',
    },
  ];

  const philosophy = [
    "A pitch is more than a deck",
    "Emotion matters as much as information",
    "Preparation is what separates the best from the rest",
    "Creativity can be practical and purposeful",
    "The goal is not just to present, but to persuade",
  ];

  return (
    <div className="bg-white min-h-screen" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <header className="w-full sticky top-0 z-30 bg-white border-b border-[rgba(6,6,6,0.08)]">
        <div className="max-w-[1280px] mx-auto px-8 h-[72px] flex items-center justify-between">
          <button onClick={onBack} className="flex items-center gap-2 text-[13px] font-medium text-[rgba(6,6,6,0.45)] hover:text-[#060606] transition-colors">
            <ArrowLeft size={13} /> Back
          </button>
          <div className="flex items-center gap-3">
            <div className="flex gap-[2px]">
              {(["#060606", "#fdc010", "#4cc157", "#f53131", "#00aeee"] as const).map((c) => (
                <div key={c} className="w-2 h-5" style={{ background: c }} />
              ))}
            </div>
            <span className="text-[18px] text-[#060606] tracking-[-0.3px]" style={{ fontFamily: "'Archivo Black', sans-serif" }}>PITCH</span>
          </div>
          <button
            onClick={onGetStarted}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#060606] text-white text-[13px] font-semibold hover:bg-[#2a2a2a] transition-colors"
          >
            Get started
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="py-24 bg-[#f7f5f1]">
        <div className="max-w-[1280px] mx-auto px-8">
          <p className="font-bold text-[11px] tracking-[2.5px] uppercase text-[rgba(6,6,6,0.35)] mb-5">From the book</p>
          <h1 className="text-[60px] text-[#060606] tracking-[-1.8px] uppercase leading-[1.03] mb-6" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            The methodology<br />behind PITCH
          </h1>
          <p className="text-[18px] text-[rgba(6,6,6,0.6)] leading-relaxed max-w-[600px]">
            A practical framework for shaping stronger stories, more compelling pitches and better client experiences.
          </p>
        </div>
      </section>

      {/* Three Acts */}
      <section className="py-20 bg-white">
        <div className="max-w-[1280px] mx-auto px-8">
          <p className="font-bold text-[11px] tracking-[2.5px] uppercase text-[rgba(6,6,6,0.35)] mb-10">Structure</p>
          <div className="grid md:grid-cols-3 gap-6">
            {acts.map((act, ai) => (
              <div key={act.label} className="border border-[rgba(6,6,6,0.09)] rounded-2xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-7 h-7 rounded-full bg-[#060606] flex items-center justify-center">
                    <span className="text-[10px] font-bold text-white">{["I", "II", "III"][ai]}</span>
                  </div>
                  <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)]">{act.label}</p>
                </div>
                <ul className="space-y-2.5">
                  {act.chapters.map((ch) => (
                    <li key={ch} className="flex items-start gap-2.5">
                      <div className="w-1 h-1 rounded-full bg-[#fdc010] mt-[7px] shrink-0" />
                      <span className="text-[14px] text-[#060606]">{ch}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Frameworks */}
      <section className="py-20 bg-[#f7f5f1]">
        <div className="max-w-[1280px] mx-auto px-8">
          <p className="font-bold text-[11px] tracking-[2.5px] uppercase text-[rgba(6,6,6,0.35)] mb-4">Key frameworks</p>
          <h2 className="text-[38px] text-[#060606] tracking-[-0.8px] uppercase leading-[1.05] mb-14" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            The tools inside the platform
          </h2>
          <div className="space-y-6">
            {frameworks.map((f) => (
              <div key={f.label} className="bg-white rounded-2xl p-8 border border-[rgba(6,6,6,0.06)]">
                <div className="flex items-start gap-5">
                  <div className="w-1 h-12 bg-[#fdc010] rounded-full shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="text-[20px] font-bold text-[#060606] mb-3">{f.label}</h3>
                    <p className="text-[15px] text-[rgba(6,6,6,0.55)] leading-relaxed mb-4">{f.desc}</p>
                    {f.items && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {f.items.map((item, i) => (
                          <div key={item} className="flex items-center gap-2 text-[13px] font-medium text-[#060606]">
                            <span className="text-[10px] font-bold text-[rgba(6,6,6,0.3)]">0{i + 1}</span>
                            {item}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why it matters */}
      <section className="py-20 bg-[#060606] text-white">
        <div className="max-w-[1280px] mx-auto px-8">
          <p className="font-bold text-[11px] tracking-[2.5px] uppercase text-[rgba(255,255,255,0.3)] mb-4">The philosophy</p>
          <h2 className="text-[38px] text-white tracking-[-0.8px] uppercase leading-[1.05] mb-12" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            Why this matters
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {philosophy.map((item, i) => (
              <div key={i} className="flex items-start gap-4 bg-[rgba(255,255,255,0.05)] rounded-xl p-6">
                <div className="w-1.5 h-1.5 rounded-full bg-[#fdc010] mt-2 shrink-0" />
                <p className="text-[15px] text-[rgba(255,255,255,0.75)] leading-snug">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-white border-t border-[rgba(6,6,6,0.07)]">
        <div className="max-w-[600px] mx-auto px-8 text-center">
          <h2 className="text-[40px] text-[#060606] tracking-[-1px] uppercase leading-[1.06] mb-6" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            Ready to put it into practice?
          </h2>
          <p className="text-[16px] text-[rgba(6,6,6,0.5)] mb-10">Start your guided pitch journey in the PITCH Pursuit Platform.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onGetStarted}
              className="flex items-center gap-2 px-8 py-4 rounded-full bg-[#060606] text-white text-[15px] font-semibold hover:bg-[#2a2a2a] transition-colors"
            >
              Get started <ArrowRight size={15} />
            </button>
            <button
              onClick={onBack}
              className="flex items-center gap-2 px-8 py-4 rounded-full border border-[rgba(6,6,6,0.15)] text-[#060606] text-[15px] font-medium hover:border-[rgba(6,6,6,0.3)] transition-colors"
            >
              Back to home
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

// ——— Toolkit Overview ————————————————————————————————

function ToolkitOverview({
  projectName,
  projectClient,
  toolStatuses,
  videoWatched,
  onOpenTool,
  onWatchVideo,
  onMarkComplete,
}: {
  projectName: string;
  projectClient: string;
  toolStatuses: Record<string, ToolStatus>;
  videoWatched: Record<string, boolean>;
  onOpenTool: (id: ToolId) => void;
  onWatchVideo: (id: string) => void;
  onMarkComplete: (id: ToolId) => void;
}) {
  const [actFilter, setActFilter] = useState<"all" | "I" | "II" | "III">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | ToolStatus>("all");
  const [search, setSearch] = useState("");
  const [videoModal, setVideoModal] = useState<string | null>(null);
  const [introWatched, setIntroWatched] = useState(videoWatched["intro"] ?? false);
  const [recommendation, setRecommendation] = useState(true);
  const [cardMenuOpen, setCardMenuOpen] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState(false);
  const [localTitle, setLocalTitle] = useState(projectName);
  const [showStrengthPanel, setShowStrengthPanel] = useState(false);

  // Story Strength logic — 5-tier badge system
  type StrengthLevel = "not-assessed" | "iron" | "bronze" | "silver" | "gold" | "platinum";
  const storyTools = ["storycoaster", "titan", "research", "emotion", "storytelling", "bold-ideas"];
  const storyCompleted = storyTools.filter((id) => toolStatuses[id] === "complete").length;
  const strengthLevel: StrengthLevel =
    storyCompleted === 0 ? "not-assessed" :
    storyCompleted === 1 ? "iron" :
    storyCompleted === 2 ? "bronze" :
    storyCompleted === 3 ? "silver" :
    storyCompleted <= 5 ? "gold" :
    "platinum";

  type StrengthConfig = { label: string; summary: string; ringColor: string; fillTop: string; fillBot: string; textColor: string; bg: string; border: string };
  const strengthConfig: Record<StrengthLevel, StrengthConfig> = {
    "not-assessed": { label: "Not assessed yet",  summary: "Complete or upload more story content to receive an assessment.", ringColor: "rgba(6,6,6,0.15)", fillTop: "rgba(6,6,6,0.06)", fillBot: "rgba(6,6,6,0.03)", textColor: "rgba(6,6,6,0.3)",  bg: "rgba(6,6,6,0.02)",          border: "rgba(6,6,6,0.08)" },
    iron:           { label: "Iron",              summary: "The story is beginning to form. Keep building the foundations.", ringColor: "#8a9099",            fillTop: "#b0b8c1",            fillBot: "#6c7580",            textColor: "#4a5260",           bg: "rgba(138,144,153,0.08)",     border: "rgba(138,144,153,0.3)" },
    bronze:         { label: "Bronze",            summary: "A clearer shape is emerging. Add emotional depth and audience insight.", ringColor: "#cd7f32",     fillTop: "#e8a96a",            fillBot: "#a0622a",            textColor: "#7a4a1e",           bg: "rgba(205,127,50,0.08)",      border: "rgba(205,127,50,0.35)" },
    silver:         { label: "Silver",            summary: "The story is clear and logically structured. Add more tension and urgency.", ringColor: "#9aa5b4", fillTop: "#c8d4de",            fillBot: "#7a8fa0",            textColor: "#3a4f60",           bg: "rgba(154,165,180,0.08)",     border: "rgba(154,165,180,0.35)" },
    gold:           { label: "Gold",              summary: "Strong urgency and compelling narrative. Add evidence and differentiation.", ringColor: "#fdc010",  fillTop: "#ffe066",            fillBot: "#c99600",            textColor: "#7a5c00",           bg: "rgba(253,192,16,0.08)",      border: "rgba(253,192,16,0.4)" },
    platinum:       { label: "Platinum",          summary: "Distinctive, memorable and ready to be brought to life.", ringColor: "#76e0c2",              fillTop: "#b2f0e0",            fillBot: "#3abf9a",            textColor: "#1a6b54",           bg: "rgba(118,224,194,0.08)",     border: "rgba(118,224,194,0.4)" },
  };
  const strength = strengthConfig[strengthLevel];

  // Inline badge SVG component
  const StrengthBadge = ({ level, size = 56 }: { level: StrengthLevel; size?: number }) => {
    const cfg = strengthConfig[level];
    const isUnassessed = level === "not-assessed";
    const r = size * 0.44;
    const cx = size / 2;
    const cy = size / 2;
    // Hexagon points
    const pts = Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 180) * (60 * i - 90);
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    });
    const hexPath = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ") + " Z";
    const innerR = r * 0.72;
    const innerPts = Array.from({ length: 6 }, (_, i) => {
      const angle = (Math.PI / 180) * (60 * i - 90);
      return [cx + innerR * Math.cos(angle), cy + innerR * Math.sin(angle)];
    });
    const innerHex = innerPts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ") + " Z";
    const gradId = `sg-${level}`;
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" style={{ opacity: isUnassessed ? 0.45 : 1 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={cfg.fillTop} />
            <stop offset="100%" stopColor={cfg.fillBot} />
          </linearGradient>
        </defs>
        {/* outer hex fill */}
        <path d={hexPath} fill={`url(#${gradId})`} />
        {/* outer hex ring */}
        <path d={hexPath} fill="none" stroke={cfg.ringColor} strokeWidth={size * 0.04} />
        {/* inner hex cutout */}
        <path d={innerHex} fill="white" fillOpacity={isUnassessed ? 0.6 : 0.85} />
        {/* centre dot */}
        <circle cx={cx} cy={cy} r={size * 0.09} fill={cfg.ringColor} fillOpacity={isUnassessed ? 0.4 : 0.9} />
      </svg>
    );
  };

  // Exclude "not-needed" tools from progress
  const activeTools = TOOLS.filter((t) => toolStatuses[t.id] !== "not-needed");
  const completed = activeTools.filter((t) => toolStatuses[t.id] === "complete").length;
  const inProgress = activeTools.filter((t) => toolStatuses[t.id] === "in-progress").length;
  const notStarted = activeTools.filter((t) => !toolStatuses[t.id] || toolStatuses[t.id] === "not-started").length;
  const progressPct = activeTools.length > 0 ? (completed / activeTools.length) * 100 : 0;

  const filtered = TOOLS.filter((t) => {
    if (actFilter !== "all" && t.act !== actFilter) return false;
    if (statusFilter !== "all") {
      const s = toolStatuses[t.id] ?? "not-started";
      if (s !== statusFilter) return false;
    }
    if (search && !t.name.toLowerCase().includes(search.toLowerCase()) && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const getStatus = (id: string): ToolStatus => toolStatuses[id] ?? "not-started";

  const statusDot = (status: ToolStatus) => {
    if (status === "complete") return <span className="flex items-center gap-1 text-[11px] font-semibold text-[#4cc157]"><Check size={10} strokeWidth={3} /> Complete</span>;
    if (status === "in-progress") return <span className="flex items-center gap-1.5 text-[11px] font-medium text-[rgba(6,6,6,0.65)]"><div className="w-2 h-2 rounded-full bg-[#fdc010]" /> In progress</span>;
    if (status === "not-needed") return <span className="flex items-center gap-1.5 text-[11px] font-medium text-[rgba(6,6,6,0.35)]"><div className="w-2 h-2 rounded-full border border-[rgba(6,6,6,0.3)]" /> Not needed</span>;
    return <span className="flex items-center gap-1.5 text-[11px] font-medium text-[rgba(6,6,6,0.3)]"><div className="w-2 h-2 rounded-full bg-[rgba(6,6,6,0.12)]" /> Not started</span>;
  };

  const primaryAction = (id: ToolId): string => {
    const s = getStatus(id);
    if (s === "complete") return "Review";
    if (s === "in-progress") return "Continue";
    if (s === "not-needed") return "Open";
    return "Start";
  };

  return (
    <div className="min-h-screen bg-[#f7f5f1]" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Video modal */}
      {videoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,6,6,0.6)]" onClick={() => setVideoModal(null)}>
          <div className="bg-white rounded-2xl overflow-hidden w-full max-w-[680px] mx-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="aspect-video bg-[#060606] relative">
              {videoModal === "intro" ? (
                <video
                  key="intro-video"
                  src={PITCH_INTRO_VIDEO}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-white/15 flex items-center justify-center">
                    <Play size={22} className="text-white ml-1" />
                  </div>
                </div>
              )}
            </div>
            <div className="p-6 flex items-start justify-between">
              <div>
                <p className="text-[11px] font-bold tracking-[1.5px] uppercase text-[rgba(6,6,6,0.35)] mb-1">
                  {videoModal === "intro" ? "Introduction" : TOOLS.find((t) => t.id === videoModal)?.actLabel}
                </p>
                <h3 className="text-[18px] font-bold text-[#060606]">
                  {videoModal === "intro" ? "How PITCH works" : `How to use: ${TOOLS.find((t) => t.id === videoModal)?.name}`}
                </h3>
              </div>
              <button onClick={() => setVideoModal(null)} className="text-[rgba(6,6,6,0.3)] hover:text-[#060606] mt-1"><X size={18} /></button>
            </div>
          </div>
        </div>
      )}

      {/* Story Strength side panel */}
      {showStrengthPanel && (
        <div className="fixed inset-0 z-50 flex justify-end" onClick={() => setShowStrengthPanel(false)}>
          <div className="absolute inset-0 bg-[rgba(6,6,6,0.35)]" />
          <div className="relative w-full max-w-[420px] bg-white h-full overflow-y-auto shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="p-8 border-b border-[rgba(6,6,6,0.08)] flex items-start justify-between shrink-0">
              <div>
                <p className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-2">AI Assessment</p>
                <h2 className="text-[22px] font-bold text-[#060606] tracking-[-0.4px]" style={{ fontFamily: "'Archivo Black', sans-serif" }}>Your Story Strength</h2>
              </div>
              <button onClick={() => setShowStrengthPanel(false)} className="text-[rgba(6,6,6,0.3)] hover:text-[#060606] mt-1"><X size={18} /></button>
            </div>
            <div className="p-8 flex-1">
              {/* Current level */}
              <div className="flex items-center gap-4 mb-6 p-4 rounded-2xl border" style={{ background: strength.bg, borderColor: strength.border }}>
                <StrengthBadge level={strengthLevel} size={64} />
                <div>
                  <span className="text-[18px] font-bold tracking-[-0.3px]" style={{ color: strengthLevel === "not-assessed" ? "rgba(6,6,6,0.3)" : strength.textColor }}>{strength.label}</span>
                  <p className="text-[12px] text-[rgba(6,6,6,0.5)] leading-snug mt-1 max-w-[220px]">{strength.summary}</p>
                </div>
              </div>

              {strengthLevel !== "not-assessed" && (
                <>
                  <div className="mb-6">
                    <p className="text-[10px] font-bold tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-3">What is working</p>
                    <div className="space-y-2">
                      {["Clear reason to act now", "Strong future vision", "Logical narrative flow"].map((item) => (
                        <div key={item} className="flex items-start gap-2.5">
                          <Check size={12} className="text-[#4cc157] mt-0.5 shrink-0" strokeWidth={2.5} />
                          <span className="text-[13px] text-[#060606]">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mb-8">
                    <p className="text-[10px] font-bold tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-3">What to strengthen</p>
                    <div className="space-y-2">
                      {["Add evidence to Secret Sauce", "Make the Obstacles more specific", "Develop a more memorable opening"].map((item) => (
                        <div key={item} className="flex items-start gap-2.5">
                          <div className="w-1 h-1 rounded-full bg-[rgba(6,6,6,0.35)] mt-2 shrink-0" />
                          <span className="text-[13px] text-[rgba(6,6,6,0.65)]">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mb-8 p-5 bg-[rgba(6,6,6,0.03)] rounded-xl border border-[rgba(6,6,6,0.07)]">
                    <p className="text-[10px] font-bold tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-3">Recommended actions</p>
                    <div className="space-y-2">
                      {["Review and strengthen the Storycoaster", "Add supporting evidence to TITAN", "Develop a distinctive opening moment"].map((item, i) => (
                        <div key={item} className="flex items-start gap-2.5">
                          <span className="text-[10px] font-bold text-[rgba(6,6,6,0.3)] mt-0.5 w-4 shrink-0">0{i + 1}</span>
                          <span className="text-[13px] text-[#060606]">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <button
                onClick={() => { setShowStrengthPanel(false); onOpenTool(strengthLevel === "not-assessed" ? "storycoaster" : "storycoaster"); }}
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-full bg-[#060606] text-white text-[14px] font-semibold hover:bg-[#2a2a2a] transition-colors"
              >
                {strengthLevel === "not-assessed" ? "Assess my story" : "Strengthen my story"} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1400px] mx-auto px-10 py-10">

        {/* Project summary card */}
        <div className="bg-white rounded-2xl border border-[rgba(6,6,6,0.08)] mb-6 overflow-hidden">
          <div className="grid md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[rgba(6,6,6,0.07)]">

            {/* Left: Project identity */}
            <div className="p-7">
              <p className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-3">Current pitch</p>
              {editingTitle ? (
                <input
                  autoFocus
                  type="text"
                  value={localTitle}
                  onChange={(e) => setLocalTitle(e.target.value)}
                  onBlur={() => { setEditingTitle(false); }}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") setEditingTitle(false); }}
                  className="text-[22px] font-bold text-[#060606] tracking-[-0.5px] leading-snug mb-1 w-full outline-none border-b-2 border-[#fdc010] bg-transparent"
                  style={{ fontFamily: "'Archivo Black', sans-serif" }}
                />
              ) : (
                <button
                  onClick={() => setEditingTitle(true)}
                  className="group text-left w-full"
                >
                  <h2 className="text-[22px] font-bold text-[#060606] tracking-[-0.5px] leading-snug mb-1 group-hover:text-[rgba(6,6,6,0.75)] transition-colors" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
                    {localTitle || "Untitled pitch"}
                  </h2>
                </button>
              )}
              {projectClient && <p className="text-[13px] text-[rgba(6,6,6,0.45)]">{projectClient}</p>}
              {!editingTitle && (
                <button onClick={() => setEditingTitle(true)} className="mt-2 text-[11px] font-medium text-[rgba(6,6,6,0.3)] hover:text-[rgba(6,6,6,0.6)] transition-colors">
                  Edit title
                </button>
              )}
            </div>

            {/* Centre: Overall progress */}
            <div className="p-7">
              <p className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-4">Overall project progress</p>
              {/* Segmented bar — one segment per tool */}
              <div className="flex gap-[2px] mb-4">
                {TOOLS.map((t) => {
                  const s = toolStatuses[t.id] ?? "not-started";
                  const bg = s === "complete" ? "#4cc157" : s === "in-progress" ? "#fdc010" : s === "not-needed" ? "rgba(6,6,6,0.06)" : "rgba(6,6,6,0.08)";
                  return <div key={t.id} title={`${t.name}: ${s}`} className="h-2 flex-1 rounded-[2px] transition-all duration-500" style={{ background: bg }} />;
                })}
              </div>
              <p className="text-[13px] font-semibold text-[#060606] mb-3">
                {completed} of {activeTools.length} tools complete
                {activeTools.length > 0 && <span className="font-normal text-[rgba(6,6,6,0.45)]"> · {Math.round(progressPct)}%</span>}
              </p>
              <div className="flex items-center gap-5">
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#fdc010]" />
                  <span className="text-[11px] text-[rgba(6,6,6,0.5)]">{inProgress} in progress</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-[rgba(6,6,6,0.1)]" />
                  <span className="text-[11px] text-[rgba(6,6,6,0.5)]">{notStarted} not started</span>
                </div>
              </div>
            </div>

            {/* Col 3: Story Strength */}
            <div className="p-7">
              <p className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] mb-4">Story strength</p>
              <button onClick={() => setShowStrengthPanel(true)} className="w-full text-left group">
                <div className="flex items-center gap-3 mb-3">
                  <StrengthBadge level={strengthLevel} size={52} />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[14px] font-bold leading-tight" style={{ color: strengthLevel === "not-assessed" ? "rgba(6,6,6,0.3)" : strength.textColor }}>{strength.label}</span>
                      {strengthLevel !== "not-assessed" && (
                        <ChevronRight size={12} className="text-[rgba(6,6,6,0.3)] group-hover:text-[rgba(6,6,6,0.6)] transition-colors" />
                      )}
                    </div>
                    <p className="text-[11px] text-[rgba(6,6,6,0.4)] leading-snug mt-0.5 max-w-[180px]">{strength.summary}</p>
                  </div>
                </div>
                {strengthLevel === "not-assessed" && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#060606] underline underline-offset-2">
                    Assess my story
                  </span>
                )}
              </button>
            </div>

            {/* Col 4: Intro video */}
            <div className="p-7">
              <div className="flex items-start justify-between mb-4">
                <p className="font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.35)]">Introduction</p>
                {introWatched && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-[#4cc157]">
                    <Check size={9} strokeWidth={3} /> Watched
                  </span>
                )}
              </div>
              <div
                className="aspect-video bg-[#060606] rounded-xl flex items-center justify-center cursor-pointer relative overflow-hidden mb-3 hover:opacity-90 transition-opacity"
                onClick={() => { setVideoModal("intro"); setIntroWatched(true); onWatchVideo("intro"); }}
              >
                <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition-colors">
                  <Play size={14} className="text-white ml-0.5" />
                </div>
                <span className="absolute bottom-2 right-2.5 text-[10px] font-medium text-white/50">5:42</span>
              </div>
              <p className="text-[12px] font-semibold text-[#060606] mb-0.5">How PITCH works</p>
              <p className="text-[11px] text-[rgba(6,6,6,0.4)]">A short introduction to the methodology.</p>
            </div>

          </div>
        </div>

        {/* Subtitle */}
        <p className="text-[14px] text-[rgba(6,6,6,0.45)] mb-6 max-w-[460px]">
          Choose the tools that are useful for your opportunity. You can work in any order and return at any time.
        </p>

        {/* AI recommendation */}
        {recommendation && (
          <div className="bg-white border border-[rgba(6,6,6,0.08)] rounded-2xl p-5 mb-8 flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-[#fdc010] flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-[11px] font-bold text-[#060606]">AI</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold tracking-[1.5px] uppercase text-[rgba(6,6,6,0.35)] mb-1">Suggested for this pitch</p>
              <p className="text-[14px] text-[#060606] leading-snug">
                Your opportunity has been qualified, but no audience research has been added yet. <span className="font-semibold">Research Everything</span> could strengthen the Storycoaster.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button onClick={() => onOpenTool("research")} className="text-[12px] font-semibold text-[#060606] underline whitespace-nowrap">Open tool</button>
              <button onClick={() => setRecommendation(false)} className="text-[rgba(6,6,6,0.3)] hover:text-[#060606]"><X size={14} /></button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex items-center gap-1 bg-white border border-[rgba(6,6,6,0.08)] rounded-xl p-1">
            {(["all", "I", "II", "III"] as const).map((f) => {
              const labels = { all: "All tools", I: "Formulate", II: "Refine", III: "Finalise" };
              return (
                <button
                  key={f}
                  onClick={() => setActFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${actFilter === f ? "bg-[#060606] text-white" : "text-[rgba(6,6,6,0.45)] hover:text-[#060606]"}`}
                >
                  {labels[f]}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-1 bg-white border border-[rgba(6,6,6,0.08)] rounded-xl p-1">
            {(["all", "in-progress", "complete", "not-started"] as const).map((f) => {
              const labels: Record<string, string> = { all: "All", "in-progress": "In progress", complete: "Complete", "not-started": "Not started" };
              return (
                <button
                  key={f}
                  onClick={() => setStatusFilter(f as "all" | ToolStatus)}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${statusFilter === f ? "bg-[#060606] text-white" : "text-[rgba(6,6,6,0.45)] hover:text-[#060606]"}`}
                >
                  {labels[f]}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 bg-white border border-[rgba(6,6,6,0.08)] rounded-xl px-3 py-2 ml-auto">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tools"
              className="text-[12px] text-[#060606] placeholder-[rgba(6,6,6,0.3)] outline-none bg-transparent w-36"
              style={{ fontFamily: "'Inter', sans-serif" }}
            />
            {search && <button onClick={() => setSearch("")} className="text-[rgba(6,6,6,0.3)] hover:text-[#060606]"><X size={11} /></button>}
          </div>
        </div>

        {/* Card grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((tool) => {
            const status = getStatus(tool.id);
            const action = primaryAction(tool.id);
            const isMenuOpen = cardMenuOpen === tool.id;
            const watched = videoWatched[tool.id];
            return (
              <div
                key={tool.id}
                className={`bg-white rounded-2xl border flex flex-col overflow-hidden transition-shadow hover:shadow-[0_2px_16px_rgba(6,6,6,0.08)] ${
                  status === "not-needed" ? "border-[rgba(6,6,6,0.06)] opacity-75" : "border-[rgba(6,6,6,0.08)]"
                }`}
              >
                {/* Act color top bar */}
                <div className="h-[3px] w-full" style={{ background: ACT_COLORS[tool.act] }} />
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[10px] font-bold tracking-[2px] uppercase text-[rgba(6,6,6,0.35)] truncate">{tool.actLabel}</span>
                      <span className="shrink-0 px-2 py-0.5 bg-[rgba(6,6,6,0.05)] rounded text-[10px] font-bold text-[rgba(6,6,6,0.4)]">{tool.type}</span>
                    </div>
                    <div className="relative shrink-0">
                      <button
                        onClick={() => setCardMenuOpen(isMenuOpen ? null : tool.id)}
                        className="text-[rgba(6,6,6,0.25)] hover:text-[rgba(6,6,6,0.6)] transition-colors"
                      >
                        <MoreHorizontal size={15} />
                      </button>
                      {isMenuOpen && (
                        <div className="absolute right-0 top-6 w-[180px] bg-white border border-[rgba(6,6,6,0.1)] rounded-xl shadow-lg py-1.5 z-20" onClick={(e) => e.stopPropagation()}>
                          {[
                            { label: "Mark as complete", action: () => { /* handled in App */ setCardMenuOpen(null); } },
                            { label: "Mark as not needed", action: () => { setCardMenuOpen(null); } },
                            { label: "Restart tool", action: () => { setCardMenuOpen(null); } },
                            { label: "View saved output", action: () => { onOpenTool(tool.id); setCardMenuOpen(null); } },
                          ].map((item) => (
                            <button key={item.label} onClick={item.action} className="w-full text-left px-4 py-2 text-[12px] text-[#060606] hover:bg-[rgba(6,6,6,0.04)]">
                              {item.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <h3 className="text-[16px] font-bold text-[#060606] leading-snug mb-2">{tool.name}</h3>
                  <p className="text-[13px] text-[rgba(6,6,6,0.5)] leading-relaxed flex-1 mb-5">{tool.description}</p>

                  {/* Status */}
                  <div className="flex items-center justify-between pt-4 border-t border-[rgba(6,6,6,0.06)]">
                    {statusDot(status)}
                    <div className="flex items-center gap-3">
                      {tool.id === "principles" && (
                        <button
                          onClick={() => status === "complete" ? null : onMarkComplete(tool.id)}
                          className="flex items-center gap-2 text-[11px] font-medium text-[rgba(6,6,6,0.5)] hover:text-[#060606] transition-colors"
                          title={status === "complete" ? "Marked as read" : "Mark as read"}
                        >
                          <div className={`w-8 h-4 rounded-full transition-colors relative ${status === "complete" ? "bg-[#4cc157]" : "bg-[rgba(6,6,6,0.12)]"}`}>
                            <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow-sm transition-all ${status === "complete" ? "left-[18px]" : "left-0.5"}`} />
                          </div>
                          <span>{status === "complete" ? "Read" : "Mark as read"}</span>
                        </button>
                      )}
                      <button
                        onClick={() => { setVideoModal(tool.id); onWatchVideo(tool.id); }}
                        className="flex items-center gap-1.5 text-[11px] font-medium text-[rgba(6,6,6,0.4)] hover:text-[#060606] transition-colors"
                      >
                        <Play size={10} />
                        {watched ? "Rewatch" : "Watch how it works"}
                      </button>
                      <button
                        onClick={() => onOpenTool(tool.id)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-[12px] font-semibold transition-colors ${
                          status === "complete"
                            ? "bg-[rgba(6,6,6,0.06)] text-[rgba(6,6,6,0.6)] hover:bg-[rgba(6,6,6,0.1)]"
                            : status === "in-progress"
                            ? "bg-[#fdc010] text-[#060606] hover:bg-[#f0b800]"
                            : "bg-[#060606] text-white hover:bg-[#2a2a2a]"
                        }`}
                      >
                        {action}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16">
            <p className="text-[15px] font-semibold text-[#060606] mb-1">No tools match your filters</p>
            <p className="text-[13px] text-[rgba(6,6,6,0.4)]">Try clearing the filters or changing your search.</p>
          </div>
        )}

      </div>
    </div>
  );
}

// ——— New Pitch Modal ————————————————————————————————

function NewPitchModal({ onConfirm, onCancel }: {
  onConfirm: (name: string, client: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onConfirm(name.trim(), client.trim());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,6,6,0.5)]" onClick={onCancel}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-[440px] mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-8 pt-8 pb-6 border-b border-[rgba(6,6,6,0.07)]">
          <h2 className="text-[22px] text-[#060606] tracking-[-0.5px] uppercase leading-snug mb-1" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            New pitch
          </h2>
          <p className="text-[13px] text-[rgba(6,6,6,0.45)]">Give your pitch a name to get started.</p>
        </div>
        <form onSubmit={handleSubmit} className="px-8 py-6 flex flex-col gap-4">
          <div>
            <label className="block font-bold text-[10px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)] mb-2">Pitch name</label>
            <input
              ref={nameRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. New Business Pitch"
              className="w-full px-4 py-3 rounded-xl border border-[rgba(6,6,6,0.15)] text-[14px] text-[#060606] placeholder:text-[rgba(6,6,6,0.3)] focus:outline-none focus:border-[#060606] transition-colors"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 rounded-xl border border-[rgba(6,6,6,0.15)] text-[13px] font-semibold text-[rgba(6,6,6,0.6)] hover:border-[rgba(6,6,6,0.3)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 py-3 rounded-xl bg-[#060606] text-white text-[13px] font-semibold disabled:opacity-30 hover:bg-[#2a2a2a] transition-colors"
            >
              Create pitch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ——— Delete Confirm Modal ——————————————————————————————

function DeletePitchModal({ pitchName, onConfirm, onCancel }: {
  pitchName: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(6,6,6,0.5)]" onClick={onCancel}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-[400px] mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-8 pt-8 pb-6">
          <h2 className="text-[20px] text-[#060606] tracking-[-0.4px] uppercase leading-snug mb-2" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
            Remove pitch
          </h2>
          <p className="text-[14px] text-[rgba(6,6,6,0.55)] leading-relaxed">
            Are you sure you want to remove <span className="font-semibold text-[#060606]">"{pitchName || "Untitled pitch"}"</span>? This cannot be undone.
          </p>
        </div>
        <div className="px-8 pb-8 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl border border-[rgba(6,6,6,0.15)] text-[13px] font-semibold text-[rgba(6,6,6,0.6)] hover:border-[rgba(6,6,6,0.3)] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl bg-[#f53131] text-white text-[13px] font-semibold hover:bg-[#d42020] transition-colors"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

// ——— Dashboard ——————————————————————————————————————

function Dashboard({ projects, onOpen, onCreate, onDelete }: {
  projects: ProjectMeta[];
  onOpen: (p: ProjectMeta) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}) {
  const [pendingDelete, setPendingDelete] = useState<ProjectMeta | null>(null);

  const timeAgo = (iso: string) => {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  const getActLabel = (stageId: AppStage) => {
    const act = getActForStage(stageId);
    return act?.shortLabel ?? "Formulate";
  };

  const getCompletedCount = (statuses: Record<string, StageStatus>) =>
    STAGE_DEFS.filter((s) => statuses[s.id] === "completed").length;

  return (
    <div className="min-h-screen bg-[#f7f5f1]">
      <div className="max-w-[1400px] mx-auto px-10 py-14">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="font-bold text-[11px] tracking-[2px] uppercase text-[rgba(6,6,6,0.4)] mb-3">PITCH · Pursuit Platform</p>
            <h1 className="text-[42px] text-[#060606] tracking-[-1px] uppercase leading-[1.06]" style={{ fontFamily: "'Archivo Black', sans-serif" }}>
              Your Pitches
            </h1>
          </div>
          <button
            onClick={onCreate}
            className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#060606] text-white text-[14px] font-semibold hover:bg-[#2a2a2a] transition-colors"
          >
            <Plus size={14} /> Create a new pitch
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-[rgba(6,6,6,0.12)] rounded-2xl">
            <p className="text-[16px] font-semibold text-[#060606] mb-2">No pitches yet</p>
            <p className="text-[14px] text-[rgba(6,6,6,0.4)] mb-6">Start your first guided pitch journey.</p>
            <button
              onClick={onCreate}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#060606] text-white text-[14px] font-semibold hover:bg-[#2a2a2a] transition-colors"
            >
              <Plus size={14} /> Create a new pitch
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((p) => {
              const completed = getCompletedCount(p.stageStatuses);
              const stageDef = STAGE_DEFS.find((s) => s.id === p.stage);
              return (
                <div key={p.id} className="bg-white rounded-2xl border border-[rgba(6,6,6,0.08)] p-6 flex flex-col gap-5 hover:border-[rgba(6,6,6,0.18)] transition-colors">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-[10px] font-bold tracking-[2px] uppercase text-[rgba(6,6,6,0.35)]">{getActLabel(p.stage)}</span>
                    </div>
                    <h3 className="text-[18px] font-bold text-[#060606] tracking-[-0.3px] mb-1 leading-snug">{p.name || "Untitled pitch"}</h3>
                    {p.client && <p className="text-[13px] text-[rgba(6,6,6,0.45)]">{p.client}</p>}
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[12px] text-[rgba(6,6,6,0.45)]">Stage: {stageDef?.label ?? "—"}</span>
                      <span className="text-[12px] text-[rgba(6,6,6,0.35)]">{completed}/6 done</span>
                    </div>
                    <div className="flex gap-[3px] mb-3">
                      {STAGE_DEFS.map((s) => {
                        const status = p.stageStatuses[s.id] ?? "not-started";
                        return (
                          <div key={s.id} className={`h-1.5 flex-1 rounded-[2px] ${
                            status === "completed" ? "bg-[#4cc157]" :
                            status === "in-progress" ? "bg-[#fdc010]" :
                            status === "skipped" ? "bg-[rgba(6,6,6,0.15)]" :
                            "bg-[rgba(6,6,6,0.08)]"
                          }`} />
                        );
                      })}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[rgba(6,6,6,0.3)]">Edited {timeAgo(p.lastEdited)}</span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setPendingDelete(p)}
                          className="text-[11px] font-medium text-[rgba(6,6,6,0.3)] hover:text-[#f53131] transition-colors"
                        >
                          Remove
                        </button>
                        <button
                          onClick={() => onOpen(p)}
                          className="flex items-center gap-1.5 text-[13px] font-semibold text-[#060606] hover:text-[rgba(6,6,6,0.6)] transition-colors"
                        >
                          Continue <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {pendingDelete && (
        <DeletePitchModal
          pitchName={pendingDelete.name}
          onConfirm={() => { onDelete(pendingDelete.id); setPendingDelete(null); }}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}

// ——— App ————————————————————————————————————————————

function loadSavedState(): { stage: AppStage; stageStatuses: Record<string, StageStatus>; toolStatuses: Record<string, ToolStatus>; videoWatched: Record<string, boolean>; projectName: string; projectClient: string; projectId: string; view: AppView; currentTool: ToolId | null; toolData: Record<string, unknown> } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function loadProjects(): ProjectMeta[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveProjects(projects: ProjectMeta[]) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}

export default function App() {
  const saved = loadSavedState();
  const [view, setView] = useState<AppView>(() => {
    if (saved?.view && saved.view !== "tool" && saved.view !== "overview") return saved.view;
    return loadProjects().length > 0 ? "dashboard" : "landing";
  });
  const [toolStatuses, setToolStatuses] = useState<Record<string, ToolStatus>>(saved?.toolStatuses ?? {});
  const [videoWatched, setVideoWatched] = useState<Record<string, boolean>>(saved?.videoWatched ?? {});
  const [toolData, setToolData] = useState<Record<string, unknown>>(saved?.toolData ?? {});
  const saveToolData = (id: string, data: unknown) => setToolData((prev) => ({ ...prev, [id]: data }));
  const [currentTool, setCurrentTool] = useState<ToolId | null>(saved?.currentTool ?? null);
  const [projectName, setProjectName] = useState<string>(saved?.projectName ?? "");
  const [projectClient, setProjectClient] = useState<string>(saved?.projectClient ?? "");
  const [projectId] = useState<string>(saved?.projectId ?? uid());
  const [projects, setProjects] = useState<ProjectMeta[]>(loadProjects());
  const [showPrinciples, setShowPrinciples] = useState(false);
  const [showProjectMenu, setShowProjectMenu] = useState(false);
  const [showNewPitchModal, setShowNewPitchModal] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>("idle");
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerAutosave = () => {
    setAutosaveStatus("saving");
    if (autosaveTimer.current) clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => setAutosaveStatus("saved"), 800);
  };

  useEffect(() => {
    if (view === "overview" || view === "tool") {
      const state = { toolStatuses, videoWatched, currentTool, projectName, projectClient, projectId, view, toolData };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const stageStatuses: Record<string, StageStatus> = {};
      const entry: ProjectMeta = {
        id: projectId, name: projectName, client: projectClient,
        stage: "s1", stageStatuses,
        lastEdited: new Date().toISOString(),
      };
      setProjects((prev) => {
        const idx = prev.findIndex((p) => p.id === projectId);
        const updated = idx >= 0 ? prev.map((p, i) => i === idx ? entry : p) : [entry, ...prev];
        saveProjects(updated);
        return updated;
      });
      triggerAutosave();
    }
  }, [toolStatuses, videoWatched, currentTool, toolData]);

  const openTool = (id: ToolId) => {
    setCurrentTool(id);
    setToolStatuses((prev) => ({
      ...prev,
      [id]: prev[id] === "complete" || prev[id] === "not-needed" ? prev[id] : "in-progress",
    }));
    setView("tool");
    window.scrollTo({ top: 0 });
  };

  const backToOverview = () => {
    setCurrentTool(null);
    setView("overview");
    window.scrollTo({ top: 0 });
  };

  const markToolComplete = (id: ToolId) => {
    setToolStatuses((prev) => ({ ...prev, [id]: "complete" }));
    backToOverview();
  };

  const handleSaveExit = () => {
    triggerAutosave();
    setTimeout(() => { setView("dashboard"); window.scrollTo({ top: 0 }); }, 400);
  };

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleOpenProject = (p: ProjectMeta) => {
    setProjectName(p.name ?? "");
    setProjectClient(p.client ?? "");
    setView("overview");
    window.scrollTo({ top: 0 });
  };

  const handleCreateNew = () => {
    setShowNewPitchModal(true);
  };

  const handleConfirmNewPitch = (name: string, client: string) => {
    setShowNewPitchModal(false);
    setProjectName(name);
    setProjectClient(client);
    setToolStatuses({});
    setVideoWatched({});
    setCurrentTool(null);
    setView("overview");
    window.scrollTo({ top: 0 });
  };

  // ── Passthrough props for legacy stage components ────────────────
  const noop = () => {};
  const dummyStageStatuses: Record<string, StageStatus> = {};

  if (view === "landing") {
    return (
      <LandingPage
        onGetStarted={() => { setView("dashboard"); window.scrollTo({ top: 0 }); }}
        onMethodology={() => { setView("methodology"); window.scrollTo({ top: 0 }); }}
      />
    );
  }

  if (view === "methodology") {
    return (
      <MethodologyPage
        onGetStarted={() => { setView("dashboard"); window.scrollTo({ top: 0 }); }}
        onBack={() => { setView("landing"); window.scrollTo({ top: 0 }); }}
      />
    );
  }

  if (view === "dashboard") {
    return (
      <div className="min-h-screen bg-[#f7f5f1]" style={{ fontFamily: "'Inter', sans-serif" }}>
        <PlatformHeader onPrinciples={() => setShowPrinciples(true)} onHome={() => setView("landing")} />
        {showPrinciples && <PrinciplesPanel onClose={() => setShowPrinciples(false)} />}
        <Dashboard projects={projects} onOpen={handleOpenProject} onCreate={handleCreateNew} onDelete={handleDeleteProject} />
        {showNewPitchModal && (
          <NewPitchModal
            onConfirm={handleConfirmNewPitch}
            onCancel={() => setShowNewPitchModal(false)}
          />
        )}
      </div>
    );
  }

  if (view === "overview") {
    return (
      <div className="min-h-screen bg-[#f7f5f1]" style={{ fontFamily: "'Inter', sans-serif" }}>
        <PlatformHeader
          onPrinciples={() => setShowPrinciples(true)}
          onHome={() => setView("landing")}
          projectName={projectName || "New pitch"}
          autosaveStatus={autosaveStatus}
          onProjectMenu={() => setShowProjectMenu((v) => !v)}
          onSaveExit={handleSaveExit}
          showProjectControls
        />
        {showProjectMenu && (
          <div className="fixed inset-0 z-40" onClick={() => setShowProjectMenu(false)}>
            <div className="absolute top-[72px] left-[260px] w-[240px] bg-white rounded-xl border border-[rgba(6,6,6,0.1)] shadow-lg py-2" onClick={(e) => e.stopPropagation()}>
              {[
                { label: "Your pitches", icon: <LayoutDashboard size={13} />, action: () => { setShowProjectMenu(false); setView("dashboard"); } },
                { label: "Create a new pitch", icon: <Plus size={13} />, action: () => { setShowProjectMenu(false); handleCreateNew(); } },
              ].map((item) => (
                <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 px-4 py-2.5 text-[13px] text-[#060606] hover:bg-[rgba(6,6,6,0.04)] transition-colors text-left">
                  <span className="text-[rgba(6,6,6,0.4)]">{item.icon}</span> {item.label}
                </button>
              ))}
              <div className="border-t border-[rgba(6,6,6,0.07)] my-1" />
              <div className="px-4 py-2">
                <label className="block text-[10px] font-bold tracking-[1.5px] uppercase text-[rgba(6,6,6,0.3)] mb-1">Rename pitch</label>
                <input type="text" value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="e.g. New Business Pitch"
                  className="w-full text-[13px] text-[#060606] placeholder-[rgba(6,6,6,0.25)] border border-[rgba(6,6,6,0.12)] rounded-lg px-3 py-2 outline-none focus:border-[rgba(6,6,6,0.3)]"
                />
              </div>
            </div>
          </div>
        )}
        {showPrinciples && <PrinciplesPanel onClose={() => setShowPrinciples(false)} />}
        <ToolkitOverview
          projectName={projectName || "New pitch"}
          projectClient={projectClient}
          toolStatuses={toolStatuses}
          videoWatched={videoWatched}
          onOpenTool={openTool}
          onWatchVideo={(id) => setVideoWatched((prev) => ({ ...prev, [id]: true }))}
          onMarkComplete={(id) => setToolStatuses((prev) => ({ ...prev, [id]: "complete" }))}
        />
        {showNewPitchModal && (
          <NewPitchModal
            onConfirm={handleConfirmNewPitch}
            onCancel={() => setShowNewPitchModal(false)}
          />
        )}
      </div>
    );
  }

  // ── Tool view ────────────────────────────────────────────────────
  const tool = TOOLS.find((t) => t.id === currentTool);

  const renderToolContent = () => {
    if (!currentTool) return null;
    switch (currentTool) {
      case "principles":   return <Tool_Principles onBack={backToOverview} onComplete={() => markToolComplete("principles")} />;
      case "team":         return <Tool_RightLeader onBack={backToOverview} onComplete={() => markToolComplete("team")} />;
      case "emotion":      return <Tool_EmotionFirst onBack={backToOverview} />;
      case "storytelling": return <Tool_Storytelling onBack={backToOverview} />;
      case "qualify":      return <Stage1_Qualify
        onComplete={() => markToolComplete("qualify")}
        onBack={backToOverview}
        initialAnswers={toolData["qualify"] as QAnswer[] | undefined}
        onSaveAnswers={(a) => saveToolData("qualify", a)}
        isReview={toolStatuses["qualify"] === "complete"}
      />;
      case "research":     return <Stage2_Research
        onComplete={() => markToolComplete("research")}
        onBack={backToOverview}
        initialFindings={toolData["research"] as ResearchFindings | null | undefined}
        onSaveFindings={(f) => saveToolData("research", f)}
      />;
      case "storycoaster": return <Stage3_Storycoaster
        onComplete={() => {
          // Mark storycoaster complete and go straight to TITAN — no Overview bounce
          setToolStatuses((prev) => ({ ...prev, storycoaster: "complete" }));
          openTool("titan");
        }}
        onBack={backToOverview}
        researchContext={toolData["research"] as ResearchFindings | null | undefined}
        initialSections={toolData["storycoaster"] as StorySection[] | undefined}
        onSaveSections={(s) => saveToolData("storycoaster", s)}
      />;
      case "titan":        return (
        <Stage4_TITAN
          onComplete={() => {
            setToolStatuses((prev) => ({ ...prev, titan: "complete" }));
            openTool("bold-ideas");
          }}
          onBack={backToOverview}
          showDependencyWarning={toolStatuses["storycoaster"] !== "complete"}
          onGoToStorycoaster={() => openTool("storycoaster")}
          storycoasterSections={toolData["storycoaster"] as StorySection[] | undefined}
          initialTitan={toolData["titan"] as TitanData | null | undefined}
          onSaveTitan={(d) => saveToolData("titan", d)}
        />
      );
      case "bold-ideas":   return (
        <Stage_BoldIdeas
          onComplete={() => {
            setToolStatuses((prev) => ({ ...prev, "bold-ideas": "complete" }));
            openTool("script");
          }}
          onBack={backToOverview}
          onSkip={backToOverview}
          storycoasterSections={toolData["storycoaster"] as StorySection[] | undefined}
          titanData={toolData["titan"] as TitanData | null | undefined}
          researchContext={toolData["research"] as ResearchFindings | null | undefined}
          pitchName={projectName + (projectClient ? " / " + projectClient : "")}
          initialData={toolData["bold-ideas"] as BoldIdeasPersistedData | null | undefined}
          onSaveData={(d) => saveToolData("bold-ideas", d)}
        />
      );
      case "script":
      case "decks":
      case "experiential": return <Stage5_Refine onComplete={() => markToolComplete(currentTool)} onBack={backToOverview} storycoasterSections={toolData["storycoaster"] as StorySection[] | undefined} pitchName={projectName + (projectClient ? " / " + projectClient : "")} />;
      case "preparing":
      case "the-pitch":
      case "post-pitch":   return <Stage6_Finalise onComplete={() => markToolComplete(currentTool)} onBack={backToOverview} />;
      default:             return null;
    }
  };

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Inter', sans-serif" }}>
      <PlatformHeader
        onPrinciples={() => setShowPrinciples(true)}
        onHome={() => setView("landing")}
        projectName={projectName || "New pitch"}
        autosaveStatus={autosaveStatus}
        onProjectMenu={() => setShowProjectMenu((v) => !v)}
        onSaveExit={handleSaveExit}
        showProjectControls
      />
      {tool && (
        <ToolHeader
          tool={tool}
          projectName={projectName || "New pitch"}
          autosaveStatus={autosaveStatus}
          onBack={backToOverview}
        />
      )}
      {showProjectMenu && (
        <div className="fixed inset-0 z-40" onClick={() => setShowProjectMenu(false)}>
          <div className="absolute top-[72px] left-[260px] w-[240px] bg-white rounded-xl border border-[rgba(6,6,6,0.1)] shadow-lg py-2" onClick={(e) => e.stopPropagation()}>
            {[
              { label: "Your pitches", icon: <LayoutDashboard size={13} />, action: () => { setShowProjectMenu(false); setView("dashboard"); } },
              { label: "Back to overview", icon: <LayoutDashboard size={13} />, action: () => { setShowProjectMenu(false); backToOverview(); } },
            ].map((item) => (
              <button key={item.label} onClick={item.action} className="w-full flex items-center gap-3 px-4 py-2.5 text-[13px] text-[#060606] hover:bg-[rgba(6,6,6,0.04)] transition-colors text-left">
                <span className="text-[rgba(6,6,6,0.4)]">{item.icon}</span> {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {showPrinciples && <PrinciplesPanel onClose={() => setShowPrinciples(false)} />}
      {renderToolContent()}
    </div>
  );
}
