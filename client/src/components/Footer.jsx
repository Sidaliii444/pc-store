import { Link } from 'react-router-dom';
import useTranslate from '../hooks/useTranslate';

const Footer = () => {
  const t = useTranslate();

  return (
    <footer className="bg-gray-900 text-gray-300 mt-12">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-white text-lg font-bold mb-3">PC Store</h3>
          <p className="text-sm leading-relaxed">{t.footer.about}</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">{t.footer.quickLinks}</h4>
          <div className="flex flex-col gap-2 text-sm">
            <Link to="/" className="hover:text-indigo-400">{t.nav.home}</Link>
            <Link to="/shop" className="hover:text-indigo-400">{t.nav.shop}</Link>
            <Link to="/cart" className="hover:text-indigo-400">{t.nav.cart}</Link>
          </div>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">{t.footer.contact}</h4>
          <div className="text-sm flex flex-col gap-1">
            <span>{t.footer.email}</span>
            <span>{t.footer.phone}</span>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-700 text-center text-sm py-4">
        &copy; {new Date().getFullYear()} PC Store. {t.footer.rights}.
      </div>
    </footer>
  );
};

export default Footer;
