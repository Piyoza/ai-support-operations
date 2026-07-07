import { cn } from '../../lib/utils';

export function AuthPortalTabs({ portal, onChange }) {
  return (
    <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
      <button
        type="button"
        onClick={() => onChange('user')}
        className={cn(
          'rounded-md py-2 text-sm font-medium transition-colors',
          portal === 'user' ? 'bg-white text-blue-700 shadow dark:bg-slate-900 dark:text-blue-300' : 'text-slate-600 dark:text-slate-400'
        )}
      >
        User Portal
      </button>
      <button
        type="button"
        onClick={() => onChange('admin')}
        className={cn(
          'rounded-md py-2 text-sm font-medium transition-colors',
          portal === 'admin' ? 'bg-white text-blue-700 shadow dark:bg-slate-900 dark:text-blue-300' : 'text-slate-600 dark:text-slate-400'
        )}
      >
        Admin Portal
      </button>
    </div>
  );
}
