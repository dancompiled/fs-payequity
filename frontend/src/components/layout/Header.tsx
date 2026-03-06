import { Logo } from './Logo';
import { Button } from '@/components/ui/button';
import { LogOut, User, LayoutDashboard, Users, Building2, FileText, Settings } from 'lucide-react';
import { useWizard } from '@/contexts/WizardContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

export function Header() {
  const { currentUser, setIsAuthenticated, setCurrentUser } = useWizard();
  const { user: authUser, logout: authLogout, isAuthenticated: apiAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await authLogout();
    } catch {}
    setIsAuthenticated(false);
    setCurrentUser(null);
    navigate('/');
  };

  const displayUser = authUser?.full_name || authUser?.email || currentUser;
  const isLoggedIn = apiAuth || !!currentUser;

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/employees', label: 'Mitarbeiter', icon: Users },
    { path: '/job-architecture', label: 'Jobarchitektur', icon: Building2 },
    { path: '/reports', label: 'Reports', icon: FileText },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card card-shadow">
      <div className="flex h-16 items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Logo />
          {isLoggedIn && (
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => (
                <Button
                  key={item.path}
                  variant={location.pathname === item.path ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => navigate(item.path)}
                  className="gap-2"
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Button>
              ))}
            </nav>
          )}
        </div>
        <div className="flex items-center gap-4">
          {isLoggedIn && (
            <>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>{displayUser}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
