import { useMemo } from "react";
import { 
  UserRole, 
  Permission, 
  UserPermissions, 
  defaultRolePermissions 
} from "@/types";

interface UserWithPermissions {
  role: UserRole;
  permissionOverrides?: Partial<UserPermissions>;
}

/**
 * Hook to compute effective permissions for a user.
 * Combines role-based defaults with per-user overrides.
 */
export const usePermissions = (user: UserWithPermissions | null) => {
  const effectivePermissions = useMemo<UserPermissions>(() => {
    if (!user) {
      // Return all false if no user
      return Object.keys(defaultRolePermissions.employee).reduce((acc, key) => {
        acc[key as Permission] = false;
        return acc;
      }, {} as UserPermissions);
    }

    // Start with role defaults
    const roleDefaults = defaultRolePermissions[user.role] || defaultRolePermissions.employee;
    
    // Apply overrides if any
    if (user.permissionOverrides) {
      return {
        ...roleDefaults,
        ...user.permissionOverrides,
      };
    }

    return roleDefaults;
  }, [user]);

  const hasPermission = (permission: Permission): boolean => {
    return effectivePermissions[permission] ?? false;
  };

  const hasAnyPermission = (permissions: Permission[]): boolean => {
    return permissions.some(p => effectivePermissions[p]);
  };

  const hasAllPermissions = (permissions: Permission[]): boolean => {
    return permissions.every(p => effectivePermissions[p]);
  };

  return {
    permissions: effectivePermissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
};

/**
 * Utility function to get effective permissions without hook
 */
export const getEffectivePermissions = (
  role: UserRole,
  overrides?: Partial<UserPermissions>
): UserPermissions => {
  const roleDefaults = defaultRolePermissions[role] || defaultRolePermissions.employee;
  
  if (overrides) {
    return {
      ...roleDefaults,
      ...overrides,
    };
  }

  return roleDefaults;
};

/**
 * Get list of all permission keys
 */
export const getAllPermissions = (): Permission[] => {
  return Object.keys(defaultRolePermissions.admin) as Permission[];
};