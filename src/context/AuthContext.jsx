import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext();

function safeParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    return safeParse(localStorage.getItem("user"));
  });

  const signup = (name, email, password) => {
    const users = safeParse(localStorage.getItem("users")) || [];

    if (users.find((u) => u.email === email)) {
      throw new Error("User already exists");
    }

    const newUser = { id: Date.now(), name, email, password };
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    const { password: _, ...safeUser } = newUser;
    localStorage.setItem("user", JSON.stringify(safeUser));
    setUser(safeUser);

    return safeUser;
  };

  const login = (email, password) => {
    const users = safeParse(localStorage.getItem("users")) || [];
    const found = users.find((u) => u.email === email && u.password === password);

    if (!found) throw new Error("Invalid credentials");

    const { password: _, ...safeUser } = found;
    localStorage.setItem("user", JSON.stringify(safeUser));
    setUser(safeUser);

    return safeUser;
  };

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  const resetPassword = (email, newPassword) => {
    const users = safeParse(localStorage.getItem("users")) || [];
    const idx = users.findIndex((u) => u.email === email);
    if (idx === -1) throw new Error("Email not found");

    users[idx].password = newPassword;
    localStorage.setItem("users", JSON.stringify(users));
  };

  const updateProfile = (data) => {
    const updated = { ...user, ...data };
    setUser(updated);
    localStorage.setItem("user", JSON.stringify(updated));

    const users = safeParse(localStorage.getItem("users")) || [];
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...data };
      localStorage.setItem("users", JSON.stringify(users));
    }
  };

  const value = useMemo(
    () => ({ user, signup, login, logout, resetPassword, updateProfile }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);