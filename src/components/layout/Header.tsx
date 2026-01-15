import { Logo } from './Logo';
import { Button } from '@/components/ui/button';
import { LogOut, User } from 'lucide-react';
import { useWizard } from '@/contexts/WizardContext';
import { useNavigate } from 'react-router-dom';

export function Header() {
  const { currentUser, setIsAuthenticated, setCurrentUser } = useWizard();
  const navigate = useNavigate();

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card card-shadow">
      <div className="flex h-16 items-center justify-between px-6">
        <Logo />
        <h1 className="text-lg font-semibold text-foreground">
          PayEquity Compliance Manager
        </h1>
        <div className="flex items-center gap-4">
          {currentUser && (
            <>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>{currentUser}</span>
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
