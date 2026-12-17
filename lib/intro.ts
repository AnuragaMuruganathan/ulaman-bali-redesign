/* The intro's progress lives in <html data-intro>: "play" (logo drawing), "open" (blind turning), then no attribute.
   The inline script in app/layout.tsx sets "play" before first paint; without it every callback runs at once. */
type Step = "open" | "done";
const queue: Record<Step, (() => void)[]> = { open: [], done: [] };
const reached = (s: Step) => {
  const now = document.documentElement.dataset.intro;
  return !now || (s === "open" && now === "open");
};

export const whenIntro = (s: Step, run: () => void) => { if (reached(s)) run(); else queue[s].push(run); };

export function setIntro(s: Step) {
  if (s === "open") document.documentElement.dataset.intro = "open";
  else { setQueue("open"); delete document.documentElement.dataset.intro; }
  setQueue(s);
}
const setQueue = (s: Step) => queue[s].splice(0).forEach((run) => run());

/* Skipped for links straight to a section, the back button, and visitors who prefer less motion. */
export const INTRO_SCRIPT = `try{var n=performance.getEntriesByType("navigation")[0];if(!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(n&&n.type==="back_forward"))document.documentElement.dataset.intro="play"}catch(e){}`;
