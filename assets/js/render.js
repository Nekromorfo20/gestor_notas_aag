const Render = (() => {
  const elements = {
    filterAll: null,
    sidebarTags: null,
    notesCount: null,
    notesGrid: null,
    emptyState: null,
    searchInput: null,
  };

  const init = () => {
    elements.filterAll = document.getElementById("filter-all");
    elements.sidebarTags = document.getElementById("sidebar-tags");
    elements.notesCount = document.getElementById("notes-count");
    elements.notesGrid = document.getElementById("notes-grid");
    elements.emptyState = document.getElementById("empty-state");
    elements.searchInput = document.getElementById("search-input");
  };

  const createTag = (tagName, options = {}) => {
    const colorClass = Dom.getTagColorClass(tagName);
    const className = options.clickable
      ? `tag tag--clickable ${colorClass}`
      : `tag ${colorClass}`;

    if (options.clickable) {
      return Dom.createElement("button", {
        className,
        text: tagName,
        attributes: {
          type: "button",
          "data-tag": tagName,
          "aria-label": `Filtrar por ${tagName}`,
        },
      });
    }

    return Dom.createElement("span", {
      className,
      text: tagName,
    });
  };

  const createNoteCard = (note) => {
    const card = Dom.createElement("article", {
      className: "note-card",
      attributes: { "data-note-id": note.id },
    });

    const meta = Dom.createElement("div", { className: "note-card__meta" });

    const primaryTag =
      note.tags.length > 0 ? note.tags[0] : "sin etiqueta";
    const tagEl =
      note.tags.length > 0
        ? createTag(primaryTag, { clickable: true })
        : Dom.createElement("span", {
            className: "tag tag--color-2",
            text: "Sin etiqueta",
          });

    const time = Dom.createElement("time", {
      className: "note-card__time",
      text: Dom.formatRelativeTime(note.updatedAt),
      attributes: { datetime: new Date(note.updatedAt).toISOString() },
    });

    meta.appendChild(tagEl);
    meta.appendChild(time);

    const title = Dom.createElement("h3", {
      className: "note-card__title",
      text: note.title,
    });

    const excerptText =
      note.content.trim() || "Sin contenido adicional.";
    const excerpt = Dom.createElement("p", {
      className: "note-card__excerpt",
      text: Dom.truncateText(excerptText, 140),
    });

    const tagsRow = Dom.createElement("div", { className: "note-card__tags" });
    note.tags.slice(1).forEach((tag) => {
      tagsRow.appendChild(createTag(tag, { clickable: true }));
    });

    const actions = Dom.createElement("div", {
      className: "note-card__actions",
    });

    const editBtn = Dom.createElement("button", {
      className: "btn btn--ghost btn--small",
      text: "Editar",
      attributes: {
        type: "button",
        "data-action": "edit",
        "data-note-id": note.id,
      },
    });

    const deleteBtn = Dom.createElement("button", {
      className: "btn btn--ghost btn--small",
      text: "Eliminar",
      attributes: {
        type: "button",
        "data-action": "delete",
        "data-note-id": note.id,
      },
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(meta);
    card.appendChild(title);
    card.appendChild(excerpt);
    if (note.tags.length > 1) {
      card.appendChild(tagsRow);
    }
    card.appendChild(actions);

    return card;
  };

  const renderSidebarTags = () => {
    Dom.clearChildren(elements.sidebarTags);
    const tags = State.getAllTags();
    const activeTag = State.getActiveTag();

    const labelEl = document.getElementById("sidebar-tags-label");
    if (tags.length === 0) {
      if (labelEl) {
        labelEl.hidden = true;
      }
      return;
    }

    if (labelEl) {
      labelEl.hidden = false;
    }

    tags.forEach((tag) => {
      const item = Dom.createElement("li");
      const btn = Dom.createElement("button", {
        className:
          activeTag === tag
            ? "sidebar__link sidebar__link--active"
            : "sidebar__link",
        text: tag,
        attributes: {
          type: "button",
          "data-filter": "tag",
          "data-tag": tag,
        },
      });
      item.appendChild(btn);
      elements.sidebarTags.appendChild(item);
    });
  };

  const updateFilterAllButton = () => {
    const isActive = State.getActiveTag() === null;
    elements.filterAll.classList.toggle("sidebar__link--active", isActive);
  };

  const renderNotesCount = () => {
    const filtered = State.getFilteredNotes();
    const total = State.getNotes().length;
    const count = filtered.length;

    if (State.getSearchQuery() || State.getActiveTag()) {
      elements.notesCount.textContent = `${count} de ${total} notas`;
    } else if (count === 1) {
      elements.notesCount.textContent = "1 nota";
    } else {
      elements.notesCount.textContent = `${count} notas`;
    }
  };

  const renderEmptyState = (filteredCount) => {
    const total = State.getNotes().length;
    const hasSearch = Boolean(State.getSearchQuery());
    const hasTag = Boolean(State.getActiveTag());

    if (total === 0) {
      elements.emptyState.hidden = false;
      elements.emptyState.textContent =
        "Aún no tienes notas. Pulsa «+ Nueva nota» para crear la primera.";
      return;
    }

    if (filteredCount === 0) {
      elements.emptyState.hidden = false;
      if (hasSearch && hasTag) {
        elements.emptyState.textContent =
          "No hay notas que coincidan con la búsqueda y la etiqueta seleccionada.";
      } else if (hasSearch) {
        elements.emptyState.textContent =
          "No hay notas que coincidan con tu búsqueda.";
      } else if (hasTag) {
        elements.emptyState.textContent =
          "No hay notas con esta etiqueta.";
      } else {
        elements.emptyState.hidden = true;
      }
      return;
    }

    elements.emptyState.hidden = true;
  };

  const renderNotesGrid = () => {
    Dom.clearChildren(elements.notesGrid);
    const filtered = State.getFilteredNotes();

    filtered.forEach((note) => {
      elements.notesGrid.appendChild(createNoteCard(note));
    });

    renderEmptyState(filtered.length);
  };

  const render = () => {
    updateFilterAllButton();
    renderSidebarTags();
    renderNotesCount();
    renderNotesGrid();
  };

  const syncSearchInput = () => {
    const query = State.getSearchQuery();
    if (elements.searchInput && elements.searchInput.value !== query) {
      elements.searchInput.value = query;
    }
  };

  return {
    init,
    render,
    syncSearchInput,
    createNoteCard,
  };
})();
