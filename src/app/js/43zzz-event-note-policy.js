// Pure normalization and compact preview for optional user-authored event notes.
function normalizeEventNote(value) {
  if (typeof value !== 'string') return '';
  const cleaned = value.replace(/\r\n?/g, '\n').replace(/\u0000/g, '').trim();
  let result = '';
  for (const character of Array.from(cleaned)) {
    if (result.length + character.length > 500) break;
    result += character;
  }
  return result;
}

function eventNotePreview(value, limit = 80) {
  const note = normalizeEventNote(value);
  const max = Number.isInteger(limit) && limit >= 0 ? Math.min(limit, 500) : 80;
  const characters = Array.from(note);
  return characters.length > max ? characters.slice(0, max).join('') + '…' : note;
}
