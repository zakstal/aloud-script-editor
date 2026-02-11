import { useState } from 'react';
import './App.css';

import { ScriptEditor } from './components/scriptEditor/script-editor';
import type { Tokens } from './components/scriptEditor/script-tokens';

const initialTokens: Tokens[] = [
  {
    id: 't1',
    type: 'scene_heading',
    text: 'INT. KITCHEN - DAY',
    scene_number: 1
  },
  { id: 't2', type: 'action', text: 'A quiet hum from the refrigerator.' },
  { id: 't3', type: 'character', text: 'NARRATOR' },
  {
    id: 't4',
    type: 'dialogue',
    text: 'This is a standalone demo of the ScriptEditor.'
  }
];

export default function App() {
  const [characters, setCharacters] = useState<any[]>([
    { id: 'narrator', name: 'Narrator', gender: null }
  ]);
  const [currentTokenId, setCurrentTokenId] = useState<string | undefined>();
  const [dirty, setDirty] = useState(false);

  return (
    <div className="page">
      <header className="header">
        <div className="titleRow">
          <h1>Script Editor</h1>
          <div className="actions">
            <button
              type="button"
              onClick={async () => {
                // ScriptHistory exposes this in the upstream code; in this extracted app
                // it will exist after the editor initializes.
                const w = window as any;
                if (typeof w.resetDb === 'function') {
                  await w.resetDb();
                  return;
                }

                // Fallback: delete the Dexie DB used by history.
                // This forces a refresh to clear in-memory state too.
                indexedDB.deleteDatabase('FriendsDatabase');
                window.location.reload();
              }}
            >
              Reset history
            </button>
          </div>
        </div>

        <div className="meta">
          <div className="about">
            A from-scratch demo app (Vite + React + TypeScript) showcasing a
            <code> contentEditable</code>-based screenplay editor. It tokenizes
            your input into Fountain-like blocks (scene headings, characters,
            dialogue, transitions) and keeps a from-scratch undo/redo history
            persisted in IndexedDB.
          </div>
          <div>Dirty: {String(dirty)}</div>
          {/* Selected token removed */}
          <div>Characters: {characters.map((c) => c.name).join(', ')}</div>
          <div className="instructions">
            Formatting tips:
            <ul>
              <li>
                Scene headings: start with <code>INT.</code> / <code>EXT.</code>{' '}
                (uppercase works best).
              </li>
              <li>
                Character lines: type a NAME in all-caps on its own line (e.g. <code>JOHN</code>). Press <kbd>Tab</kbd> on an empty line to
                toggle to character.
              </li>
              <li>
                Dialogue: after a character line, the next line becomes dialogue.
              </li>
              <li>
                Transitions: lines like <code>CUT TO:</code> / <code>FADE OUT.</code>
              </li>
              <li>
                Everything else is treated as action.
              </li>
            </ul>
          </div>
        </div>
      </header>

      <main className="main">
        <ScriptEditor
          // core
          scriptTokens={initialTokens as any}
          className="editor"
          pdfText={''}
          screenplayId={'demo'}
          characters={characters as any}
          audioVersionNumber={'1'}
          audioScreenPlayVersion={'1'}
          audioScreenPlayVersionStatus={'idle'}
          currentTokenId={currentTokenId}
          highlightToken={true}
          // callbacks (mostly no-ops for the demo)
          saveLines={async (changes: any) => {
            // eslint-disable-next-line no-console
            console.log('saveLines(changes):', changes);
            return null;
          }}
          setCharacters={(newCharacters: any) => {
            setCharacters((prev) => {
              // merge by name for demo
              const byName = new Map(prev.map((c: any) => [c.name, c]));
              for (const c of newCharacters ?? []) byName.set(c.name, c);
              return [...byName.values()];
            });
            return null;
          }}
          setSaveFunc={() => null}
          setIsEditorDirty={(v: any) => {
            setDirty(Boolean(v));
            return null;
          }}
          selectToken={(id: string) => {
            setCurrentTokenId(id);
            return null;
          }}
        />
      </main>
    </div>
  );
}
