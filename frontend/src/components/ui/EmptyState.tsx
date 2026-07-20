import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, subtitle, description, action }: EmptyStateProps) {
  const text = subtitle || description;
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 bg-surface-hover rounded-full flex items-center justify-center mb-6 border border-border/50">
        <Icon className="w-8 h-8 text-text-muted" />
      </div>
      <h3 className="text-xl font-semibold text-text-primary mb-2">{title}</h3>
      {text && <p className="text-text-secondary max-w-sm mb-6">{text}</p>}
      {action && <div>{action}</div>}
    </div>
  );
}
