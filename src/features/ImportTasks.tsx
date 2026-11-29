import { useMemo, useRef, useState } from 'react';
import { Button } from '../components/ui/Button';
import { inputClass, Switch } from '../components/ui/controls';
import { Icon } from '../components/ui/Icon';
import { Modal } from '../components/ui/Modal';
import { formatRelative, formatShort } from '../domain/dates';
import { aiPrompt, findList, parseImport, type ImportedTask } from '../domain/importTasks';
import { PRIORITIES } from '../domain/progression';
import { describeRecurrence } from '../domain/recurrence';
import { cn } from '../lib/cn';
import { actions } from '../store/actions';
import { useApp, useToday } from '../store/appStore';
import { ui } from '../store/uiStore';


/**
 * Importar tareas: copiar las instrucciones para la IA → pegar su respuesta (o subir un .json)
 * → revisar → añadir. Nada entra en la app sin pasar por la vista previa.
 */
export function ImportTasksModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const today = useToday();
  const lists = useApp((s) => s.lists);
  const [text, setText] = useState('');
  const [step, setStep] = useState<'paste' | 'review'>('paste');
  const [skip, setSkip] = useState<Set<number>>(new Set());
  const [createLists, setCreateLists] = useState(true);
  const [copied, setCopied] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => (step === 'review' ? parseImport(text, today) : null), [step, text, today]);
  const chosen = useMemo(
    () => (parsed ? parsed.tasks.filter((_, i) => !skip.has(i)) : []),
    [parsed, skip],
  );
  const missing = useMemo(
    () => [...new Set(chosen.map((t) => t.listName).filter((n): n is string => !!n && !findList(lists, n)))],
    [chosen, lists],
  );

  const reset = () => {
    setText('');
    setStep('paste');
    setSkip(new Set());
  };
  const close = () => {
    reset();
    onClose();
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(aiPrompt(today, lists));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      ui.toast({ message: 'No se pudo copiar. Tu navegador no deja usar el portapapeles.', tone: 'danger' });
    }
  };

  const readFile = async (f: File | undefined) => {
    if (!f) return;
    setText(await f.text());
    setSkip(new Set());
    setStep('review');
  };

  const importNow = () => {
    const r = actions.importTasks(chosen, createLists);
    ui.toast({
      message: `${r.added} ${r.added === 1 ? 'tarea añadida' : 'tareas añadidas'}${r.newLists.length ? ` · nuevas listas: ${r.newLists.join(', ')}` : ''}`,
      tone: 'reward',
    });
    close();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title="Importar tareas"
      footer={
        step === 'paste' ? (
          <>
            <Button variant="ghost" className="mr-auto" onClick={close}>Cancelar</Button>
            <Button variant="primary" icon="chevronRight" disabled={!text.trim()} onClick={() => { setSkip(new Set()); setStep('review'); }}>Revisar</Button>
          </>
        ) : (
          <>
            <Button variant="ghost" className="mr-auto" icon="chevronLeft" onClick={() => setStep('paste')}>Atrás</Button>
            <Button variant="primary" icon="plus" disabled={!chosen.length} onClick={importNow}>
              Añadir {chosen.length} {chosen.length === 1 ? 'tarea' : 'tareas'}
            </Button>
          </>
        )
      }
    >
      {step === 'paste' ? (
        <div className="space-y-5">
          <ol className="space-y-4 text-[15px]">
            <li className="flex gap-3">
              <Step n={1} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Pide el plan a tu IA</p>
                <p className="text-muted text-sm mt-0.5">Copia estas instrucciones y pégalas en Claude, ChatGPT o la que uses, junto con lo que quieres organizar («un plan para subir contenido este mes»…).</p>
                <Button size="sm" className="mt-2" icon={copied ? 'check' : 'copy'} onClick={() => void copyPrompt()}>
                  {copied ? 'Copiadas' : 'Copiar instrucciones para la IA'}
                </Button>
              </div>
            </li>
            <li className="flex gap-3">
              <Step n={2} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Pega aquí su respuesta</p>
                <p className="text-muted text-sm mt-0.5">Entera, no hace falta limpiarla. O sube un archivo .json.</p>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={7}
                  placeholder={'```json\n{ "tasks": [ { "title": "…", "date": "…" } ] }\n```'}
                  aria-label="Respuesta de la IA"
                  className={cn(inputClass, 'mt-2 h-auto py-2.5 font-mono text-[13px] leading-relaxed resize-y')}
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" variant="ghost" icon="upload" onClick={() => file.current?.click()}>Subir .json</Button>
                  {text && <Button size="sm" variant="ghost" icon="x" onClick={() => setText('')}>Borrar</Button>}
                </div>
                <input ref={file} type="file" accept=".json,application/json,text/plain" className="hidden" onChange={(e) => void readFile(e.target.files?.[0])} />
              </div>
            </li>
          </ol>
        </div>
      ) : (
        parsed && (
          <div>
            {parsed.errors.map((e) => (
              <p key={e} className="mb-2 text-sm rounded-xl bg-danger-soft text-danger p-3" role="alert">{e}</p>
            ))}
            {parsed.tasks.length > 0 && (
              <>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <p className="text-sm text-muted">
                    {parsed.tasks.length} {parsed.tasks.length === 1 ? 'tarea encontrada' : 'tareas encontradas'}. Desmarca las que no quieras.
                  </p>
                  <button
                    type="button"
                    className="text-sm font-semibold text-lily-strong shrink-0"
                    onClick={() => setSkip(skip.size ? new Set() : new Set(parsed.tasks.map((_, i) => i)))}
                  >
                    {skip.size ? 'Marcar todas' : 'Desmarcar todas'}
                  </button>
                </div>
                <ul className="flex flex-col gap-1.5 max-h-[45vh] overflow-y-auto scrollbar-thin -mx-1 px-1">
                  {parsed.tasks.map((t, i) => (
                    <PreviewRow
                      key={i}
                      task={t}
                      today={today}
                      listExists={!t.listName || !!findList(lists, t.listName)}
                      checked={!skip.has(i)}
                      onToggle={() => {
                        const next = new Set(skip);
                        if (next.has(i)) next.delete(i);
                        else next.add(i);
                        setSkip(next);
                      }}
                    />
                  ))}
                </ul>
                {missing.length > 0 && (
                  <div className="mt-3 rounded-xl bg-surface-2 px-3">
                    <Switch
                      checked={createLists}
                      onChange={setCreateLists}
                      label={`Crear ${missing.length === 1 ? 'la lista' : 'las listas'} ${missing.join(', ')}`}
                      description="Si no, esas tareas irán a la Bandeja de entrada."
                    />
                  </div>
                )}
              </>
            )}
          </div>
        )
      )}
    </Modal>
  );
}

function Step({ n }: { n: number }) {
  return <span className="shrink-0 w-7 h-7 rounded-full bg-lily-soft text-lily-strong font-display font-bold grid place-items-center text-sm" aria-hidden="true">{n}</span>;
}

function PreviewRow({ task, today, listExists, checked, onToggle }: { task: ImportedTask; today: string; listExists: boolean; checked: boolean; onToggle: () => void }) {
  const { input } = task;
  const repeat = input.recurrence && input.recurrence.type !== 'none' ? describeRecurrence(input.recurrence) : null;
  const meta = [
    input.date ? (['Hoy', 'Mañana', 'Ayer'].includes(formatRelative(input.date, today)) ? formatRelative(input.date, today) : formatShort(input.date)) : 'Sin fecha',
    input.time,
    repeat,
    input.priority && input.priority < 4 ? `Prioridad ${PRIORITIES[input.priority].label.toLowerCase()}` : null,
    input.subtasks?.length ? `${input.subtasks.length} subtareas` : null,
  ].filter(Boolean);
  return (
    <li>
      <label className={cn('flex items-start gap-3 rounded-xl border p-2.5 cursor-pointer transition-colors', checked ? 'border-line bg-surface' : 'border-transparent bg-surface-2 opacity-60')}>
        <input type="checkbox" checked={checked} onChange={onToggle} className="mt-1 w-4 h-4 accent-[var(--color-lily)] shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium leading-snug break-words">{input.title}</span>
          <span className="block text-[13px] text-muted mt-0.5">
            {meta.join(' · ')}
            {task.listName && (
              <> · <span className={listExists ? '' : 'text-lily-strong font-semibold'}>{task.listName}{listExists ? '' : ' (nueva)'}</span></>
            )}
          </span>
          {task.warnings.map((w) => (
            <span key={w} className="flex items-center gap-1 text-[12px] text-warn mt-0.5"><Icon name="alert" size={12} />{w}</span>
          ))}
        </span>
      </label>
    </li>
  );
}
