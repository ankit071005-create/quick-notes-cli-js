#!/usr/bin/env node
import path from 'node:path';
import { addNote, clearNotes, countByTag, deleteNote, loadNotes, searchNotes } from './store.js';

const DEFAULT_FILE = path.resolve(process.cwd(), 'notes.json');

function printHelp() {
  console.log(`
Quick Notes CLI (qnotes)
Usage:
  node src/cli.js add "<text>" [tag]   Add a new note
  node src/cli.js list                 List all saved notes
  node src/cli.js search <keyword>     Search notes by text or tag
  node src/cli.js stats                Show note counts grouped by tag
  node src/cli.js clear                Remove all saved notes
  node src/cli.js delete <id>          Delete a note by ID
  node src/cli.js help                 Show this help message
`);
}

function formatNote(note) {
  return `[${note.id}] (#${note.tag}) ${note.text}`;
}

export function runCli(args, filePath = DEFAULT_FILE) {
  const [command = 'help', ...rest] = args;

  switch (command.toLowerCase()) {
    case 'add': {
      const text = rest[0];
      const tag = rest[1] ?? 'general';
      const created = addNote(filePath, text, tag);
      console.log(`Added: ${formatNote(created)}`);
      break;
    }
    case 'list': {
      const notes = loadNotes(filePath);
      if (notes.length === 0) {
        console.log('No notes saved yet.');
      } else {
        notes.forEach((n) => console.log(formatNote(n)));
      }
      break;
    }
    case 'search': {
      const query = rest.join(' ');
      const matches = searchNotes(filePath, query);
      if (matches.length === 0) {
        console.log(`No notes matching "${query}".`);
      } else {
        matches.forEach((n) => console.log(formatNote(n)));
      }
      break;
    }
    case 'stats': {
      const counts = countByTag(filePath);
      const entries = Object.entries(counts);
      if (entries.length === 0) {
        console.log('No notes saved yet.');
      } else {
        entries.forEach(([tag, count]) => console.log(`#${tag}: ${count}`));
      }
      break;
    }
    case 'clear': {
      const removedCount = clearNotes(filePath);
      console.log(`Cleared ${removedCount} note(s).`);
      break;
    }
    case 'delete': {
      const id = rest[0];
      if (!id) {
        console.error('Please provide a note ID to delete.');
        process.exitCode = 1;
        return;
      }
      const removed = deleteNote(filePath, id);
      console.log(removed ? `Deleted note ${id}.` : `Note ${id} not found.`);
      break;
    }
    case 'help':
    default:
      printHelp();
      break;
  }
}

runCli(process.argv.slice(2));
