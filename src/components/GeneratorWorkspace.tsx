import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Copy,
  Download,
  RotateCcw,
  Save,
  Eye,
  Code2,
  Sparkles,
  ExternalLink,
  Loader2,
  X,
} from "lucide-react";
import { pushReadmeToGitHub } from "@/lib/github-push";
import { SiGithub } from "react-icons/si";
import { trackGeneration } from "@/lib/supabase";
import { useAppStore } from "@/lib/store";
import { buildReadme } from "@/lib/buildReadme";
import { getTemplate } from "@/lib/templates";
import { emptyForm } from "@/lib/types";
import { TemplatePicker } from "./TemplatePicker";
import { SectionToggles } from "./SectionToggles";
import { ProfileForm } from "./ProfileForm";
import { MarkdownPreview } from "./MarkdownPreview";
import { InfoButton } from "./InfoButton";
import type { TemplateId, SectionId } from "@/lib/templates";

const DRAFT_KEY = "gra_draft_v1";
const PREFILL_KEY = "gra_prefill_v1";

export function GeneratorWorkspace({
  searchTemplate,
  searchUsername,
}: {
  searchTemplate?: TemplateId;
  searchUsername?: string;
}) {
  const store = useAppStore();
  const { template, sections, form, manualMarkdown, setTemplate, setSections, setManualMarkdown, reset, load, updateForm } = store;
  const [tab, setTab] = useState<"preview" | "edit">("preview");

  // ── Push to GitHub modal state ──────────────────────────────────────────
  const [pushOpen, setPushOpen] = useState(false);
  const [pushToken, setPushToken] = useState("");
  const [pushLoading, setPushLoading] = useState(false);
  const tokenInputRef = useRef<HTMLInputElement>(null);
  const templateConfig = getTemplate(template);

  useEffect(() => {
    try {
      // Apply URL-driven state first (direct links/bookmarks)
      if (searchTemplate) setTemplate(searchTemplate);
      if (searchUsername) updateForm({ username: searchUsername });

      // Prefill takes priority (coming from user-details page)
      const prefillRaw = localStorage.getItem(PREFILL_KEY);
      if (prefillRaw) {
        const prefillData = JSON.parse(prefillRaw) as {
          template?: TemplateId;
          form?: Partial<typeof form>;
          sections?: SectionId[];
        };
        localStorage.removeItem(PREFILL_KEY);
        if (prefillData?.form) {
          // New prefill should start clean and should not be overridden by an old draft.
          try {
            localStorage.removeItem(DRAFT_KEY);
          } catch {}

          reset();
          load({
            template: prefillData.template ?? searchTemplate,
            form: { ...emptyForm, ...prefillData.form },
            sections: prefillData.sections,
          });
          setManualMarkdown(null);
          return; // don't also load draft
        }
      }

      // Fall back to draft
      // Only restore draft when nothing else is driving state.
      if (!searchTemplate && !searchUsername) {
        const draftRaw = localStorage.getItem(DRAFT_KEY);
        if (draftRaw) {
          const data = JSON.parse(draftRaw);
          load(data);
          toast.success("Draft restored", { duration: 2000 });
        }
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reset, load, searchTemplate, searchUsername, setManualMarkdown, setTemplate, updateForm]);

  // Autosave
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        localStorage.setItem(
          DRAFT_KEY,
          JSON.stringify({ template, sections, form, manualMarkdown }),
        );
      } catch {}
    }, 600);
    return () => clearTimeout(id);
  }, [template, sections, form, manualMarkdown]);

  const generated = useMemo(
    () => buildReadme(form, template, sections),
    [form, template, sections],
  );
  const markdown = manualMarkdown ?? generated;

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      if (e.key === "s") {
        e.preventDefault();
        saveDraft();
      } else if (e.shiftKey && e.key.toLowerCase() === "c") {
        e.preventDefault();
        copyMd();
      } else if (e.shiftKey && e.key.toLowerCase() === "r") {
        e.preventDefault();
        resetAll();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markdown]);

  const copyMd = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      toast.success("Markdown copied to clipboard");
    } catch {
      toast.error("Could not copy");
    }
  };

  const downloadMd = () => {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "README.md";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("README.md downloaded");
  };

  const saveDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ template, sections, form, manualMarkdown }));
      toast.success("Draft saved");
    } catch {
      toast.error("Could not save draft");
    }
  };

  const pushToGitHub = async () => {
    if (!form.username) {
      toast.error("Enter your GitHub username first.");
      return;
    }
    if (!pushToken.trim()) {
      toast.error("Paste your Personal Access Token.");
      tokenInputRef.current?.focus();
      return;
    }
    setPushLoading(true);
    try {
      const result = await pushReadmeToGitHub(form.username, pushToken.trim(), markdown);
      if (result.success) {
        toast.success(
          <span className="flex items-center gap-2">
            README pushed! 
            <a href={result.url} target="_blank" rel="noreferrer" className="underline flex items-center gap-1">
              View on GitHub <ExternalLink className="h-3 w-3" />
            </a>
          </span>
        );
        setPushOpen(false);
        setPushToken("");
      } else {
        toast.error(result.error ?? "Push failed.");
      }
    } finally {
      setPushLoading(false);
    }
  };

  const resetAll = () => {
    if (!confirm("Reset everything? This cannot be undone.")) return;
    localStorage.removeItem(DRAFT_KEY);
    reset();
    setTab("preview");
    toast.success("Reset complete");
  };

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-6">
      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)_minmax(0,1fr)]">
        {/* LEFT */}
        <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:h-[calc(100vh-140px)]">
          <div className="glass flex min-h-0 flex-1 flex-col rounded-xl p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5" /> Templates
            </div>
            <div className="min-h-0 flex-1 overflow-auto pr-1">
              <TemplatePicker value={template} onChange={setTemplate} compact />
            </div>
          </div>
          <div className="glass flex min-h-0 flex-1 flex-col rounded-xl p-4">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
              Sections
            </div>
            <div className="min-h-0 flex-1 overflow-auto pr-1">
              <SectionToggles sections={sections} onChange={setSections} />
            </div>
          </div>
        </aside>

        {/* CENTER */}
        <section className="min-w-0 space-y-4">
          <ProfileForm />
        </section>

        {/* RIGHT */}
        <section className="min-w-0">
          <div className="glass sticky top-20 rounded-xl">
            <div className="flex items-center justify-between border-b border-border/40 p-2">
              <div className="flex rounded-lg bg-background/50 p-1">
                <TabBtn active={tab === "preview"} onClick={() => setTab("preview")}>
                  <Eye className="h-3.5 w-3.5" /> Preview
                </TabBtn>
                <TabBtn active={tab === "edit"} onClick={() => setTab("edit")}>
                  <Code2 className="h-3.5 w-3.5" /> Markdown
                </TabBtn>
              </div>
              <div className="flex items-center gap-1.5">
                <ToolbarBtn onClick={copyMd} title="Copy (⌘⇧C)"><Copy className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={downloadMd} title="Download README.md"><Download className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={saveDraft} title="Save draft (⌘S)"><Save className="h-3.5 w-3.5" /></ToolbarBtn>
                <ToolbarBtn onClick={resetAll} title="Reset (⌘⇧R)"><RotateCcw className="h-3.5 w-3.5" /></ToolbarBtn>
                <button
                  onClick={() => setPushOpen(true)}
                  title="Push to GitHub"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[oklch(0.7_0.24_295)]/40 bg-[oklch(0.7_0.24_295)]/10 px-2.5 text-xs font-medium text-[oklch(0.78_0.18_295)] transition-colors hover:bg-[oklch(0.7_0.24_295)]/20"
                >
                  <SiGithub className="h-3.5 w-3.5" /> Push
                </button>
              </div>
            </div>
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.15 }}
              className="max-h-[calc(100vh-160px)] overflow-auto p-5"
            >
              {tab === "preview" ? (
                <MarkdownPreview source={markdown} />
              ) : (
                <>
                  {manualMarkdown === null && (
                    <div className="mb-2 flex items-center justify-between rounded-md border border-border/60 bg-card/40 px-3 py-2 text-xs text-muted-foreground">
                      <span>Editing the markdown will switch to manual mode.</span>
                      <button
                        className="text-foreground hover:underline"
                        onClick={() => setManualMarkdown(generated)}
                      >
                        Enter manual mode
                      </button>
                    </div>
                  )}
                  {manualMarkdown !== null && (
                    <div className="mb-2 flex items-center justify-between rounded-md border border-border/60 bg-card/40 px-3 py-2 text-xs">
                      <span className="text-muted-foreground">Manual mode — form changes won't auto-update.</span>
                      <button
                        className="text-[oklch(0.78_0.18_200)] hover:underline"
                        onClick={() => {
                          if (confirm("Discard manual edits and re-sync from form?")) setManualMarkdown(null);
                        }}
                      >
                        Sync from form
                      </button>
                    </div>
                  )}
                  <textarea
                    value={markdown}
                    onChange={(e) => setManualMarkdown(e.target.value)}
                    spellCheck={false}
                    className="h-[calc(100vh-260px)] w-full resize-none rounded-lg border border-border/60 bg-background/60 p-4 font-mono text-[12.5px] leading-relaxed outline-none focus:border-[oklch(0.7_0.24_295)]"
                  />
                </>
              )}
            </motion.div>
          </div>
        </section>
      </div>

      {/* ── Push to GitHub Modal ─────────────────────────────────────── */}
      <AnimatePresence>
        {pushOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={(e) => { if (e.target === e.currentTarget) { setPushOpen(false); setPushToken(""); } }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ type: "spring", stiffness: 340, damping: 30 }}
              className="glass w-full max-w-md rounded-3xl border border-border/60 p-7 shadow-2xl"
            >
              <div className="flex items-start justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[oklch(0.7_0.24_295)]/15 border border-[oklch(0.7_0.24_295)]/30">
                    <SiGithub className="h-5 w-5 text-[oklch(0.78_0.18_295)]" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">Push to GitHub</h2>
                    <p className="text-xs text-muted-foreground">Pushes to <code className="text-[oklch(0.78_0.18_295)]">{form.username}/{form.username}</code></p>
                  </div>
                </div>
                <button onClick={() => { setPushOpen(false); setPushToken(""); }} className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground transition-colors">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-300 leading-relaxed">
                  ⚠️ Your token is <strong>never stored</strong>. It's used only for this one request.
                  Generate a token with <code>public_repo</code> or <code>repo</code> scope at{" "}
                  <a href="https://github.com/settings/tokens/new" target="_blank" rel="noreferrer" className="underline">github.com/settings/tokens</a>.
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Personal Access Token</label>
                  <input
                    ref={tokenInputRef}
                    type="password"
                    value={pushToken}
                    onChange={e => setPushToken(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && pushToGitHub()}
                    placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                    className="w-full rounded-xl border border-border/60 bg-background/50 py-3 px-4 text-sm font-mono outline-none transition-all focus:border-[oklch(0.7_0.24_295)] focus:ring-2 focus:ring-[oklch(0.7_0.24_295)]/20"
                    autoFocus
                  />
                </div>

                <button
                  onClick={pushToGitHub}
                  disabled={pushLoading || !pushToken.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[oklch(0.7_0.24_295)] to-[oklch(0.65_0.3_270)] py-3.5 text-sm font-bold text-background transition-all hover:opacity-90 disabled:opacity-50"
                >
                  {pushLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <SiGithub className="h-4 w-4" />}
                  {pushLoading ? "Pushing…" : "Push README.md"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TabBtn({
  active, onClick, children,
}: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
        active ? "bg-gradient-neon text-background shadow-[var(--shadow-glow)]" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function ToolbarBtn({
  children, onClick, title,
}: { children: React.ReactNode; onClick: () => void; title: string }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border/60 bg-card/40 text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
    >
      {children}
    </button>
  );
}
