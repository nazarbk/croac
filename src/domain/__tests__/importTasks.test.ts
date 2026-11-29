import { describe, expect, it } from 'vitest';
import { aiPrompt, extractJson, findList, parseImport } from '../importTasks';
import { createInitialState } from '../defaults';

const today = '2026-11-29';

describe('importar tareas', () => {
  it('saca el JSON aunque venga con texto y bloque de código', () => {
    const text = 'Aquí tienes tu plan:\n\n```json\n{ "tasks": [ { "title": "Grabar vídeo" } ] }\n```\n\n¡Suerte!';
    expect(extractJson(text)).toEqual({ tasks: [{ title: 'Grabar vídeo' }] });
    expect(extractJson('blabla [ {"title":"a"} ] fin')).toEqual([{ title: 'a' }]);
    expect(extractJson('nada por aquí')).toBeUndefined();
  });

  it('normaliza campos en español y en inglés', () => {
    const r = parseImport(JSON.stringify({ tareas: [
      { titulo: 'Guion', fecha: 'mañana', hora: '9:30', prioridad: 'alta', dificultad: 'difícil', lista: 'proyectos', subtareas: ['Idea', 'Borrador'] },
      { title: 'Publicar', date: '2026-12-03', priority: 3, difficulty: 'easy', repeat: { type: 'weekly', days: ['lunes', 'jueves'] } },
      { title: 'Correr', repeat: 'diaria' },
      'Comprar micro',
    ] }), today);
    expect(r.errors).toEqual([]);
    const [a, b, c, d] = r.tasks;
    const { title, date, time, priority, difficulty } = a.input;
    expect({ title, date, time, priority, difficulty }).toEqual({ title: 'Guion', date: '2026-11-30', time: '09:30', priority: 2, difficulty: 'hard' });
    expect(a.input.subtasks?.map((s) => s.title)).toEqual(['Idea', 'Borrador']);
    expect(a.listName).toBe('proyectos');
    expect(b.input.recurrence).toEqual({ type: 'weekly', interval: 1, days: [1, 4] });
    expect(b.input.priority).toBe(3);
    expect(c.input.recurrence).toEqual({ type: 'daily', interval: 1 });
    expect(d.input.title).toBe('Comprar micro');
  });

  it('avisa sin fallar: fechas pasadas o raras, tareas sin título, demasiadas', () => {
    const r = parseImport(JSON.stringify([{ title: 'Vieja', date: '2026-11-01' }, { title: 'Rara', date: 'el finde' }, { notes: 'sin título' }]), today);
    expect(r.tasks).toHaveLength(2);
    expect(r.tasks[0].warnings[0]).toMatch(/ya ha pasado/);
    expect(r.tasks[1].input.date).toBeNull();
    expect(r.errors[0]).toMatch(/sin título|no tiene título/);
    const many = parseImport(JSON.stringify(Array.from({ length: 130 }, (_, i) => ({ title: `T${i}` }))), today);
    expect(many.tasks).toHaveLength(100);
    expect(many.errors[0]).toMatch(/como mucho/);
  });

  it('encuentra listas sin mirar mayúsculas ni tildes', () => {
    const lists = createInitialState(0).lists;
    expect(findList(lists, 'BANDEJA DE ENTRADA')?.id).toBe(lists[0].id);
  });

  it('las instrucciones para la IA llevan la fecha y las listas', () => {
    const lists = createInitialState(0).lists;
    const p = aiPrompt(today, lists);
    expect(p).toContain(today);
    expect(p).toContain(lists[0].name);
  });
});
