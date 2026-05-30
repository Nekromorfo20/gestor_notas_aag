const Notes = (() => {
  const generateId = () => {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  };

  const normalizeTags = (tagsInput) => {
    if (!tagsInput || typeof tagsInput !== "string") {
      return [];
    }

    const seen = new Set();
    const result = [];

    tagsInput.split(",").forEach((part) => {
      const tag = part.trim().toLowerCase();
      if (tag && !seen.has(tag)) {
        seen.add(tag);
        result.push(tag);
      }
    });

    return result;
  };

  const createNote = (title, content, tagsInput) => {
    const now = Date.now();
    return {
      id: generateId(),
      title: title.trim(),
      content: content.trim(),
      tags: normalizeTags(tagsInput),
      createdAt: now,
      updatedAt: now,
    };
  };

  const updateNote = (note, title, content, tagsInput) => {
    return {
      ...note,
      title: title.trim(),
      content: content.trim(),
      tags: normalizeTags(tagsInput),
      updatedAt: Date.now(),
    };
  };

  const addNote = (notes, note) => {
    return [...notes, note];
  };

  const updateNoteInList = (notes, updatedNote) => {
    return notes.map((note) =>
      note.id === updatedNote.id ? updatedNote : note
    );
  };

  const removeNote = (notes, noteId) => {
    return notes.filter((note) => note.id !== noteId);
  };

  const findById = (notes, noteId) => {
    return notes.find((note) => note.id === noteId) || null;
  };

  const persist = (notes) => {
    State.setNotes(notes);
    Storage.save(notes);
  };

  return {
    normalizeTags,
    createNote,
    updateNote,
    addNote,
    updateNoteInList,
    removeNote,
    findById,
    persist,
  };
})();
