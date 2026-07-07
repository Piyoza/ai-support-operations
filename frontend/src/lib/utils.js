import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('en-ZA', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

export const statusColors = {
  Pending: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  'In Progress': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
  'Waiting Review': 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  Resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  Closed: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
};

export const priorityColors = {
  Low: 'text-slate-600',
  Medium: 'text-blue-600',
  High: 'text-orange-600',
  Critical: 'text-red-600 font-semibold',
};

export const sourceColors = {
  portal: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200',
  chatbot: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200',
  email: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
  api: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200',
};
