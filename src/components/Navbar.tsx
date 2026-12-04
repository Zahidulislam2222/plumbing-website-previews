import React, { useState, useEffect } from 'react';
import { Phone, Wrench, Menu, X } from 'lucide-react';
import { BUSINESS_CONFIG, CONTENT, t } from '../config/page.ts';
import { CallLink, ChannelIcon, CHANNEL_TEXT, MESSAGE_BUTTON_CLASS, MessageLink } from './ContactLink';

const copy = CONTENT.nav;

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileMenuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-nav pb-2.5 shadow-xl shadow-navy-deep/60'
          : 'bg-navy/80 backdrop-blur-sm pb-4 border-b border-cyan-500/10'
      }`}
    >
      {/* Preview notice: this page is a proposal for the business, not its official site */}
      <div className="bg-amber-400 text-slate-950 text-[11px] sm:text-xs font-semibold text-center px-3 py-1.5 mb-2.5">
        {t(copy.previewBanner)}{' '}
        <a
          href={BUSINESS_CONFIG.author.contactUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 font-black"
        >
          {BUSINESS_CONFIG.author.name}
        </a>
        {t(copy.previewBannerSuffix)}
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo & Brand: the link holds only the logo and the name, so its spoken name matches what is shown */}
          <div className="flex items-center gap-3">
            <a href="#top" className="flex items-center gap-3 group rounded-lg p-1">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-tr from-ocean to-aqua p-0.5 shadow-md shadow-cyan-500/30 group-hover:scale-105 transition-transform" aria-hidden="true">
                <span className="w-full h-full bg-navy rounded-[10px] flex items-center justify-center">
                  <Wrench className="w-5 h-5 text-aqua transform -rotate-12 group-hover:rotate-0 transition-transform" />
                </span>
              </span>
              <span className="font-heading font-black text-xl sm:text-2xl text-white tracking-tight">{BUSINESS_CONFIG.name}</span>
            </a>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6" aria-label={copy.sectionsAria}>
            {copy.links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-sm font-medium text-slate-200 hover:text-aqua transition-colors rounded px-1.5 py-0.5"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* Right Action Items */}
          <div className="hidden sm:flex items-center gap-3">
            <CallLink
              className="shine-sweep inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-sun text-slate-950 hover:brightness-110 px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-amber-500/25 transition-all transform active:scale-95"
            >
              <Phone className="w-4 h-4 fill-slate-950" aria-hidden="true" />
              <span>{copy.callNow}</span>
            </CallLink>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <CallLink
              className="p-2 rounded-lg bg-amber-500 text-slate-950 shadow-md font-bold text-xs flex items-center gap-1 sm:hidden"
            >
              <Phone className="w-3.5 h-3.5 fill-slate-950" aria-hidden="true" />
              <span>{copy.call}</span>
            </CallLink>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-200 hover:text-white bg-slate-800/80 border border-slate-700"
              aria-label={mobileMenuOpen ? copy.menuCloseAria : copy.menuAria}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div id="mobile-menu" className="md:hidden glass-nav mt-2 px-4 pt-4 pb-6 border-t border-cyan-500/20 space-y-3">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
            <span className="text-xs font-medium text-emerald-300">{BUSINESS_CONFIG.hoursText}</span>
            <span className="text-xs text-slate-400">{BUSINESS_CONFIG.region}</span>
          </div>

          <nav className="grid grid-cols-2 gap-2 py-1" aria-label={copy.sectionsAria}>
            {copy.links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-slate-800/90 hover:text-aqua transition-colors"
              >
                {link.name}
              </a>
            ))}
          </nav>

          <div className="pt-2 flex flex-col gap-2">
            <CallLink className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-sun text-slate-950 font-bold text-sm shadow-md">
              <Phone className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>{t(CONTENT.hero.callButton)}</span>
            </CallLink>

            <MessageLink className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl font-bold text-sm shadow-md ${MESSAGE_BUTTON_CLASS}`}>
              <ChannelIcon className="w-4 h-4" />
              <span>{CHANNEL_TEXT.buttonLong}</span>
            </MessageLink>
          </div>
        </div>
      )}
    </header>
  );
};
