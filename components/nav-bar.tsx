import Link from "next/link";
import { NavigationMenu, NavigationMenuList } from "@/components/ui/navigation-menu";
import { NavAuth } from "@/components/nav-auth";
import { ThemeToggle } from "@/components/theme-toggle";

export function NavBar() {
  return (
    <nav className="w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Link href="/" className="font-bold text-xl tracking-tight text-foreground">
            Wikimasters
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <NavigationMenu>
            <NavigationMenuList className="flex items-center gap-2">
              <NavAuth />
            </NavigationMenuList>
          </NavigationMenu>
        </div>
      </div>
    </nav>
  );
}
