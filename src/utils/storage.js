const KEY = (user, type) => `${user?.id || "guest"}-${type}`;

export const storage = {
  get: (user, type) => JSON.parse(localStorage.getItem(KEY(user, type)) || "[]"),
  set: (user, type, data) => localStorage.setItem(KEY(user, type), JSON.stringify(data)),
  add: (user, type, item) => {
    const arr = storage.get(user, type);
    arr.unshift({ ...item, id: item.id || Date.now(), createdAt: new Date().toISOString() });
    storage.set(user, type, arr);
    return arr;
  },
  remove: (user, type, id) => {
    const arr = storage.get(user, type).filter((i) => i.id !== id);
    storage.set(user, type, arr);
    return arr;
  },
  update: (user, type, id, data) => {
    const arr = storage.get(user, type).map((i) => (i.id === id ? { ...i, ...data } : i));
    storage.set(user, type, arr);
    return arr;
  },
};