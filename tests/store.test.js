import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { addNote, clearNotes, countByTag, deleteNote, loadNotes, searchNotes } from '../src/store.js';

function withTempFile(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qnotes-'));
  const file = path.join(dir, 'notes.json');
  try {
    fn(file);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('addNote persists notes and rejects blank text', () => {
  withTempFile((file) => {
    assert.throws(() => addNote(file, '   '), /cannot be empty/);

    const note = addNote(file, 'Review Java Swing project', 'college');
    assert.equal(note.text, 'Review Java Swing project');
    assert.equal(note.tag, 'college');

    const loaded = loadNotes(file);
    assert.equal(loaded.length, 1);
    assert.equal(loaded[0].id, note.id);
  });
});

test('searchNotes matches text and tag case-insensitively', () => {
  withTempFile((file) => {
    addNote(file, 'Buy groceries', 'personal');
    addNote(file, 'Push Node.js repo', 'coding');

    assert.equal(searchNotes(file, 'NODE').length, 1);
    assert.equal(searchNotes(file, 'personal').length, 1);
    assert.equal(searchNotes(file, '').length, 2);
  });
});

test('deleteNote removes matching note by ID', () => {
  withTempFile((file) => {
    const n1 = addNote(file, 'First note', 'work');
    const n2 = addNote(file, 'Second note', 'work');

    assert.equal(deleteNote(file, n1.id), true);
    assert.equal(deleteNote(file, 'nonexistent'), false);

    const remaining = loadNotes(file);
    assert.equal(remaining.length, 1);
    assert.equal(remaining[0].id, n2.id);
  });
});

test('countByTag summarizes notes per tag', () => {
  withTempFile((file) => {
    addNote(file, 'Note A', 'college');
    addNote(file, 'Note B', 'college');
    addNote(file, 'Note C', 'work');

    assert.deepEqual(countByTag(file), { college: 2, work: 1 });
  });
});

test('clearNotes removes all notes and returns count', () => {
  withTempFile((file) => {
    addNote(file, 'Temp 1', 'misc');
    addNote(file, 'Temp 2', 'misc');

    assert.equal(clearNotes(file), 2);
    assert.deepEqual(loadNotes(file), []);
    assert.equal(clearNotes(file), 0);
  });
});
