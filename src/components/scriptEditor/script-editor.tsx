'use client';

import './script-editor.css';

import { TokenContent } from './script-tokens';
import type { Tokens } from './script-tokens';
import { useRef, useEffect, useCallback, useMemo } from 'react';
import { useFountainNodes } from './useFountainNodes';

type Character = {
  name: string;
  gender: string | null;
};

interface ScriptEditorInput {
  scriptTokens: Tokens[];
  className: string;
  audioVersionNumber: string;
  audioScreenPlayVersion: string;
  audioScreenPlayVersionStatus: string;
  pdfText: string;

  // In the upstream app these callbacks are wired to persistence/UI.
  // For this extracted repo we keep them flexible.
  saveLines: (changes?: any, toastAlert?: boolean) => any;
  setCharacters: (characters: any) => any;
  setSaveFunc: (fn: any) => any;
  setIsEditorDirty: (dirty: boolean) => any;
  selectToken: (id: string) => any;

  screenplayId: string;
  characters: Character[];
  currentTokenId?: string;
  highlightToken?: boolean;
}

function getChanges(oldTokens, updatedTokens, screenplayId, newCharacters) {
  // update ordering
  updatedTokens.forEach((token, i) => {
    if (!token) return;
    token.order = i;
  });

  const newIds = {};

  // const newTokens = []
  const removeTokens = [];
  const updateTokens = [];

  // check if new tokens have been created
  for (const newToken of updatedTokens) {
    const id = newToken?.id;
    if (!id) continue;

    newIds[id] = newToken;
  }

  // check if tokens have been removed or changed
  for (const oldToken of oldTokens) {
    const id = oldToken.id;
    const newToken = newIds[id];

    // check if removed
    if (!newToken) {
      removeTokens.push(oldToken);
      continue;
    }

    // check if changed
    const isSame =
      newToken.text === oldToken.text &&
      newToken.order === oldToken.order &&
      newToken.isDialog === oldToken.isDialog &&
      newToken.type === oldToken.type;

    if (!isSame) {
      if (typeof newToken.isDialog === 'string') {
      }
      updateTokens.push(newToken);
    }

    delete newIds[id];
  }

  const newTokens = Object.values(newIds);

  const shoudlUpdate =
    Boolean(newTokens?.length) ||
    Boolean(removeTokens?.length) ||
    Boolean(updateTokens?.length) ||
    Boolean(newCharacters?.length);

  if (!shoudlUpdate) return null;

  return {
    created: newTokens,
    removed: removeTokens,
    updated: updateTokens,
    screenplayId,
    characters: newCharacters
  };
}

function createDebounce() {
  let id = null;
  let callback = null;
  return (callbackIn, immediate) => {
    console.log('immediate', immediate);
    if (immediate) {
      id && clearTimeout(id);
      return callbackIn();
    }
    callback = callbackIn;
    if (id) return;
    id = setTimeout(() => {
      callback();
      id = null;
    }, 5000);
  };
}

export const ScriptEditor = ({
  scriptTokens,
  className,
  audioScreenPlayVersion,
  audioScreenPlayVersionStatus,
  pdfText,
  saveLines,
  setCharacters,
  screenplayId,
  characters,
  currentTokenId,
  highlightToken,
  selectToken,
  setSaveFunc,
  setIsEditorDirty
}: ScriptEditorInput) => {
  const myRef = useRef(null);
  const [
    tokens,
    handleKeyDown,
    handleKeyUp,
    handleEnter,
    handleOnBackSpace,
    clearCurrrentNode,
    setCurrentNode,
    handleOnSelect,
    handlePaste,
    handleCut,
    getNewCharacters,
    statues
  ] = useFountainNodes(
    scriptTokens,
    audioScreenPlayVersion,
    pdfText,
    setCharacters,
    characters,
    screenplayId
  );

  const debounce = useCallback(createDebounce(), []);
  const save = useCallback(
    (
      scriptTokens,
      tokens,
      screenplayId,
      getNewCharacters,
      immediate = false,
      toastAlert = false
    ) => {
      return debounce(async () => {
        if (!statues?.setClean) return;
        statues.setClean();
        const newCharacters = getNewCharacters && getNewCharacters();
        const changes = getChanges(
          scriptTokens,
          tokens,
          screenplayId,
          newCharacters
        );

        if (!changes) return;
        const res = await saveLines(changes, toastAlert);

        setIsEditorDirty(false);

        return res; // only returned when immediate is true
      }, immediate);
    },
    []
  ); //scriptTokens, tokens, screenplayId, getNewCharacters

  useEffect(() => {
    myRef.current && myRef.current.focus();
  }, [myRef]);

  useEffect(() => {
    setSaveFunc(() =>
      save(scriptTokens, tokens, screenplayId, getNewCharacters, true, true)
    );
  }, [scriptTokens, tokens, screenplayId, getNewCharacters, true]);

  // Save loop
  useEffect(() => {
    // Don't allow autosaving because autosaving creates a new auidioScreenplayVersion
    if (statues.isClean()) return;
    setIsEditorDirty(true);
    if (audioScreenPlayVersionStatus == 'inProgress') return;
    save(scriptTokens, tokens, screenplayId, getNewCharacters);
  }, [tokens, audioScreenPlayVersionStatus]);

  // this is necessary because if you are typing in the editor
  // and an update happens becuase of say, a save event, and the component is not memoed
  // then you will loose your cursor position.
  const tokenContent = useMemo(
    () => (
      <TokenContent
        tokens={tokens}
        currentTokenId={currentTokenId}
        highlightToken={highlightToken}
      />
    ),
    [tokens, currentTokenId, highlightToken]
  );

  return (
    <>
      {/* <button id="savebutton" onClick={}>Save----</button> */}
      <div
        autoFocus
        ref={myRef}
        contentEditable={true}
        suppressContentEditableWarning={true}
        className={className + ' script-editor'}
        onBlur={() => {
          // save()
          clearCurrrentNode();
        }}
        onMouseDown={setCurrentNode}
        onKeyUp={handleKeyUp}
        onPaste={handlePaste}
        onCut={handleCut}
        onClick={(e) => {
          const el = (e.target as HTMLElement | null)?.closest?.('[id]') as
            | HTMLElement
            | null;
          const id = el?.id;
          if (!id) return;

          // Use the *current* token list from the editor state (not the initial props)
          const token = tokens.find((t) => t?.id === id);

          // In the upstream app this only selects dialogue; for this extracted demo,
          // select any clicked token so the UI updates.
          if (token) {
            selectToken(id);
          }
        }}
        onSelect={function (event) {
          handleOnSelect(event);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Backspace') {
            return handleOnBackSpace(e);
          }
          if (e.key === 'Enter') {
            return handleEnter(e);
          }

          handleKeyDown(e);
        }}
      >
        {tokenContent}
      </div>
    </>
  );
};
