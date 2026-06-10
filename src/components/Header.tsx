import { Link, useNavigate } from "@tanstack/react-router";
import logo from "@/assets/mytakeout-logo.svg.asset.json";
import { useAuth, logout } from "@/lib/store";
import { Button } from "@/components/ui/button";

export function Header() {
  const user = useAuth();
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo.url} alt="MyTakeout" className="h-14 w-auto" />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link to="/" className="text-foreground/80 hover:text-foreground" activeOptions={{ exact: true }} activeProps={{ className: "text-brand" }}>Home</Link>
          <Link to="/map" className="text-foreground/80 hover:text-foreground" activeProps={{ className: "text-brand" }}>Map</Link>
          <Link to="/add" className="text-foreground/80 hover:text-foreground" activeProps={{ className: "text-brand" }}>Add restaurant</Link>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <>
              {user.role === "restaurant" || user.role === "admin" ? (
                <Link to="/restaurant-dashboard" className="hidden rounded-full border border-border bg-muted/50 px-3 py-2 text-sm font-medium text-foreground hover:bg-muted md:inline-flex">Dashboard</Link>
              ) : null}
              {user.role === "admin" ? (
                <Link to="/admin" className="hidden rounded-full border border-border bg-muted/50 px-3 py-2 text-sm font-medium text-foreground hover:bg-muted md:inline-flex">Admin</Link>
              ) : null}
              <span className="hidden text-sm text-muted-foreground sm:inline">Hi, {user.name.split(" ")[0]}</span>
              <Button variant="outline" size="sm" onClick={() => { logout(); navigate({ to: "/" }); }}>Log out</Button>
            </>
          ) : (
            <Button size="sm" className="bg-brand text-brand-foreground hover:bg-brand/90" onClick={() => navigate({ to: "/login" })}>
              Log in
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
