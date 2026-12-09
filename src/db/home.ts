import { getDb } from "./index";
import { listTemplates, listTemplateExercises } from "./templates";
import { sessionsBetween } from "./sessions";
import { sessionVolume } from "../lib/summary";
import { startOfWeek, addDays } from "../lib/dates";
import type { SessionSet, Template, TemplateExercise } from "../lib/types";

export type HomeData = {
  templates: Template[];
  todayTemplate: Template | null;
  nextTemplate: { template: Template; dow: number } | null;
  cardTemplate: Template | null;
  cardExercises: TemplateExercise[];
  estMinutes: number;
  doneDays: Set<string>;
  weekDone: number;
  weekScheduled: number;
  weekVolume: number;
  todayDone: boolean;
  latestPR: (SessionSet & { started_at: number }) | null;
};

const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};
export { dayKey };

export async function loadHome(now = new Date()): Promise<HomeData> {
  const db = await getDb();
  const templates = await listTemplates();
  const dow = now.getDay();
  const weekStart = startOfWeek(now);
  const { sessions, sets } = await sessionsBetween(weekStart.getTime(), addDays(weekStart, 7).getTime());
  const doneDays = new Set(sessions.map((s) => dayKey(s.started_at)));
  const todayDone = doneDays.has(dayKey(now.getTime()));

  const todayTemplate = templates.find((t) => t.dow === dow) ?? null;
  let nextTemplate: HomeData["nextTemplate"] = null;
  for (let i = 1; i <= 7; i++) {
    const d = (dow + i) % 7;
    const t = templates.find((x) => x.dow === d);
    if (t) {
      nextTemplate = { template: t, dow: d };
      break;
    }
  }
  const cardTemplate = todayTemplate && !todayDone ? todayTemplate : nextTemplate?.template ?? todayTemplate ?? templates[0] ?? null;
  const cardExercises = cardTemplate ? await listTemplateExercises(cardTemplate.id) : [];

  let estMinutes = Math.round(cardExercises.reduce((a, e) => a + e.default_sets, 0) * 3);
  if (cardTemplate) {
    const avg = await db.getFirstAsync<{ d: number | null }>(
      "SELECT AVG(duration_sec) AS d FROM (SELECT duration_sec FROM sessions WHERE template_id = ? ORDER BY started_at DESC LIMIT 5)",
      cardTemplate.id,
    );
    if (avg?.d) estMinutes = Math.round(avg.d / 60);
  }

  const latestPR = await db.getFirstAsync<SessionSet & { started_at: number }>(
    `SELECT ss.*, s.started_at FROM session_sets ss JOIN sessions s ON s.id = ss.session_id
     WHERE ss.is_pr = 1 ORDER BY s.started_at DESC LIMIT 1`,
  );

  return {
    templates,
    todayTemplate,
    nextTemplate,
    cardTemplate,
    cardExercises,
    estMinutes,
    doneDays,
    weekDone: sessions.length,
    weekScheduled: templates.filter((t) => t.dow !== null).length,
    weekVolume: sessionVolume(sets),
    todayDone,
    latestPR: latestPR ?? null,
  };
}
