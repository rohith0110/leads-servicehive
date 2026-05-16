import type { ReactNode } from 'react';
import { TrendingUp } from 'lucide-react';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

/** Two-pane auth layout: marketing panel + form, collapses to one column. */
export function AuthShell({ title, subtitle, children }: AuthShellProps): JSX.Element {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Brand panel — hidden on small screens */}
      <div className="relative hidden overflow-hidden bg-brand-600 lg:flex lg:w-1/2 lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/40 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-brand-700/50 blur-3xl" />
        <div className="relative flex items-center gap-2.5 text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-lg font-bold backdrop-blur">
            G
          </div>
          <span className="text-lg font-bold">GigFlow</span>
        </div>
        <div className="relative text-white">
          <TrendingUp className="mb-6 h-12 w-12 opacity-90" />
          <h2 className="text-3xl font-bold leading-tight">
            Turn every lead into an opportunity.
          </h2>
          <p className="mt-3 max-w-md text-brand-100">
            A smart, fast dashboard to capture, filter and convert leads — built for sales
            teams that move quickly.
          </p>
        </div>
        <div className="relative text-sm text-brand-200">
          © {new Date().getFullYear()} GigFlow. All rights reserved.
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950 sm:px-6">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">
              G
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-white">GigFlow</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
