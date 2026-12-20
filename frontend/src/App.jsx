import { Routes, Route } from "react-router";

import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import MyRequests from "./pages/MyRequests";
import NewRequest from "./pages/NewRequest";
import RequestDetail from "./pages/RequestDetail";

function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="my-requests" element={<MyRequests />} />
          <Route path="new-request" element={<NewRequest />} />
          <Route path="my-requests/:id" element={<RequestDetail />} />
        </Route>
      </Route>
    </Routes>
  );
}
export default App;
