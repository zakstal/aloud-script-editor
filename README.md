![Script editor demo (top half)](./docs/site-top.png)

# Script Editor (contentEditable)

A small standalone demo app (Vite + React + TypeScript) showcasing a **contentEditable** screenplay editor.

It tokenizes your input into **Fountain-like blocks** (scene headings, characters, dialogue, transitions) and includes a **from-scratch undo/redo history** persisted in **IndexedDB**.

## Why this repo exists

This code was **extracted from** the editor used at **aloudstudios.net** (https://aloudstudios.net).
It predates a later migration to **Slate.js**.

The goal here is to keep the old editor runnable in isolation for debugging, iteration, and reference.

## Running locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Notes

- History is stored in the browser via IndexedDB (Dexie). Use the **Reset history** button in the UI to clear it.
- This is a playground: the demo app doesn’t connect to any backend. The `saveLines` hook just logs changes to the console.
