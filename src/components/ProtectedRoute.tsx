import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { UserRole } from "@/types";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const { user, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    // Redirect to the user's appropriate dashboard
    const dashboardPath = getDashboardPath(role);
    return <Navigate to={dashboardPath} replace />;
  }

  return <>{children}</>;
};

export const getDashboardPath = (role: UserRole): string => {
  switch (role) {
    case "admin":
    case "admin-secretary":
    case "admin-accounting":
      return "/dashboard/admin";
    case "manager":
      return "/dashboard/manager";
    case "employee":
      return "/dashboard/employee";
    case "partner":
      return "/dashboard/partner";
    case "regional-partner":
      return "/dashboard/regional-partner";
    default:
      return "/dashboard/employee";
  }
};
