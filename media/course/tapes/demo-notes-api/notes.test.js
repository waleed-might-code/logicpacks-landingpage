import test from 'node:test';
import assert from 'node:assert/strict';
import { addNote, listNotes, finishNote } from './notes.js';

test('adds and lists a note', () => {
  const n = addNote('buy milk');
  assert.equal(n.text, 'buy milk');
  assert.ok(listNotes().some((x) => x.id === n.id));
});

test('rejects an empty note', () => {
  assert.throws(() => addNote('   '));
});

test('finishes a note', () => {
  const n = addNote('call home');
  assert.equal(finishNote(n.id).done, true);
});
