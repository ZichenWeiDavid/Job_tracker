import { NavLink } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import { DataMenu } from "@/components/data-menu";

const tabs = [
  { to: "/applications", label: "Applications" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/categories", label: "Categories" },
];

export function NavBar() {
  return (
    <header className="border-b">
      <nav className="flex h-12 items-center gap-1 px-4">
        <div className="mr-6 flex items-center gap-2 font-semibold">
          <Briefcase className="h-4 w-4" />
          Job Tracker
        </div>
        {tabs.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            className={({ isActive }) =>
              cn(
                "rounded-md px-3 py-1.5 text-sm transition-colors",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )
            }
          >
            {tab.label}
          </NavLink>
        ))}
        <div className="ml-auto">
          <DataMenu />
        </div>
      </nav>
    </header>
  );
}
