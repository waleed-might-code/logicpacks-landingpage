// In-memory notes store.
const notes = [];
let nextId = 1;

export function addNote(text) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('text is required');
  const note = { id: nextId++, text: text.trim(), done: false };
  notes.push(note);
  return note;
}

export function listNotes() {
  return notes;
}

export function finishNote(id) {
  const note = notes.find((n) => n.id === id);
  if (!note) return null;
  note.done = true;
  return note;
}
