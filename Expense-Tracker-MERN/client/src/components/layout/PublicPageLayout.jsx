import { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

export default function PublicPageLayout({ children }) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6FA] dark:bg-fintech-dark text-[#171326] dark:text-white transition-colors duration-300 overflow-x-hidden">
      <Navbar />
      <main className="flex-1 w-full pt-10 pb-12">{children}</main>
      <Footer />
    </div>
  );
}
