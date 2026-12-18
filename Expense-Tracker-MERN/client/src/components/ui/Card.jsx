export default function Card({ className = '', children }) {
  return (
    <div className={`rounded-[28px] border border-[#E8E5F0] dark:border-white/10 bg-white dark:bg-fintech-card/80 p-6 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-glass ${className}`}>
      {children}
    </div>
  );
}
