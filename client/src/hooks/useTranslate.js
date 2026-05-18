import { useCart } from '../context/CartContext';
import getLocale from '../locales';

const useTranslate = () => {
  const { lang } = useCart();
  return getLocale(lang);
};

export default useTranslate;
