const State = (() => {
  let notes = [];
  let activeTag = null;
  let searchQuery = "";
  let editingNoteId = null;
  let deletingNoteId = null;

  const init = (loadedNotes) => {
    notes = loadedNotes;
    activeTag = null;
    searchQuery = "";
    editingNoteId = null;
    deletingNoteId = null;
  };

  const getNotes = () => notes;

  const setNotes = (nextNotes) => {
    notes = nextNotes;
  };

  const getActiveTag = () => activeTag;

  const setActiveTag = (tag) => {
    activeTag = tag;
  };

  const getSearchQuery = () => searchQuery;

  const setSearchQuery = (query) => {
    searchQuery = query.trim().toLowerCase();
  };

  const getEditingNoteId = () => editingNoteId;

  const setEditingNoteId = (id) => {
    editingNoteId = id;
  };

  const getDeletingNoteId = () => deletingNoteId;

  const setDeletingNoteId = (id) => {
    deletingNoteId = id;
  };

  const getAllTags = () => {
    const tagSet = new Set();
    notes.forEach((note) => {
      note.tags.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet).sort((a, b) => a.localeCompare(b, "es"));
  };

  const getFilteredNotes = () => {
    return notes
      .filter((note) => {
        if (activeTag && !note.tags.includes(activeTag)) {
          return false;
        }
        if (searchQuery) {
          const haystack = `${note.title} ${note.content}`.toLowerCase();
          return haystack.includes(searchQuery);
        }
        return true;
      })
      .sort((a, b) => b.updatedAt - a.updatedAt);
  };

  return {
    init,
    getNotes,
    setNotes,
    getActiveTag,
    setActiveTag,
    getSearchQuery,
    setSearchQuery,
    getEditingNoteId,
    setEditingNoteId,
    getDeletingNoteId,
    setDeletingNoteId,
    getAllTags,
    getFilteredNotes,
  };
})();
