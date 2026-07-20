import React from 'react';

interface LoadingSkeletonProps {
  className?: string;
  height?: string;
  width?: string;
  variant?: 'text' | 'rectangular' | 'circular';
  animation?: 'pulse' | 'wave' | 'none';
  style?: React.CSSProperties;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  className = '',
  height = 'h-4',
  width = 'w-full',
  variant = 'text',
  animation = 'pulse',
  style
}) => {
  const baseClasses = 'bg-gray-200 rounded';
  const animationClass = animation === 'pulse' ? 'animate-pulse' : animation === 'wave' ? 'animate-shimmer' : '';

  const variantClasses = {
    text: 'rounded',
    rectangular: 'rounded-md',
    circular: 'rounded-full'
  };

  return (
    <div
      className={`${baseClasses} ${variantClasses[variant]} ${animationClass} ${height} ${width} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
};

// Predefined skeleton components for common use cases
export const PatientCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow p-6 space-y-4">
    <div className="flex items-center space-x-4">
      <LoadingSkeleton variant="circular" width="w-12 h-12" />
      <div className="flex-1 space-y-2">
        <LoadingSkeleton height="h-4" width="w-3/4" />
        <LoadingSkeleton height="h-3" width="w-1/2" />
      </div>
    </div>
    <div className="space-y-2">
      <LoadingSkeleton height="h-3" width="w-full" />
      <LoadingSkeleton height="h-3" width="w-5/6" />
    </div>
  </div>
);

export const VitalSignsSkeleton: React.FC = () => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    {[...Array(4)].map((_, i) => (
      <div key={i} className="bg-white rounded-lg shadow p-4">
        <LoadingSkeleton height="h-8" width="w-16" className="mb-2" />
        <LoadingSkeleton height="h-6" width="w-20" />
      </div>
    ))}
  </div>
);

export const AlertCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow p-4 border-l-4 border-gray-200">
    <div className="flex items-start space-x-3">
      <LoadingSkeleton variant="circular" width="w-8 h-8" />
      <div className="flex-1 space-y-2">
        <LoadingSkeleton height="h-4" width="w-3/4" />
        <LoadingSkeleton height="h-3" width="w-full" />
        <LoadingSkeleton height="h-3" width="w-2/3" />
      </div>
    </div>
  </div>
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6">
    {/* Header */}
    <div className="flex justify-between items-center">
      <LoadingSkeleton height="h-8" width="w-48" />
      <LoadingSkeleton height="h-10" width="w-32" />
    </div>

    {/* Stats Cards */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-white rounded-lg shadow p-6">
          <LoadingSkeleton height="h-6" width="w-24" className="mb-2" />
          <LoadingSkeleton height="h-8" width="w-16" />
        </div>
      ))}
    </div>

    {/* Recent Activity */}
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b">
        <LoadingSkeleton height="h-6" width="w-32" />
      </div>
      <div className="p-6 space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center space-x-4">
            <LoadingSkeleton variant="circular" width="w-10 h-10" />
            <div className="flex-1 space-y-2">
              <LoadingSkeleton height="h-4" width="w-3/4" />
              <LoadingSkeleton height="h-3" width="w-1/2" />
            </div>
            <LoadingSkeleton height="h-3" width="w-16" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="bg-white rounded-lg shadow overflow-hidden">
    {/* Header */}
    <div className="border-b p-4">
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <LoadingSkeleton key={i} height="h-4" />
        ))}
      </div>
    </div>

    {/* Rows */}
    <div className="divide-y">
      {[...Array(rows)].map((_, rowIndex) => (
        <div key={rowIndex} className="p-4">
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, colIndex) => (
              <LoadingSkeleton key={colIndex} height="h-4" />
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const ChartSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex justify-between items-center mb-4">
      <LoadingSkeleton height="h-6" width="w-32" />
      <LoadingSkeleton height="h-8" width="w-24" />
    </div>

    {/* Chart Area */}
    <div className="h-64 flex items-end justify-between space-x-2">
      {[...Array(12)].map((_, i) => (
        <div key={i} className="flex-1">
          <LoadingSkeleton
            height="h-32"
            width="w-full"
            className="mb-2"
            style={{ height: `${Math.random() * 100 + 20}px` }}
          />
          <LoadingSkeleton height="h-3" width="w-full" />
        </div>
      ))}
    </div>
  </div>
);

export default LoadingSkeleton;
