import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import useTranslate from '../hooks/useTranslate';

const Navbar = () => {
  const t = useTranslate();
  const { user, logout } = useAuth();
  const { items, toggleLang, lang } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const cartCount = items.reduce((a, i) => a + i.qty, 0);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${searchQuery}`);
      setSearchQuery('');
    }
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="text-xl font-bold text-indigo-600">
            PC <span className="text-gray-800">Store</span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-4">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.nav.search}
              className="w-full px-4 py-2 border border-gray-300 rounded-r-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-l-lg hover:bg-indigo-700">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>
          </form>

          <div className="flex items-center gap-2">
            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-indigo-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            <button onClick={toggleLang} className="px-2 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100">
              {t.nav.lang}
            </button>

            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
              </svg>
            </button>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 pb-3 text-sm">
          <Link to="/" className="text-gray-600 hover:text-indigo-600">{t.nav.home}</Link>
          <Link to="/shop" className="text-gray-600 hover:text-indigo-600">{t.nav.shop}</Link>
          {user ? (
            <>
              <Link to="/profile" className="text-gray-600 hover:text-indigo-600">{t.nav.profile}</Link>
              <Link to="/orders" className="text-gray-600 hover:text-indigo-600">{t.nav.orders}</Link>
              {user.isAdmin && (
                <Link to="/admin" className="text-gray-600 hover:text-indigo-600 font-semibold">{t.nav.admin}</Link>
              )}
              <button onClick={logout} className="text-red-500 hover:text-red-700">{t.nav.logout}</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 hover:text-indigo-600">{t.nav.login}</Link>
              <Link to="/register" className="text-gray-600 hover:text-indigo-600">{t.nav.register}</Link>
            </>
          )}
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-white border-t px-4 pb-4">
          <form onSubmit={handleSearch} className="flex my-2">
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t.nav.search} className="flex-1 px-3 py-2 border rounded-r-lg text-sm" />
            <button type="submit" className="px-3 py-2 bg-indigo-600 text-white rounded-l-lg text-sm">بحث</button>
          </form>
          <div className="flex flex-col gap-2 text-sm">
            <Link to="/" onClick={() => setMenuOpen(false)}>{t.nav.home}</Link>
            <Link to="/shop" onClick={() => setMenuOpen(false)}>{t.nav.shop}</Link>
            {user ? (
              <>
                <Link to="/profile" onClick={() => setMenuOpen(false)}>{t.nav.profile}</Link>
                <Link to="/orders" onClick={() => setMenuOpen(false)}>{t.nav.orders}</Link>
                {user.isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)}>{t.nav.admin}</Link>}
                <button onClick={() => { logout(); setMenuOpen(false); }} className="text-red-500 text-left">{t.nav.logout}</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)}>{t.nav.login}</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)}>{t.nav.register}</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
