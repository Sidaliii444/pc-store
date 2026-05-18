import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../api/orders';
import useTranslate from '../hooks/useTranslate';
import Message from '../components/Message';

const CheckoutPage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { items, itemsPrice, shippingPrice, totalPrice, clearCart } = useCart();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    zipCode: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('tabby');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) { setError(lang === 'ar' ? 'السلة فارغة' : 'Cart is empty'); return; }
    setSubmitting(true);
    setError('');

    try {
      const orderData = {
        orderItems: items.map(i => ({
          product: i.product,
          name: i.name,
          image: i.image,
          price: i.price,
          qty: i.qty,
        })),
        shippingAddress: { ...form, country: 'Saudi Arabia' },
        paymentMethod,
        itemsPrice,
        shippingPrice,
        totalPrice,
      };

      const { data } = await createOrder(orderData);
      clearCart();
      navigate(`/orders/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || (lang === 'ar' ? 'حدث خطأ' : 'Something went wrong'));
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    navigate('/login?redirect=/checkout');
    return null;
  }

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t.checkout.title}</h1>
      {error && <Message type="error">{error}</Message>}

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <div className="bg-white border rounded-xl p-6 mb-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">{t.checkout.shippingInfo}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input name="fullName" value={form.fullName} onChange={handleChange} placeholder={t.checkout.fullName} className="col-span-2 px-4 py-2 border rounded-lg" required />
                <input name="phone" value={form.phone} onChange={handleChange} placeholder={t.checkout.phone} className="col-span-2 px-4 py-2 border rounded-lg" required />
                <input name="street" value={form.street} onChange={handleChange} placeholder={t.checkout.street} className="col-span-2 px-4 py-2 border rounded-lg" required />
                <input name="city" value={form.city} onChange={handleChange} placeholder={t.checkout.city} required className="px-4 py-2 border rounded-lg" />
                <input name="state" value={form.state} onChange={handleChange} placeholder={t.checkout.state} className="px-4 py-2 border rounded-lg" />
                <input name="zipCode" value={form.zipCode} onChange={handleChange} placeholder={t.checkout.zipCode} className="px-4 py-2 border rounded-lg" />
              </div>
            </div>

            <div className="bg-white border rounded-xl p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">{t.checkout.payment}</h2>
              <label className="flex items-center gap-3 p-3 border rounded-lg mb-2 cursor-pointer hover:bg-gray-50">
                <input type="radio" name="payment" value="tabby" checked={paymentMethod === 'tabby'} onChange={() => setPaymentMethod('tabby')} />
                <span>{t.checkout.tabby}</span>
              </label>
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} />
                <span>{t.checkout.cash}</span>
              </label>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white border rounded-xl p-6 sticky top-24">
              <h3 className="text-lg font-bold text-gray-800 mb-4">{t.checkout.orderSummary}</h3>
              <div className="space-y-3 text-sm">
                {items.map(item => (
                  <div key={item.product} className="flex justify-between">
                    <span className="text-gray-600 line-clamp-1">{lang === 'ar' && item.nameAr ? item.nameAr : item.name} x{item.qty}</span>
                    <span>{(item.price * item.qty).toLocaleString()} {t.product.sar}</span>
                  </div>
                ))}
                <hr />
                <div className="flex justify-between"><span className="text-gray-600">{t.cart.subtotal}</span><span>{itemsPrice.toLocaleString()} {t.product.sar}</span></div>
                <div className="flex justify-between"><span className="text-gray-600">{t.cart.shipping}</span><span>{shippingPrice === 0 ? (lang === 'ar' ? 'مجاني' : 'Free') : `${shippingPrice} ${t.product.sar}`}</span></div>
                <hr />
                <div className="flex justify-between text-lg font-bold"><span>{t.cart.total}</span><span className="text-indigo-600">{totalPrice.toLocaleString()} {t.product.sar}</span></div>
              </div>
              <button type="submit" disabled={submitting} className="w-full mt-6 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50">
                {submitting ? (lang === 'ar' ? 'جاري...' : 'Processing...') : t.checkout.placeOrder}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
