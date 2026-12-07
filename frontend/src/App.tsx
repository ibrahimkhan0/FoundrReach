
import Onboarding from "./pages/Onboarding";
import Profile from "./pages/Profile";
import Startups from "./pages/Startups";
import Discover from "./pages/Discover";
import ComposeEmail from "./pages/ComposeEmail";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import FounderDetails from "./pages/FounderDetails";
import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Messages from "./pages/Messages";
import Pipeline from "./pages/Pipeline";
import Settings from "./pages/Settings";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />

          <Route path="discover" element={<Discover />} />

          <Route path="discover/:id" element={<FounderDetails />} />

          <Route path="compose/:id" element={<ComposeEmail />} />

          <Route path="startups" element={<Startups />} />

          <Route path="pipeline" element={<Pipeline />} />

          <Route path="messages" element={<Messages />} />

          <Route path="profile" element={<Profile />} />

          <Route path="onboarding" element={<Onboarding />} />

          <Route path="settings" element={<Settings />} />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
