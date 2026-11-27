
import "./App.css";
import { useState } from "react";

import Backup from "./pages/Backup";
import Dashboard from "./pages/Dashboard";
import Habits from "./pages/Habits";
import History from "./pages/History";
import Sidebar from "./components/Sidebar";
import { useHabits } from "./hooks/useHabits";

type Page = "Dashboard" | "Habits" | "History" | "Backup";

function App() {
  const [currentPage, setCurrentPage] = useState<Page>("Dashboard");

  // アプリ全体のデータを管理する
  const { data, setData } = useHabits();

  const renderPage = () => {
    switch (currentPage) {
      case "Dashboard":
        return <Dashboard data={data} setData={setData} />;

      case "Habits":
        return <Habits data={data} setData={setData} />;

      case "History":
        return <History data={data} setData={setData} />;

      case "Backup":
        return <Backup data={data} setData={setData} />;

      default:
        return <Dashboard data={data} setData={setData} />;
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
