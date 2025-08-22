"use client";
import { useAuth } from "@/contexts/AuthContext";
import AccountAvatar from "./AccountAvatar";
import MobileNavMenu from "./MobileNavMenu";
import NavMenu from "./NavMenu";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  return (
    <header className="flex w-full items-center justify-between px-2 sm:px-4 lg:px-8 border-b-2 py-0 h-20">
      <NavMenu isAuthenticated={isAuthenticated} />
      <MobileNavMenu isAuthenticated={isAuthenticated} />

      {(() => {
        if (isAuthenticated) {
          return <AccountAvatar user={user!} logout={logout} />;
        } else {
          return (
            <div className="flex gap-2">
              <div className="flex gap-2">
                <Button variant="secondary" asChild>
                  <Link href="/auth/login">Sign In</Link>
                </Button>
                <Button asChild>
                  <Link href="/auth/register">Sign Up</Link>
                </Button>
              </div>
            </div>
          );
        }
      })()}
    </header>
  );
}
export default Header;
