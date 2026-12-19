
import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
} from "react-router-dom";

import { useDispatch, useSelector } from "react-redux";

import {
  fetchCurrentUser,
  logout,
} from "./features/auth/authSlice";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Readings from "./pages/Readings";
import Reports from "./pages/Reports";

import {
  Droplets,
  LogOut,
  LayoutDashboard,
  ClipboardList,
  FileBarChart,
} from "lucide-react";

function DashboardLayout({ children }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const navItems = [
    {
      label: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "Manage Readings",
      path: "/readings",
      icon: ClipboardList,
    },
    {
      label: "Reports",
      path: "/reports",
      icon: FileBarChart,
    },
  ];

  return (
    <div className="min-h-screen bg-[#f8fafc]">

      {/* HEADER */}

      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-5 px-6 py-4 sm:px-10 lg:px-16 xl:px-20">

          {/* LOGO */}

          <NavLink to="/" className="flex items-center gap-3">
            <div className="rounded-xl bg-[#171717] p-2.5 text-white">
              <Droplets size={21} />
            </div>

            <span className="text-xl font-bold tracking-tight text-[#171717]">
              sweety<span className="text-blue-600">.</span>
            </span>
          </NavLink>

          {/* NAVIGATION */}

          <nav className="order-3 flex w-full items-center gap-2 overflow-x-auto sm:order-2 sm:w-auto">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                    }`
                  }
                >
                  <Icon size={17} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* USER AND LOGOUT */}

          <div className="order-2 flex items-center gap-4 sm:order-3">
            <span className="hidden text-sm font-medium text-slate-600 md:block">
              {user?.name || "User"}
            </span>

            <button
              onClick={() => dispatch(logout())}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-500 transition hover:bg-red-50 hover:text-red-600"
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>

        </div>
      </header>

      {/* PAGE CONTENT */}

      {children || <Dashboard />}

    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading, token } = useSelector(
    (state) => state.auth
  );

  if (token && !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Checking your session...
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading...
      </div>
    );
  }

  return isAuthenticated
    ? children
    : <Navigate to="/login" replace />;
}

function AppContent() {
  const dispatch = useDispatch();

  const { token, isAuthenticated } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (token && !isAuthenticated) {
      dispatch(fetchCurrentUser());
    }
  }, [token, isAuthenticated, dispatch]);

  if (token && !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Loading your Sweety workspace...
      </div>
    );
  }

  return (
    <Routes>

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      />

      <Route
        path="/readings"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Readings />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Reports />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <Login />
        }
      />

      <Route
        path="/register"
        element={
          isAuthenticated
            ? <Navigate to="/" replace />
            : <Register />
        }
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
