
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import PagePlaceholder from "./components/ui/PagePlaceholder";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />

          <Route
            path="discover"
            element={
              <PagePlaceholder
                title="Discover Founders"
                description="Find founders who align with your background and career interests."
              />
            }
          />

          <Route
            path="discover/:id"
            element={
              <PagePlaceholder
                title="Founder Profile"
                description="Explore professional background and common interests."
              />
            }
          />

          <Route
            path="startups"
            element={
              <PagePlaceholder
                title="Startup Directory"
                description="Explore promising Indian startups."
              />
            }
          />

          <Route
            path="pipeline"
            element={
              <PagePlaceholder
                title="Outreach Pipeline"
                description="Manage and track your outreach journey."
              />
            }
          />

          <Route
            path="messages"
            element={
              <PagePlaceholder
                title="Messages"
                description="Review drafts and manage email outreach."
              />
            }
          />

          <Route
            path="profile"
            element={
              <PagePlaceholder
                title="My Profile"
                description="Manage your background, skills and career preferences."
              />
            }
          />

          <Route
            path="onboarding"
            element={
              <PagePlaceholder
                title="Build Your Profile"
                description="Upload your resume and discover personalised matches."
              />
            }
          />

          <Route
            path="settings"
            element={
              <PagePlaceholder
                title="Settings"
                description="Manage your account and outreach preferences."
              />
            }
          />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
