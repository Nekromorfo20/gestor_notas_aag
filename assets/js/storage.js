const Storage = (() => {
  const STORAGE_KEY = "gestor-notas-v1";

  const load = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const save = (notes) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  };

  return { load, save };
})();
