import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Building2,
  ChevronDown,
  Database,
  Download,
  FileBarChart,
  FileCheck,
  FileText,
  Globe,
  Landmark,
  LayoutDashboard,
  LineChart,
  Radio,
  Search,
  Settings,
  ShoppingCart,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { AppearanceSettings } from './AppearanceSettings';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const searchParams = React.useMemo(() => new URLSearchParams(location.search), [location.search]);

  const primaryNavItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/search', label: 'Search', icon: Search },
    { path: '/companies', label: 'Companies', icon: Building2 },
    { path: '/remote-edgar', label: 'Remote', icon: Radio },
  ];

  const formNavItems = React.useMemo(() => ([
    { path: '/search', to: '/search?formType=10-K&autoSearch=1', label: '10-K', icon: FileText, isActive: location.pathname === '/search' && searchParams.get('formType') === '10-K' },
    { path: '/search', to: '/search?formType=10-Q&autoSearch=1', label: '10-Q', icon: FileText, isActive: location.pathname === '/search' && searchParams.get('formType') === '10-Q' },
    { path: '/form3', label: 'Form 3', icon: UserPlus },
    { path: '/form4', label: 'Form 4', icon: TrendingUp },
    { path: '/form5', label: 'Form 5', icon: FileCheck },
    { path: '/form6k', label: '6-K', icon: Globe },
    { path: '/form20f', label: '20-F', icon: FileBarChart },
    { path: '/form8k', label: '8-K', icon: FileText },
    { path: '/form13f', label: '13F', icon: Briefcase },
    { path: '/form13dg', label: '13D/G', icon: Users },
  ]), [location.pathname, searchParams]);

  const analysisNavItems = React.useMemo(() => ([
    { path: '/analysis/dividend-viability', label: 'Dividend Viability', icon: Landmark },
    { path: '/companies', label: 'Fundamentals', icon: LineChart },
    { path: '/insider-activity', label: 'Insider Activity', icon: ShoppingCart },
    { path: '/political-trades', label: 'Political Trades', icon: Landmark },
  ]), []);

  const secondaryNavItems = [
    { path: '/alerts', label: 'Alerts', icon: Bell },
    { path: '/downloads', label: 'Downloads', icon: Download },
    { path: '/usaspending-downloads', label: 'USAspending', icon: Landmark },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  const isPathActive = React.useCallback((path: string) => (
    path === '/companies'
      ? location.pathname.startsWith('/companies')
      : location.pathname === path || location.pathname.startsWith(`${path}/`)
  ), [location.pathname]);

  const isFormActive = React.useMemo(
    () => formNavItems.some((item) => item.isActive ?? location.pathname === item.path),
    [formNavItems, location.pathname],
  );
  const isAnalysisActive = React.useMemo(
    () => location.pathname === '/insider-purchases' || analysisNavItems.some((item) => isPathActive(item.path)),
    [analysisNavItems, isPathActive, location.pathname],
  );
  const navItems = [...primaryNavItems, ...secondaryNavItems];

  const fullWidthRoutes = ['/usaspending-downloads'];
  const isFullWidthRoute = fullWidthRoutes.includes(location.pathname);
  const isSettingsRoute = location.pathname === '/settings';

  const desktopNavClass = (isActive: boolean) => (
    `edgar-nav-link${isActive ? ' edgar-nav-link-active' : ''} flex items-center gap-2 px-3 py-2 shrink-0 whitespace-nowrap transition-colors`
  );

  const iconNavClass = (isActive: boolean) => (
    `edgar-nav-link${isActive ? ' edgar-nav-link-active' : ''} flex h-10 w-10 items-center justify-center shrink-0 transition-colors`
  );

  return (
    <div className="edgar-app-shell min-h-screen">
      <header className="edgar-topbar border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="edgar-topbar-inner flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="edgar-logo-mark w-8 h-8" />
              <span className="text-xl font-mono">edgar4j</span>
            </div>

            <nav className="hidden md:flex items-center gap-2 overflow-x-auto">
              {primaryNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = isPathActive(item.path);
                return (
                  <Link key={item.path} to={item.path} className={desktopNavClass(isActive)}>
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className={desktopNavClass(isFormActive)}>
                    <FileText className="w-4 h-4" />
                    <span>Forms</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-52">
                  {formNavItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <DropdownMenuItem key={item.to ?? item.path} asChild>
                        <Link to={item.to ?? item.path} className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </Link>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className={desktopNavClass(isAnalysisActive)}>
                    <LineChart className="w-4 h-4" />
                    <span>Analysis</span>
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-52">
                  {analysisNavItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <DropdownMenuItem key={item.path} asChild>
                        <Link to={item.path} className="flex items-center gap-2">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </Link>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              {secondaryNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-label={item.label}
                    title={item.label}
                    className={iconNavClass(isActive)}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="sr-only">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <div className="edgar-user-avatar w-8 h-8 rounded-full flex items-center justify-center">
                <span className="text-sm">U</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="edgar-mobile-nav md:hidden border-t overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-4 py-2 min-w-max">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = isPathActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`edgar-nav-link${isActive ? ' edgar-nav-link-active' : ''} flex flex-col items-center gap-1 px-2 py-3`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-xs">{item.label}</span>
                </Link>
              );
            })}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className={`edgar-nav-link${isFormActive ? ' edgar-nav-link-active' : ''} flex flex-col items-center gap-1 px-2 py-3`}>
                  <FileText className="w-5 h-5" />
                  <span className="text-xs">Forms</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {formNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem key={item.to ?? item.path} asChild>
                      <Link to={item.to ?? item.path} className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className={`edgar-nav-link${isAnalysisActive ? ' edgar-nav-link-active' : ''} flex flex-col items-center gap-1 px-2 py-3`}>
                  <LineChart className="w-5 h-5" />
                  <span className="text-xs">Analysis</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {analysisNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem key={item.path} asChild>
                      <Link to={item.path} className="flex items-center gap-2">
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <main
        className={`edgar-main${isSettingsRoute ? ' edgar-settings-route' : ''} mx-auto px-4 sm:px-6 lg:px-8 ${isFullWidthRoute ? 'max-w-none' : 'max-w-7xl'}`}
      >
        {isSettingsRoute && <AppearanceSettings />}
        {children}
      </main>
    </div>
  );
}
