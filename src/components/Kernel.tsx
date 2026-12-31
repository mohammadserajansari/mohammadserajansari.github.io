import { useState } from 'react';
import { CommandTerminal } from './CommandTerminal';
import { NeuralGraph } from './NeuralGraph';

export function Kernel() {
  const [active, setActive] = useState('profile');
  return (
    <section id="kernel" className="kernel">
      <header>
        <p className="kernel-name">INTERACTIVE AI AGENT INTERFACE</p>
        <h2>Interrogate the Neural Kernel</h2>
      </header>
      <div className="console">
        <CommandTerminal onNode={setActive} />
        <NeuralGraph active={active} onPick={setActive} />
      </div>
    </section>
  );
}
