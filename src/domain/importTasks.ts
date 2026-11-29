/**
 * Importar tareas desde texto (lo que devuelve una IA) o un archivo .json.
 *
 * Acepta un JSON con `{ "tasks": [...] }` o directamente `[...]`, aunque venga rodeado de texto
 * o dentro de un bloque de código. Cada tarea se valida y se normaliza; lo que no se entiende se
 * ignora con un aviso en lugar de fallar entera. Solo se crean tareas (y, si se quiere, listas):
 * nunca se tocan monedas, experiencia ni compras.
 */
import { addDays, type DateStr } from './dates';
import { uid } from './id';
import { NO_REPEAT, type Recurrence, type Weekday } from './recurrence';
import type { TaskInput } from './tasks';
import type { Difficulty, Priority, TaskList } from './types';

export const IMPORT_MAX = 100;

export interface ImportedTask {
  /** Datos listos para `buildTask` (sin listId: se resuelve al importar). */
  input: Omit<TaskInput, 'listId'>;
  /** Nombre de lista pedido (si lo hay). */
  listName: string | null;
  warnings: string[];
}

export interface ImportResult {
  tasks: ImportedTask[];
  /** Problemas generales (formato, demasiadas tareas…). */
  errors: string[];
}

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Saca el primer JSON válido de un texto (con o sin ```json … ```). */
export function extractJson(text: string): unknown {
  const cleaned = text.replace(/^\uFEFF/, '');
  const fences = [...cleaned.matchAll(/```(?:json|JSON)?\s*([\s\S]*?)```/g)].map((m) => m[1]);
  for (const candidate of [...fences, cleaned]) {
    try {
      return JSON.parse(candidate.trim());
    } catch {
      /* probar recortando al primer [ o { */
    }
    // Empezar por el que aparezca antes: «[ {…} ]» es una lista, no un objeto suelto.
    const opens = ['{', '['].filter((o) => candidate.includes(o)).sort((a, b) => candidate.indexOf(a) - candidate.indexOf(b));
    for (const open of opens) {
      const start = candidate.indexOf(open);
      const end = candidate.lastIndexOf(open === '{' ? '}' : ']');
      if (start >= 0 && end > start) {
        try {
          return JSON.parse(candidate.slice(start, end + 1));
        } catch {
          /* seguir */
        }
      }
    }
  }
  return undefined;
}

// Mismos niveles que la app: 1 urgente, 2 alta, 3 media, 4 sin prioridad («baja» cuenta como 4).
const PRIORITY: Record<string, Priority> = {
  '1': 1, urgente: 1, maxima: 1, urgent: 1, p1: 1,
  '2': 2, alta: 2, high: 2, p2: 2,
  '3': 3, media: 3, medium: 3, normal: 3, p3: 3,
  '4': 4, baja: 4, low: 4, ninguna: 4, none: 4, 'sin prioridad': 4, p4: 4,
};
const DIFFICULTY: Record<string, Difficulty> = {
  trivial: 'trivial', muy_facil: 'trivial', 'muy facil': 'trivial',
  easy: 'easy', facil: 'easy',
  medium: 'medium', media: 'medium', normal: 'medium',
  hard: 'hard', dificil: 'hard', 'muy dificil': 'hard',
};
const WEEKDAY: Record<string, Weekday> = {
  domingo: 0, do: 0, d: 0, sunday: 0, sun: 0,
  lunes: 1, lu: 1, l: 1, monday: 1, mon: 1,
  martes: 2, ma: 2, m: 2, tuesday: 2, tue: 2,
  miercoles: 3, mi: 3, x: 3, wednesday: 3, wed: 3,
  jueves: 4, ju: 4, j: 4, thursday: 4, thu: 4,
  viernes: 5, vi: 5, v: 5, friday: 5, fri: 5,
  sabado: 6, sa: 6, s: 6, saturday: 6, sat: 6,
};

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const pick = (o: Record<string, unknown>, ...keys: string[]) => {
  for (const k of keys) if (o[k] !== undefined && o[k] !== null && o[k] !== '') return o[k];
  return undefined;
};

function parseDate(v: unknown, today: DateStr, warn: (m: string) => void): DateStr | null {
  const s = fold(str(v));
  if (!s) return null;
  if (s === 'hoy' || s === 'today') return today;
  if (s === 'manana' || s === 'tomorrow') return addDays(today, 1);
  if (s === 'pasado manana') return addDays(today, 2);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const d = `${m[1]}-${m[2]}-${m[3]}`;
    if (!Number.isNaN(Date.parse(`${d}T12:00:00`))) {
      if (d < today) warn('Esa fecha ya ha pasado: aparecerá como atrasada');
      return d;
    }
  }
  const dmy = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  warn(`No entiendo la fecha «${str(v)}»: queda sin fecha`);
  return null;
}

function parseTime(v: unknown, warn: (m: string) => void): string | null {
  const s = str(v);
  if (!s) return null;
  const m = s.match(/^(\d{1,2})[:.h](\d{2})?/i);
  if (m && Number(m[1]) < 24 && Number(m[2] ?? 0) < 60) return `${m[1].padStart(2, '0')}:${(m[2] ?? '00').padStart(2, '0')}`;
  warn(`No entiendo la hora «${s}»`);
  return null;
}

function parseRepeat(v: unknown, warn: (m: string) => void): Recurrence {
  if (v === undefined || v === null || v === '' || v === false) return NO_REPEAT;
  const obj = typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  const type = fold(str(obj ? pick(obj, 'type', 'tipo', 'every', 'cada') : v));
  const interval = Math.max(1, Math.floor(Number(obj ? pick(obj, 'interval', 'intervalo', 'cada_n') : 1) || 1));
  const rawDays = obj ? pick(obj, 'days', 'dias', 'weekdays') : Array.isArray(v) ? v : undefined;
  const days = (Array.isArray(rawDays) ? rawDays : [])
    .map((d) => (typeof d === 'number' ? d : WEEKDAY[fold(str(d))]))
    .filter((d): d is Weekday => typeof d === 'number' && d >= 0 && d <= 6);
  if (['none', 'no', 'nunca', 'ninguna'].includes(type)) return NO_REPEAT;
  if (['daily', 'diaria', 'diario', 'cada dia', 'dia', 'day'].includes(type)) return { type: 'daily', interval };
  if (['weekdays', 'laborables', 'entre semana', 'lunes a viernes'].includes(type)) return { type: 'weekly', interval: 1, days: [1, 2, 3, 4, 5] };
  if (['weekly', 'semanal', 'cada semana', 'semana', 'week'].includes(type) || days.length)
    return { type: 'weekly', interval, days };
  if (['monthly', 'mensual', 'cada mes', 'mes', 'month'].includes(type)) {
    const dom = Math.floor(Number(obj ? pick(obj, 'dayOfMonth', 'dia_del_mes', 'day') : 0)) || 0;
    return { type: 'monthly', interval, dayOfMonth: dom };
  }
  warn(`No entiendo la repetición «${str(v)}»: no se repite`);
  return NO_REPEAT;
}

/** Interpreta el texto pegado (o el archivo) y devuelve las tareas que se pueden importar. */
export function parseImport(text: string, today: DateStr): ImportResult {
  const data = extractJson(text);
  if (data === undefined) return { tasks: [], errors: ['No he encontrado tareas en formato JSON. Copia la respuesta completa de la IA (o el archivo .json).'] };
  const raw = Array.isArray(data)
    ? data
    : data && typeof data === 'object'
      ? (pick(data as Record<string, unknown>, 'tasks', 'tareas', 'items') as unknown[] | undefined)
      : undefined;
  if (!Array.isArray(raw)) return { tasks: [], errors: ['El JSON no tiene una lista de tareas («tasks»).'] };
  const errors: string[] = [];
  if (raw.length > IMPORT_MAX) errors.push(`Hay ${raw.length} tareas; se importan como mucho ${IMPORT_MAX} de una vez.`);

  const tasks: ImportedTask[] = [];
  raw.slice(0, IMPORT_MAX).forEach((item, i) => {
    const o: Record<string, unknown> = typeof item === 'string' ? { title: item } : item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    const title = str(pick(o, 'title', 'titulo', 'título', 'name', 'nombre', 'tarea')).slice(0, 200);
    if (!title) {
      errors.push(`La tarea ${i + 1} no tiene título y se ha saltado.`);
      return;
    }
    const warnings: string[] = [];
    const warn = (m: string) => warnings.push(m);
    const pr = str(pick(o, 'priority', 'prioridad'));
    const priority = pr ? PRIORITY[fold(pr)] : undefined;
    if (pr && !priority) warn(`Prioridad «${pr}» desconocida`);
    const di = str(pick(o, 'difficulty', 'dificultad'));
    const difficulty = di ? DIFFICULTY[fold(di)] : undefined;
    if (di && !difficulty) warn(`Dificultad «${di}» desconocida`);
    const subRaw = pick(o, 'subtasks', 'subtareas', 'checklist');
    const subtasks = (Array.isArray(subRaw) ? subRaw : [])
      .map((x) => str(typeof x === 'object' && x ? pick(x as Record<string, unknown>, 'title', 'titulo') : x).slice(0, 200))
      .filter(Boolean)
      .slice(0, 30)
      .map((t) => ({ id: uid('s'), title: t, done: false }));
    const tagsRaw = pick(o, 'tags', 'etiquetas');
    const tags = (Array.isArray(tagsRaw) ? tagsRaw : typeof tagsRaw === 'string' ? tagsRaw.split(',') : [])
      .map((t) => str(t).replace(/^#/, '').toLowerCase())
      .filter(Boolean)
      .slice(0, 10);
    const recurrence = parseRepeat(pick(o, 'repeat', 'repetir', 'repeticion', 'repetición', 'recurrence'), warn);
    tasks.push({
      input: {
        title,
        notes: str(pick(o, 'notes', 'notas', 'description', 'descripcion', 'descripción')).slice(0, 2000) || undefined,
        date: parseDate(pick(o, 'date', 'fecha', 'due', 'dueDate', 'start'), today, warn),
        time: parseTime(pick(o, 'time', 'hora'), warn),
        priority,
        difficulty,
        recurrence,
        subtasks,
        tags,
      },
      listName: str(pick(o, 'list', 'lista', 'project', 'proyecto')).slice(0, 40) || null,
      warnings,
    });
  });
  return { tasks, errors };
}

/** Lista existente con ese nombre (sin distinguir mayúsculas ni tildes). */
export function findList(lists: TaskList[], name: string): TaskList | undefined {
  const f = fold(name);
  return lists.find((l) => fold(l.name) === f);
}

/** Texto para pegar en la IA: explica el formato exacto y da contexto (fecha, listas). */
export function aiPrompt(today: DateStr, lists: TaskList[]): string {
  return `Quiero que me prepares tareas para importarlas en mi app de tareas (Croac).
Hoy es ${today}. Mis listas son: ${lists.map((l) => l.name).join(', ')}.

Primero hazme las preguntas que necesites para hacer un buen plan. Cuando lo tengas, responde con un único bloque de código JSON con este formato (y nada más dentro del bloque):

\`\`\`json
{
  "tasks": [
    {
      "title": "Grabar el vídeo de presentación",
      "notes": "Opcional: detalles o enlaces",
      "date": "AAAA-MM-DD",
      "time": "18:00",
      "list": "Proyectos",
      "priority": "alta",
      "difficulty": "media",
      "repeat": { "type": "weekly", "days": ["lunes", "jueves"] },
      "subtasks": ["Escribir guion", "Preparar luz"]
    }
  ]
}
\`\`\`

Reglas:
- Solo "title" es obligatorio; quita los campos que no hagan falta.
- "date": fecha en formato AAAA-MM-DD (para tareas que se repiten, el primer día). Sin fecha = algún día.
- "time": hora HH:MM, solo si importa la hora.
- "list": una de mis listas o una nueva si tiene sentido.
- "priority": urgente, alta, media o ninguna.
- "difficulty": trivial, facil, media o dificil (más difícil = más experiencia).
- "repeat": { "type": "daily" } cada día, { "type": "weekly", "days": [...] } ciertos días, { "type": "monthly" } cada mes, o "laborables". Quítalo si no se repite.
- Como mucho ${IMPORT_MAX} tareas, en el orden en que conviene hacerlas.`;
}
