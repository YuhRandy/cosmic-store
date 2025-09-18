import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, isAuthenticated, userRole }) => {
  if (!isAuthenticated) {
    // Not logged in → go to login page
    return <Navigate to="/login" replace />;
  }

  if (userRole !== "vendor") {
    // Logged in but not a vendor → go to no access page
    return <Navigate to="/no-access" replace />;
  }

  return children; // Show the dashboard
};

export default ProtectedRoute;