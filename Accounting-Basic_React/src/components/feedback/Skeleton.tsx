interface SkeletonProps {
  width?: string;
  height?: string;
  count?: number;
}

export function Skeleton({ width = '100%', height = '20px', count = 1 }: SkeletonProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-2)' }}>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          style={{
            width,
            height,
            backgroundColor: 'var(--color-surface-sunken)',
            borderRadius: 'var(--radius-md)',
            animation: 'pulse 1.5s ease-in-out infinite',
          }}
        />
      ))}
      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }`}</style>
    </div>
  );
}
