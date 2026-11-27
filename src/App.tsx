import "./App.css";
import { useState } from "react";

import Dashboard from "./pages/Dashboard";
import Habits from "./pages/Habits";
import History from "./pages/History";
import Sidebar from "./components/Sidebar";

type Page = "Dashboard" | "Habits" | "History";

function App() {
  const [currentPage, setCurrentPage] = useState<Page>("Dashboard");

  const renderPage = () => {
    switch (currentPage) {
      case "Dashboard":
        return <Dashboard />;

      case "Habits":
        return <Habits />;

      case "History":
        return <History />;

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app">
      <Sidebar
        currentPage={currentPage}
        onPageChange={setCurrentPage}
      />

      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;