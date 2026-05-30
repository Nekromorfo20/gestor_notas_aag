const App = (() => {
  const noteModal = document.getElementById("note-modal");
  const deleteModal = document.getElementById("delete-modal");
  const noteForm = document.getElementById("note-form");
  const noteFormError = document.getElementById("note-form-error");
  const noteModalTitle = document.getElementById("note-modal-title");
  const noteTitleInput = document.getElementById("note-title");
  const noteContentInput = document.getElementById("note-content");
  const noteTagsInput = document.getElementById("note-tags");
  const deleteModalText = document.getElementById("delete-modal-text");
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");

  let lastFocusedElement = null;

  const getFocusableElements = (container) => {
    return Array.from(
      container.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
  };

  const trapFocus = (modal, event) => {
    if (event.key !== "Tab" || modal.hidden) {
      return;
    }

    const dialog = modal.querySelector(".modal__dialog");
    if (!dialog) {
      return;
    }

    const focusable = getFocusableElements(dialog);
    if (focusable.length === 0) {
      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const showFormError = (message) => {
    noteFormError.textContent = message;
    noteFormError.hidden = false;
  };

  const hideFormError = () => {
    noteFormError.textContent = "";
    noteFormError.hidden = true;
  };

  const openModal = (modal) => {
    lastFocusedElement = document.activeElement;
    document.body.classList.add("modal-open");
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    const focusable = modal.querySelector(
      "input, textarea, button:not([data-close-modal]):not([data-close-delete-modal])"
    );
    if (focusable) {
      focusable.focus();
    }
  };

  const closeModal = (modal) => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    if (noteModal.hidden && deleteModal.hidden) {
      document.body.classList.remove("modal-open");
    }
    if (lastFocusedElement) {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  };

  const openNoteModal = (mode, note) => {
    hideFormError();
    noteForm.reset();

    if (mode === "edit" && note) {
      noteModalTitle.textContent = "Editar nota";
      noteTitleInput.value = note.title;
      noteContentInput.value = note.content;
      noteTagsInput.value = note.tags.join(", ");
      State.setEditingNoteId(note.id);
    } else {
      noteModalTitle.textContent = "Nueva nota";
      State.setEditingNoteId(null);
    }

    openModal(noteModal);
    noteTitleInput.focus();
  };

  const closeNoteModal = () => {
    closeModal(noteModal);
    State.setEditingNoteId(null);
    hideFormError();
    noteForm.reset();
  };

  const openDeleteModal = (note) => {
    State.setDeletingNoteId(note.id);
    deleteModalText.textContent = `¿Seguro que quieres eliminar «${note.title}»? Esta acción no se puede deshacer.`;
    openModal(deleteModal);
    document.getElementById("btn-confirm-delete").focus();
  };

  const closeDeleteModal = () => {
    closeModal(deleteModal);
    State.setDeletingNoteId(null);
  };

  const handleNoteSubmit = (event) => {
    event.preventDefault();
    hideFormError();

    const title = noteTitleInput.value;
    const content = noteContentInput.value;
    const tagsInput = noteTagsInput.value;

    if (!title.trim()) {
      showFormError("El título es obligatorio.");
      noteTitleInput.focus();
      return;
    }

    const notes = State.getNotes();
    const editingId = State.getEditingNoteId();

    if (editingId) {
      const existing = Notes.findById(notes, editingId);
      if (!existing) {
        closeNoteModal();
        Render.render();
        return;
      }
      const updated = Notes.updateNote(
        existing,
        title,
        content,
        tagsInput
      );
      const nextNotes = Notes.updateNoteInList(notes, updated);
      Notes.persist(nextNotes);
    } else {
      const newNote = Notes.createNote(title, content, tagsInput);
      const nextNotes = Notes.addNote(notes, newNote);
      Notes.persist(nextNotes);
    }

    closeNoteModal();
    Render.render();
  };

  const handleConfirmDelete = () => {
    const noteId = State.getDeletingNoteId();
    if (!noteId) {
      closeDeleteModal();
      return;
    }

    const notes = State.getNotes();
    const nextNotes = Notes.removeNote(notes, noteId);
    Notes.persist(nextNotes);
    closeDeleteModal();
    Render.render();
  };

  const setTagFilter = (tag) => {
    State.setActiveTag(tag);
    Render.render();
  };

  const clearTagFilter = () => {
    State.setActiveTag(null);
    Render.render();
  };

  const handleSearch = (event) => {
    event.preventDefault();
    State.setSearchQuery(searchInput.value);
    Render.render();
  };

  const handleSearchInput = () => {
    State.setSearchQuery(searchInput.value);
    Render.render();
  };

  const handleGridClick = (event) => {
    const target = event.target;

    if (target.dataset.action === "edit") {
      event.preventDefault();
      const note = Notes.findById(
        State.getNotes(),
        target.dataset.noteId
      );
      if (note) {
        openNoteModal("edit", note);
      }
      return;
    }

    if (target.dataset.action === "delete") {
      event.preventDefault();
      const note = Notes.findById(
        State.getNotes(),
        target.dataset.noteId
      );
      if (note) {
        openDeleteModal(note);
      }
      return;
    }

    const tagButton = target.closest("[data-tag]");
    if (
      tagButton &&
      tagButton.dataset.tag &&
      elementsContainNotesGrid(tagButton)
    ) {
      event.preventDefault();
      setTagFilter(tagButton.dataset.tag);
    }
  };

  const elementsContainNotesGrid = (el) => {
    const grid = document.getElementById("notes-grid");
    return grid && grid.contains(el);
  };

  const handleSidebarClick = (event) => {
    const target = event.target;

    if (target.dataset.filter === "all") {
      event.preventDefault();
      clearTagFilter();
      return;
    }

    if (target.dataset.filter === "tag" && target.dataset.tag) {
      event.preventDefault();
      setTagFilter(target.dataset.tag);
    }
  };

  const handleKeydown = (event) => {
    if (!noteModal.hidden) {
      trapFocus(noteModal, event);
    } else if (!deleteModal.hidden) {
      trapFocus(deleteModal, event);
    }

    if (event.key !== "Escape") {
      return;
    }

    if (!noteModal.hidden) {
      closeNoteModal();
    } else if (!deleteModal.hidden) {
      closeDeleteModal();
    }
  };

  const bindEvents = () => {
    document
      .getElementById("btn-new-note")
      .addEventListener("click", (event) => {
        event.preventDefault();
        openNoteModal("create");
      });

    document
      .getElementById("filter-all")
      .addEventListener("click", (event) => {
        event.preventDefault();
        clearTagFilter();
      });

    document
      .getElementById("sidebar-tags")
      .addEventListener("click", handleSidebarClick);

    document
      .getElementById("notes-grid")
      .addEventListener("click", handleGridClick);

    searchForm.addEventListener("submit", handleSearch);
    searchInput.addEventListener("input", handleSearchInput);

    noteForm.addEventListener("submit", handleNoteSubmit);

    document
      .getElementById("btn-confirm-delete")
      .addEventListener("click", (event) => {
        event.preventDefault();
        handleConfirmDelete();
      });

    document.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", (event) => {
        event.preventDefault();
        closeNoteModal();
      });
    });

    document.querySelectorAll("[data-close-delete-modal]").forEach((el) => {
      el.addEventListener("click", (event) => {
        event.preventDefault();
        closeDeleteModal();
      });
    });

    document.addEventListener("keydown", handleKeydown);
  };

  const init = () => {
    const loadedNotes = Storage.load();
    State.init(loadedNotes);
    Render.init();
    bindEvents();
    Render.syncSearchInput();
    Render.render();
  };

  return { init };
})();

document.addEventListener("DOMContentLoaded", () => {
  App.init();
});
