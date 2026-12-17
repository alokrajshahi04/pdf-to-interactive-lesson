import { Dashboard } from "../components/dashboard";

// Dashboard already reads credits and identity through HeaderActions. Do not
// display a second, simulated plan or account from browser storage.
export function DashboardWrapper() {
  return <Dashboard />;
}
