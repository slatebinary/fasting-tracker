// Pure normalization and compact preview for optional user-authored event notes.
const EVENT_NOTE_MAX_LENGTH = 500;
const EVENT_NOTE_PREVIEW_LENGTH = 80;

function normalizeEventNote(value) {
  if (typeof value !== 'string') return '';
  const cleaned = value.replace(/\r\n?/g, '\n').replace(/\u0000/g, '').trim();
  let result = '';
  for (const character of Array.from(cleaned)) {
    if (result.length + character.length > EVENT_NOTE_MAX_LENGTH) break;
    result += character;
  }
  return result;
}

function eventNotePreview(value, limit = EVENT_NOTE_PREVIEW_LENGTH) {
  const note = normalizeEventNote(value);
  const max = Number.isInteger(limit) && limit >= 0 ? Math.min(limit, EVENT_NOTE_MAX_LENGTH) : EVENT_NOTE_PREVIEW_LENGTH;
  const characters = Array.from(note);
  return characters.length > max ? characters.slice(0, max).join('') + '…' : note;
}
