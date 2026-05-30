const Dom = (() => {
  const createElement = (tag, options = {}) => {
    const el = document.createElement(tag);

    if (options.className) {
      el.className = options.className;
    }

    if (options.text) {
      el.textContent = options.text;
    }

    if (options.attributes) {
      Object.entries(options.attributes).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          el.setAttribute(key, String(value));
        }
      });
    }

    if (options.children) {
      options.children.forEach((child) => {
        if (child) {
          el.appendChild(child);
        }
      });
    }

    return el;
  };

  const clearChildren = (parent) => {
    while (parent.firstChild) {
      parent.removeChild(parent.firstChild);
    }
  };

  const getTagColorClass = (tagName) => {
    let hash = 0;
    const normalized = tagName.toLowerCase();
    for (let i = 0; i < normalized.length; i += 1) {
      hash = normalized.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = (Math.abs(hash) % 5) + 1;
    return `tag--color-${index}`;
  };

  const formatRelativeTime = (timestamp) => {
    const now = Date.now();
    const diffMs = now - timestamp;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) {
      return "Hace un momento";
    }
    if (diffMin < 60) {
      return diffMin === 1 ? "Hace 1 min" : `Hace ${diffMin} min`;
    }
    if (diffHour < 24) {
      return diffHour === 1 ? "Hace 1 hora" : `Hace ${diffHour} horas`;
    }
    if (diffDay < 7) {
      return diffDay === 1 ? "Hace 1 día" : `Hace ${diffDay} días`;
    }

    const date = new Date(timestamp);
    return date.toLocaleDateString("es-ES", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const truncateText = (text, maxLength) => {
    const trimmed = text.trim();
    if (trimmed.length <= maxLength) {
      return trimmed;
    }
    return `${trimmed.slice(0, maxLength).trim()}…`;
  };

  return {
    createElement,
    clearChildren,
    getTagColorClass,
    formatRelativeTime,
    truncateText,
  };
})();
