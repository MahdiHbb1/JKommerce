import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTranslation } from '../../hooks/useTranslation';
import SearchBar from '../SearchBar/SearchBar';
import CartDrawer from '../Cart/CartDrawer';
import LanguageToggle from '../LanguageToggle/LanguageToggle';
import Icon from '../ui/Icon';

/**
 * Adaptive Liquid Glass Header:
 * Uses Obsidian Liquid Glass seamlessly over dark-hero routes (/ and /about)
 * when at the top, morphing smoothly into Ivory Liquid Glass on scroll or
 * across light editorial pages.
 */

const DARK_HERO_ROUTES = new Set(['/', '/about']);

const CountBadge = ({ count }) => (
  <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-[var(--color-gold-on-dark)] px-1 text-[0.6875rem] font-semibold leading-none tabular-nums text-[var(--color-ink)]">
    {count > 99 ? '99+' : count}
  </span>
);

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const { getTotalItems } = useCart();
  const { wishlistCount } = useWishlist();
  const { t } = useTranslation();
  const location = useLocation();
  const cartItemCount = getTotalItems();

  const isDarkHeroRoute = DARK_HERO_ROUTES.has(location.pathname);
  const useDarkGlass = isDarkHeroRoute && !isScrolled && !isMobileMenuOpen && !isSearchOpen;

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 48);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

  const desktopNavClass = ({ isActive }) =>
    `relative inline-flex min-h-[44px] items-center text-sm font-medium transition-colors duration-200 after:absolute after:bottom-1.5 after:left-0 after:h-px after:w-full after:transition-opacity after:duration-200 after:content-[''] ${
      useDarkGlass
        ? isActive
          ? 'text-[var(--color-ink-on-dark)] after:bg-[var(--color-gold-on-dark)] after:opacity-100'
          : 'text-[var(--color-ink-muted-dark)] hover:text-[var(--color-ink-on-dark)] after:opacity-0'
        : isActive
          ? 'text-[var(--color-brown-ink)] after:bg-[var(--color-gold-deep)] after:opacity-100'
          : 'text-[var(--color-ink-soft)] hover:text-[var(--color-brown-ink)] after:opacity-0'
    }`;

  const mobileMenuLinkClass = ({ isActive }) =>
    `flex min-h-[44px] items-center justify-between rounded-[var(--radius-sm)] px-3 text-base font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-[var(--color-paper-deep)] text-[var(--color-brown-ink)]'
        : 'text-[var(--color-ink)] hover:bg-[var(--color-paper-deep)] hover:text-[var(--color-brown-ink)]'
    }`;

  const iconBtnClass = useDarkGlass
    ? 'text-[var(--color-ink-on-dark)] hover:bg-[rgba(248,244,236,0.12)]'
    : 'text-[var(--color-ink-soft)] hover:bg-[var(--color-paper-deep)] hover:text-[var(--color-brown-ink)]';

  const openMobileMenu = () => {
    setIsSearchOpen(false);
    setIsMobileMenuOpen(true);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const toggleMobileMenu = () => {
    if (isMobileMenuOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  };

  const toggleSearch = () => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen((prev) => !prev);
  };

  const menuBottomOffset = {
    bottom: 'calc(var(--bottom-nav-height) + env(safe-area-inset-bottom) + 1rem)',
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,box-shadow,color] duration-300 ease-[var(--ease-out)] ${
          useDarkGlass
            ? 'liquid-glass-dark !border-x-0 !border-t-0 !rounded-none'
            : 'liquid-glass-light !border-x-0 !border-t-0 !rounded-none'
        }`}
      >
        <div className="container-custom">
          <div className="flex h-20 items-center justify-between gap-3">
            <Link
              to="/"
              onClick={closeMobileMenu}
              className="flex min-h-[44px] flex-shrink-0 flex-col justify-center"
            >
              <span
                className={`font-serif text-xl font-semibold leading-none tracking-tight transition-colors duration-200 sm:text-2xl ${
                  useDarkGlass ? 'text-[var(--color-ink-on-dark)]' : 'text-[var(--color-brown-ink)]'
                }`}
              >
                Janoer Koening
              </span>
              <span
                className={`mt-1 text-[0.7rem] font-medium tracking-[0.06em] transition-colors duration-200 ${
                  useDarkGlass ? 'text-[var(--color-gold-on-dark)]' : 'text-[var(--color-ink-soft)]'
                }`}
              >
                Batik Atelier
              </span>
            </Link>

            <nav aria-label={t('nav.primary')} className="hidden items-center gap-7 md:flex">
              <NavLink to="/" end className={desktopNavClass}>
                {t('nav.home')}
              </NavLink>
              <NavLink to="/shop" className={desktopNavClass}>
                {t('nav.shop')}
              </NavLink>
              <NavLink to="/about" className={desktopNavClass}>
                {t('nav.about')}
              </NavLink>
            </nav>

            <div className="mx-5 hidden w-full max-w-xs flex-1 lg:block">
              <div className={useDarkGlass ? 'header-search-dark' : ''}>
                <SearchBar />
              </div>
            </div>

            <div className="flex items-center gap-0.5">
              <div className={`hidden md:mr-1.5 md:block ${useDarkGlass ? 'header-lang-dark' : ''}`}>
                <LanguageToggle />
              </div>

              <button
                type="button"
                onClick={toggleSearch}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-colors duration-150 lg:hidden ${iconBtnClass}`}
                aria-label={t('common.search')}
                aria-expanded={isSearchOpen}
                aria-controls="mobile-search"
              >
                <Icon name={isSearchOpen ? 'close' : 'search'} size={21} />
              </button>

              <Link
                to="/account"
                className={`hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-colors duration-150 md:inline-flex ${iconBtnClass}`}
                aria-label={t('nav.account')}
              >
                <Icon name="user" size={21} />
              </Link>

              <Link
                to="/wishlist"
                className={`relative hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-colors duration-150 md:inline-flex ${iconBtnClass}`}
                aria-label={t('nav.wishlist')}
              >
                <Icon name="heart" size={21} />
                {wishlistCount > 0 && <CountBadge count={wishlistCount} />}
              </Link>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className={`relative hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-colors duration-150 md:inline-flex ${iconBtnClass}`}
                aria-label={t('nav.cart')}
              >
                <Icon name="bag" size={21} />
                {cartItemCount > 0 && <CountBadge count={cartItemCount} />}
              </button>

              <button
                type="button"
                onClick={toggleMobileMenu}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors duration-150 md:hidden ${
                  useDarkGlass
                    ? 'border-[rgba(248,244,236,0.28)] bg-[rgba(248,244,236,0.08)] text-[var(--color-ink-on-dark)]'
                    : 'border-[var(--color-line-strong)] bg-[var(--color-paper-raised)] text-[var(--color-ink)]'
                }`}
                aria-label={t('nav.menu')}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
              >
                <Icon name={isMobileMenuOpen ? 'close' : 'menu'} size={18} />
                <span>{t('nav.menu')}</span>
              </button>
            </div>
          </div>
        </div>

        {isSearchOpen && (
          <div
            id="mobile-search"
            className="absolute inset-x-0 top-full border-b border-[var(--color-line)] bg-[var(--color-paper)] p-4 shadow-[var(--shadow-lift)] lg:hidden"
          >
            <SearchBar isMobile onClose={() => setIsSearchOpen(false)} />
          </div>
        )}
      </header>

      {isMobileMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-30 bg-[rgba(18,14,11,0.58)] md:hidden"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />

          <div
            id="mobile-menu"
            className="fixed left-0 right-0 top-20 z-[45] overflow-y-auto border-t border-[var(--color-line)] bg-[var(--color-paper)] md:hidden"
            style={{ ...menuBottomOffset, backgroundColor: 'var(--color-paper)' }}
          >
            <nav aria-label={t('nav.menu')} className="flex flex-col gap-6 p-6">
              <div className="border-b border-[var(--color-line)] pb-4">
                <LanguageToggle />
              </div>

              <div>
                <p className="mb-2 px-3 text-xs font-semibold text-[var(--color-gold-deep)]">
                  {t('nav.shop')}
                </p>
                <div className="flex flex-col gap-1">
                  <NavLink to="/shop" onClick={closeMobileMenu} className={mobileMenuLinkClass}>
                    {t('footer.shopCollection')}
                  </NavLink>
                  <Link
                    to="/shop?category=Batik Tulis"
                    onClick={closeMobileMenu}
                    className="flex min-h-[44px] items-center rounded-[var(--radius-sm)] px-3 text-base font-medium text-[var(--color-ink-soft)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] hover:text-[var(--color-brown-ink)]"
                  >
                    {t('home.batikTulis')}
                  </Link>
                  <Link
                    to="/shop?category=Batik Cap"
                    onClick={closeMobileMenu}
                    className="flex min-h-[44px] items-center rounded-[var(--radius-sm)] px-3 text-base font-medium text-[var(--color-ink-soft)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] hover:text-[var(--color-brown-ink)]"
                  >
                    {t('home.batikCap')}
                  </Link>
                  <Link
                    to="/shop?category=Batik Printing"
                    onClick={closeMobileMenu}
                    className="flex min-h-[44px] items-center rounded-[var(--radius-sm)] px-3 text-base font-medium text-[var(--color-ink-soft)] transition-colors duration-150 hover:bg-[var(--color-paper-deep)] hover:text-[var(--color-brown-ink)]"
                  >
                    {t('home.batikPrinting')}
                  </Link>
                </div>
              </div>

              <div className="border-t border-[var(--color-line)] pt-4">
                <p className="mb-2 px-3 text-xs font-semibold text-[var(--color-gold-deep)]">
                  {t('footer.accountArea')}
                </p>
                <div className="flex flex-col gap-1">
                  <NavLink to="/about" onClick={closeMobileMenu} className={mobileMenuLinkClass}>
                    {t('nav.about')}
                  </NavLink>
                  <NavLink to="/orders" onClick={closeMobileMenu} className={mobileMenuLinkClass}>
                    {t('nav.orders')}
                  </NavLink>
                  <NavLink to="/order-lookup" onClick={closeMobileMenu} className={mobileMenuLinkClass}>
                    {t('footer.trackOrder')}
                  </NavLink>
                  <NavLink to="/account" onClick={closeMobileMenu} className={mobileMenuLinkClass}>
                    {t('nav.account')}
                  </NavLink>
                </div>
              </div>
            </nav>
          </div>
        </>
      )}

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Let dark-hero routes flow edge-to-edge behind the floating Obsidian Liquid Glass header */}
      {!isDarkHeroRoute && <div className="h-20" />}
    </>
  );
};

export default Header;
