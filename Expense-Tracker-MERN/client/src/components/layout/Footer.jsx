import { Link } from 'react-router-dom';
import { Twitter, Github, Linkedin } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import MagneticButton from '../landing/MagneticButton';
import { BRAND } from '../../config/brand';

const footerColumns = [
  {
    title: 'Product',
    links: [
      { label: 'Features', to: '/features' },
      { label: 'Pricing', to: '/pricing' },
      { label: 'Updates', to: '/about#updates' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help Center', to: '/help' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Terms & Conditions', to: '/terms' },
      { label: 'Refund Policy', to: '/refund-policy' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Login', to: '/login' },
      { label: 'Register', to: '/register' },
      { label: 'About', to: '/about' },
    ],
  },
];

const configuredSocials = [
  { Icon: Twitter, href: import.meta.env.VITE_SOCIAL_TWITTER, label: 'Twitter' },
  { Icon: Github, href: import.meta.env.VITE_SOCIAL_GITHUB, label: 'GitHub' },
  { Icon: Linkedin, href: import.meta.env.VITE_SOCIAL_LINKEDIN, label: 'LinkedIn' },
].filter((item) => Boolean(item.href));

export default function Footer() {
  return (
    <footer className="relative z-10 mx-auto w-full max-w-7xl px-5 pb-12 pt-4 sm:px-8">
      <div className="rounded-[32px] border border-[#E8E5F0] dark:border-white/10 bg-white/95 dark:bg-[#160d24]/85 p-10 text-[#6B667A] dark:text-slate-300 shadow-[0_8px_28px_rgba(23,19,38,0.045)] dark:shadow-2xl backdrop-blur-xl sm:p-12 transition-colors duration-300">
        {/* Top CTA strip */}
        <div className="flex flex-col gap-6 border-b border-[#E8E5F0] dark:border-white/10 pb-10 md:flex-row md:items-center md:justify-between transition-colors">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-[#6D4AFF] dark:text-yellow-400 transition-colors">
              Ready to get started?
            </p>
            <p className="mt-2 text-2xl font-semibold text-[#171326] dark:text-white transition-colors">
              Build smarter financial habits with {BRAND.name}.
            </p>
          </div>
          <Link to="/register" id="footer-cta">
            <MagneticButton type="button" variant="primary" className="px-6 py-3 text-sm font-bold">
              Get Started Free
            </MagneticButton>
          </Link>
        </div>

        {/* Links grid */}
        <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {/* Brand */}
          <div className="space-y-4 lg:col-span-1">
            <Link to="/" className="inline-flex items-center transition-opacity hover:opacity-90">
              <BrandLogo variant="full" size="sm" surface="auto" />
            </Link>
            <p className="text-sm leading-6 text-[#6B667A] dark:text-slate-400 transition-colors">
              {BRAND.description}
            </p>
            {configuredSocials.length > 0 && (
              <div className="flex gap-3">
                {configuredSocials.map(({ Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E8E5F0] dark:border-white/20 bg-[#F8F7FF] dark:bg-white/5 text-[#6D4AFF] dark:text-slate-400 shadow-sm transition hover:border-[#6D4AFF] hover:bg-[#F0EBFF] dark:hover:border-yellow-400 dark:hover:text-yellow-400"
                  >
                    <Icon size={14} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link columns */}
          {footerColumns.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-bold uppercase tracking-widest text-[#171326] dark:text-white transition-colors">
                {col.title}
              </p>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-[#6B667A] dark:text-slate-400 transition hover:text-[#6D4AFF] dark:hover:text-yellow-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E8E5F0] dark:border-white/10 pt-8 text-xs text-[#6B667A] dark:text-slate-400 sm:flex-row transition-colors">
          <p>© {new Date().getFullYear()} {BRAND.copyrightName}. All rights reserved.</p>
          <div className="flex flex-wrap gap-5">
            <Link to="/privacy-policy" className="hover:text-[#6D4AFF] dark:hover:text-yellow-400 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-[#6D4AFF] dark:hover:text-yellow-400 transition-colors">Terms &amp; Conditions</Link>
            <Link to="/refund-policy" className="hover:text-[#6D4AFF] dark:hover:text-yellow-400 transition-colors">Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
