import fs from 'node:fs';
import path from 'node:path';

/**
 * Loads notes from a JSON file, returning an empty array if the file does not exist.
 * @param {string} filePath
 * @returns {Array<{ id: string, text: string, tag: string, createdAt: string }>}
 */
export function loadNotes(filePath) {
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const raw = fs.readFileSync(filePath, 'utf8').trim();
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Saves notes to a JSON file, creating parent directories if needed.
 * @param {string} filePath
 * @param {Array<object>} notes
 */
export function saveNotes(filePath, notes) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(filePath, JSON.stringify(notes, null, 2), 'utf8');
}

/**
 * Adds a new note and persists it.
 * @param {string} filePath
 * @param {string} text
 * @param {string} [tag='general']
 */
export function addNote(filePath, text, tag = 'general') {
  const trimmed = String(text ?? '').trim();
  if (!trimmed) {
    throw new Error('Note text cannot be empty.');
  }
  const cleanTag = String(tag ?? 'general').trim().toLowerCase() || 'general';
  const notes = loadNotes(filePath);
  const note = {
    id: String(Date.now()).slice(-6) + String(notes.length + 1),
    text: trimmed,
    tag: cleanTag,
    createdAt: new Date().toISOString(),
  };
  notes.push(note);
  saveNotes(filePath, notes);
  return note;
}

/**
 * Searches notes by keyword or tag (case-insensitive).
 * @param {string} filePath
 * @param {string} query
 */
export function searchNotes(filePath, query) {
  const q = String(query ?? '').trim().toLowerCase();
  const notes = loadNotes(filePath);
  if (!q) return notes;
  return notes.filter(
    (n) => n.text.toLowerCase().includes(q) || n.tag.toLowerCase().includes(q)
  );
}

/**
 * Deletes a note by its ID.
 * @param {string} filePath
 * @param {string} id
 * @returns {boolean} true if a note was removed
 */
export function deleteNote(filePath, id) {
  const notes = loadNotes(filePath);
  const filtered = notes.filter((n) => n.id !== String(id).trim());
  if (filtered.length === notes.length) {
    return false;
  }
  saveNotes(filePath, filtered);
  return true;
}

/**
 * Counts saved notes grouped by tag.
 * @param {string} filePath
 * @returns {Record<string, number>}
 */
export function countByTag(filePath) {
  const notes = loadNotes(filePath);
  return notes.reduce((acc, note) => {
    acc[note.tag] = (acc[note.tag] ?? 0) + 1;
    return acc;
  }, {});
}

/**
 * Clears all saved notes and returns the count removed.
 * @param {string} filePath
 * @returns {number}
 */
export function clearNotes(filePath) {
  const notes = loadNotes(filePath);
  if (notes.length === 0) return 0;
  saveNotes(filePath, []);
  return notes.length;
}
