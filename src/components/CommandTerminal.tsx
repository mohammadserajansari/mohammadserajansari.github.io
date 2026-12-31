import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { complete, run, type Output, type Row } from '@/kernel/commands';

const QUICK = ['help', 'profile', 'experience', 'projects', 'research', 'skills', 'drug-discovery', 'contact'];
interface Entry { id: number; typed: string; output: Output }

function Item({ row, onRun }: { row: Row; onRun: (command: string) => void }) {
  const outside = row.href?.startsWith('http');
  const file = row.href?.endsWith('.pdf');
  return (
    <li>
      {row.run ? <button type="button" onClick={() => onRun(row.run!)}>{row.name}</button>
        : row.href ? <a href={row.href} download={file || undefined} target={outside ? '_blank' : undefined} rel={outside ? 'noopener noreferrer' : undefined}>{row.name}{outside && <span className="sr-only">, opens in a new tab</span>}</a>
        : <span>{row.name}</span>}
      {row.text && <p>{row.text}</p>}
    </li>
  );
}

export function CommandTerminal({ onNode }: { onNode: (id: string) => void }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [input, setInput] = useState('');
  const [past, setPast] = useState<string[]>([]);
  const [back, setBack] = useState(0); // how many steps back in the history
  const count = useRef(0);
  const screen = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  const execute = (raw: string) => {
    const typed = raw.trim();
    if (!typed) return;
    const output = run(typed);
    setInput('');
    setBack(0);
    setPast((all) => [...all.filter((p) => p !== typed), typed]);
    if (output.status === 'clear') setEntries([]);
    else setEntries((all) => [...all, { id: count.current++, typed, output }]);
    if (output.node) onNode(output.node);
  };

  useEffect(() => {
    // Scrolls the screen, never the page.
    const newest = screen.current!.querySelector<HTMLElement>('.entry:last-of-type');
    screen.current!.scrollTop = newest ? newest.offsetTop - 16 : 0;
  }, [entries]);

  const keys = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      const to = Math.min(past.length, Math.max(0, back + (e.key === 'ArrowUp' ? 1 : -1)));
      e.preventDefault();
      setBack(to);
      setInput(to ? past[past.length - to] : '');
    } else if (e.key === 'Tab' && !e.shiftKey) {
      const [match] = complete(input);
      if (match && match !== input) { e.preventDefault(); setInput(match); }
    } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); execute('clear'); }
  };

  const hint = input && complete(input).find((c) => c !== input);

  return (
    <div className="terminal">
      <div className="screen" ref={screen} role="log" aria-label="Terminal output" tabIndex={0}>
        <p>Welcome to the Neural Kernel, the command interface to my professional background, research, technical expertise, and public projects.</p>
        <p className="soft">Type a command, or start with ‘help’. The up arrow recalls earlier commands and Tab completes one.</p>
        {entries.map(({ id, typed, output }) => (
          <div className="entry" key={id} data-status={output.status}>
            <p className="typed"><span aria-hidden="true">guest@neural-kernel $ </span><span className="sr-only">Command: </span>{typed}</p>
            {output.text?.map((line, i) => <p key={i}>{line}</p>)}
            {output.rows && <ul>{output.rows.map((row) => <Item key={row.name} row={row} onRun={execute} />)}</ul>}
            <p className="exit">{output.status === 'done' ? 'Done' : 'Not found'}</p>
          </div>
        ))}
      </div>
      <ul className="quick" aria-label="Suggested commands">
        {QUICK.map((c) => <li key={c}><button type="button" onClick={() => execute(c)}>{c}</button></li>)}
        {entries.length > 0 && <li><button type="button" onClick={() => { execute('clear'); field.current?.focus(); }}>clear</button></li>}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); execute(input); }}>
        <label htmlFor="kernel-command"><span aria-hidden="true">$</span><span className="sr-only">Command for the Neural Kernel</span></label>
        <div>
          {hint && <span className="hint" aria-hidden="true">{hint}</span>}
          <input ref={field} id="kernel-command" value={input} maxLength={80} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="Type a command" onChange={(e) => setInput(e.target.value)} onKeyDown={keys} />
        </div>
        <button className="button" type="submit" disabled={!input.trim()}>Run</button>
      </form>
    </div>
  );
}
