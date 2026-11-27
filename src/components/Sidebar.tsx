type Page = "Dashboard" | "Habits" | "History" | "Backup";

type SidebarProps = {
  currentPage: Page;
  onPageChange: (page: Page) => void;
};

const menuItems: { name: Page; label: string }[] = [
  { name: "Dashboard", label: "ダッシュボード" },
  { name: "Habits", label: "習慣管理" },
  { name: "History", label: "履歴" },
  { name: "Backup", label: "バックアップ" },
];

function Sidebar({ currentPage, onPageChange }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>Habit Flow</h2>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <button
            key={item.name}
            className={`sidebar-link ${
              currentPage === item.name ? "active" : ""
            }`}
            onClick={() => onPageChange(item.name)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;