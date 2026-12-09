import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserData {
  id: string;
  nome: string;
  email: string;
  perfil_id: string;
  perfil_nome: string;
  permissoes: string[];
  is_admin: boolean;
}

interface AppStore {
  // Property
  selectedPropertyId: string | null;
  setSelectedPropertyId: (id: string | null) => void;
  clearSelectedProperty: () => void;

  // User & Permissions
  userData: UserData | null;
  setUserData: (data: UserData) => void;
  clearUserData: () => void;

  // Permission helpers
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Property state
      selectedPropertyId: null,
      setSelectedPropertyId: (id: string | null) =>
        set({ selectedPropertyId: id }),
      clearSelectedProperty: () => set({ selectedPropertyId: null }),

      // User state
      userData: null,
      setUserData: (data: UserData) => set({ userData: data }),
      clearUserData: () => set({ userData: null, selectedPropertyId: null }),

      // Permission helpers
      hasPermission: (permission: string) => {
        const { userData } = get();
        if (!userData) return false;
        if (userData.is_admin) return true;

        // Normalize to uppercase for comparison
        const normalizedPermissions = (userData.permissoes || []).map((p) =>
          p.toUpperCase(),
        );
        if (normalizedPermissions.includes(permission.toUpperCase())) return true;

        const role = userData.perfil_nome.trim().toUpperCase();
        if (role === "ADMINISTRADOR" || role === "ADMIN" || role === "SUPER") {
          return true;
        }
        if (role === "CONSULTOR") {
          return ["USUARIO_", "PROPRIEDADE_", "TANQUE_", "LEITURA_"].some(
            (prefix) => permission.toUpperCase().startsWith(prefix),
          ) || ["PERFIL_LISTAR", "PERFIL_DETALHAR"].includes(permission.toUpperCase());
        }
        if (["CLIENTE", "USUARIO", "OPERADOR"].includes(role)) {
          return ["PROPRIEDADE_LISTAR", "PROPRIEDADE_DETALHAR", "TANQUE_LISTAR", "TANQUE_DETALHAR", "LEITURA_LISTAR", "LEITURA_DETALHAR", "LEITURA_POR_TANQUE", "LEITURA_CRIAR"].includes(permission.toUpperCase());
        }
        return false;
      },

      hasAnyPermission: (permissions: string[]) => {
        return permissions.some((permission) => get().hasPermission(permission));
      },

      hasAllPermissions: (permissions: string[]) => {
        return permissions.every((permission) => get().hasPermission(permission));
      },
    }),
    {
      name: "app-storage",
    },
  ),
);

// Backward compatibility - keep the old hook name
export const usePropertyStore = useAppStore;
