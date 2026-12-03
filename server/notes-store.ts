/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StoredNote {
  id: string;
  title: string;
  content: string;
  author?: string;
  category?: string;
  priority?: string;
  status?: string;
  createdAt?: number;
  updatedAt?: number;
  pinned?: boolean;
}

let memoryNotes: StoredNote[] = [];

function sanitizeNote(raw: StoredNote): StoredNote {
  return {
    id: String(raw.id).slice(0, 64),
    title: String(raw.title || 'ملاحظة جديدة').slice(0, 300),
    content: String(raw.content || '').slice(0, 50000),
    author: raw.author ? String(raw.author).slice(0, 120) : undefined,
    category: raw.category ? String(raw.category).slice(0, 40) : undefined,
    priority: raw.priority ? String(raw.priority).slice(0, 40) : undefined,
    status: raw.status ? String(raw.status).slice(0, 40) : undefined,
    createdAt: Number(raw.createdAt) || Date.now(),
    updatedAt: Number(raw.updatedAt) || Date.now(),
    pinned: Boolean(raw.pinned),
  };
}

function buildMarkdownDocument(notes: StoredNote[]): string {
  const nowArabic = new Date().toLocaleString('ar-IQ');
  let md = `# ملاحظات وأفكار Menu Plus (${notes.length} ملاحظة)\nآخر تحديث: ${nowArabic}\n\n---\n\n`;
  notes.forEach((n, idx) => {
    md += `${idx + 1}. ${n.title}\n`;
    if (n.createdAt) {
      md += `التاريخ: ${new Date(n.createdAt).toLocaleString('ar-IQ')}\n`;
    }
    if (n.content) {
      md += `${n.content}\n`;
    }
    md += `\n---\n\n`;
  });
  return md;
}

export function readNotesDocument(seedNotes: StoredNote[] = []): {
  notes: StoredNote[];
  documentText: string;
} {
  if (!memoryNotes.length && seedNotes.length) {
    memoryNotes = seedNotes.map(sanitizeNote);
  }
  return {
    notes: memoryNotes,
    documentText: buildMarkdownDocument(memoryNotes),
  };
}

export function saveNoteToStore(
  note: StoredNote,
  seedNotes: StoredNote[] = []
): { notes: StoredNote[]; savedNote: StoredNote; documentText: string } {
  if (!memoryNotes.length && seedNotes.length) {
    memoryNotes = seedNotes.map(sanitizeNote);
  }
  const toSave = sanitizeNote(note);
  const existingIdx = memoryNotes.findIndex((n) => n.id === toSave.id);

  if (existingIdx >= 0) {
    toSave.createdAt = memoryNotes[existingIdx].createdAt || toSave.createdAt;
    memoryNotes[existingIdx] = toSave;
  } else {
    memoryNotes.unshift(toSave);
  }

  return {
    notes: memoryNotes,
    savedNote: toSave,
    documentText: buildMarkdownDocument(memoryNotes),
  };
}

export function deleteNoteFromStore(
  id: string,
  seedNotes: StoredNote[] = []
): { notes: StoredNote[]; documentText: string } {
  if (!memoryNotes.length && seedNotes.length) {
    memoryNotes = seedNotes.map(sanitizeNote);
  }
  memoryNotes = memoryNotes.filter((n) => n.id !== id);
  return {
    notes: memoryNotes,
    documentText: buildMarkdownDocument(memoryNotes),
  };
}

export function replaceAllNotesInStore(notes: StoredNote[]): { notes: StoredNote[]; documentText: string } {
  memoryNotes = notes.filter((n) => n && typeof n === 'object' && n.id).map(sanitizeNote);
  return {
    notes: memoryNotes,
    documentText: buildMarkdownDocument(memoryNotes),
  };
}
