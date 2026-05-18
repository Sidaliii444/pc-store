import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import useTranslate from '../hooks/useTranslate';

const CartPage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const { items, removeItem, updateQty, itemsPrice, shippingPrice, totalPrice } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <svg className="w-20 h-20 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
        </svg>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.cart.empty}</h2>
        <p className="text-gray-500 mb-6">{t.cart.emptySub}</p>
        <Link to="/shop" className="inline-block bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700">
          {t.cart.shopNow}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t.cart.title}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const itemName = lang === 'ar' && item.nameAr ? item.nameAr : item.name;
            return (
              <div key={item.product} className="bg-white border rounded-xl p-4 flex items-center gap-4">
                <div className="w-20 h-20 bg-gray-50 rounded-lg flex items-center justify-center">
                  {item.image ? (
                    <img src={item.image} alt={itemName} className="max-w-full max-h-full object-contain" />
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 rounded" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${item.product}`} className="font-medium text-gray-800 hover:text-indigo-600 line-clamp-2">
                    {itemName}
                  </Link>
                  <p className="text-indigo-600 font-bold mt-1">{item.price.toLocaleString()} {t.product.sar}</p>
                </div>
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button onClick={() => updateQty(item.product, item.qty - 1)} className="px-2 py-1 text-gray-600 hover:bg-gray-100">-</button>
                  <span className="px-3 py-1 text-gray-800">{item.qty}</span>
                  <button onClick={() => updateQty(item.product, item.qty + 1)} disabled={item.qty >= item.countInStock} className="px-2 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50">+</button>
                </div>
                <button onClick={() => removeItem(item.product)} className="text-red-500 hover:text-red-700 p-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>

        <div className="bg-white border rounded-xl p-6 h-fit">
          <h3 className="text-lg font-bold text-gray-800 mb-4">{t.cart.total}</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">{t.cart.subtotal} ({items.reduce((a, i) => a + i.qty, 0)} {lang === 'ar' ? 'قطع' : 'items'})</span>
              <span className="font-medium">{itemsPrice.toLocaleString()} {t.product.sar}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">{t.cart.shipping}</span>
              <span className={shippingPrice === 0 ? 'text-green-600' : ''}>
                {shippingPrice === 0 ? (lang === 'ar' ? 'مجاني' : 'Free') : `${shippingPrice.toLocaleString()} ${t.product.sar}`}
              </span>
            </div>
            <hr />
            <div className="flex justify-between text-lg font-bold">
              <span>{t.cart.total}</span>
              <span className="text-indigo-600">{totalPrice.toLocaleString()} {t.product.sar}</span>
            </div>
          </div>
          {shippingPrice > 0 && <p className="text-xs text-gray-400 mt-2">{t.cart.freeShipping}</p>}
          <Link to="/checkout" className="block text-center mt-6 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700">
            {t.cart.checkout}
          </Link>
          <Link to="/shop" className="block text-center mt-2 text-indigo-600 hover:underline text-sm">
            {t.cart.continueShopping}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
