
import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Discover from "./pages/Discover";
import EmailDrafts from "./pages/EmailDrafts";
import OutreachHistory from "./pages/OutreachHistory";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";

export default function App() {

  return (
    <>
      {/* Global Toast Notifications */}

      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={10}
        toastOptions={{
          duration: 4000,

          style: {
            borderRadius: "12px",
            padding: "14px 18px",
            fontSize: "14px",
            fontWeight: "500"
          },

          success: {
            duration: 4000,
            style: {
              background: "#16a34a",
              color: "#ffffff"
            },
            iconTheme: {
              primary: "#ffffff",
              secondary: "#16a34a"
            }
          },

          error: {
            duration: 5000,
            style: {
              background: "#dc2626",
              color: "#ffffff"
            },
            iconTheme: {
              primary: "#ffffff",
              secondary: "#dc2626"
            }
          }
        }}
      />

      <Routes>

        {/* Public routes */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* Protected routes */}

        <Route element={<ProtectedRoute />}>

          <Route element={<DashboardLayout />}>

            <Route
              path="/dashboard"
              element={<Dashboard />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />

            <Route
              path="/discover"
              element={<Discover />}
            />

            <Route
              path="/emails"
              element={<EmailDrafts />}
            />

            <Route
              path="/outreach"
              element={<OutreachHistory />}
            />

          </Route>

        </Route>

        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="*"
          element={<Navigate to="/dashboard" replace />}
        />

      </Routes>
    </>
  );
}
