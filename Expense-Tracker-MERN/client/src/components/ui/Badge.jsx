export default function Badge({ children, className = '' }) {
  return (
    <div className={`inline-flex items-center rounded-full bg-white dark:bg-white/10 border border-[#E8E5F0] dark:border-white/10 px-4 py-2 text-sm font-medium text-[#171326] dark:text-white shadow-sm ${className}`}>
      {children}
    </div>
  );
}
