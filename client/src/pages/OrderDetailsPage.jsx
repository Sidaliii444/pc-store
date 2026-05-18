import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getOrderById } from '../api/orders';
import { useCart } from '../context/CartContext';
import useTranslate from '../hooks/useTranslate';
import Loader from '../components/Loader';
import Message from '../components/Message';

const OrderDetailsPage = () => {
  const { id } = useParams();
  const t = useTranslate();
  const { lang } = useCart();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getOrderById(id);
        setOrder(data);
      } catch (err) {
        setError(err.response?.data?.message || 'Not found');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id]);

  if (loading) return <Loader />;
  if (error) return <div className="max-w-4xl mx-auto px-4 py-8"><Message>{error}</Message></div>;
  if (!order) return null;

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-700',
    processing: 'bg-blue-100 text-blue-700',
    shipped: 'bg-indigo-100 text-indigo-700',
    delivered: 'bg-green-100 text-green-700',
    cancelled: 'bg-red-100 text-red-700',
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/orders" className="text-indigo-600 hover:underline text-sm">&larr; {lang === 'ar' ? 'رجوع للطلبات' : 'Back to orders'}</Link>
      <h1 className="text-2xl font-bold text-gray-800 mt-4 mb-6">{t.order.title} #{order._id.slice(-8)}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-semibold mb-3">{t.checkout.shippingInfo}</h3>
          <p className="text-sm text-gray-600">{order.shippingAddress.fullName}</p>
          <p className="text-sm text-gray-600">{order.shippingAddress.phone}</p>
          <p className="text-sm text-gray-600">{order.shippingAddress.street}, {order.shippingAddress.city}</p>
          <p className="text-sm text-gray-600">{order.shippingAddress.state} - {order.shippingAddress.zipCode}</p>
        </div>
        <div className="bg-white border rounded-xl p-6">
          <h3 className="font-semibold mb-3">{t.order.status}</h3>
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.shippingStatus]}`}>
              {t.order[order.shippingStatus] || order.shippingStatus}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${order.isPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {order.isPaid ? t.order.paid : t.order.notPaid}
            </span>
          </div>
          {order.trackingNumber && (
            <p className="text-sm mt-3">
              <span className="font-medium">{t.order.tracking}:</span> {order.trackingNumber}
            </p>
          )}
        </div>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden mb-6">
        <h3 className="font-semibold p-4 border-b">{lang === 'ar' ? 'المنتجات' : 'Items'}</h3>
        {order.orderItems.map((item, i) => {
          const itemName = lang === 'ar' && item.nameAr ? item.nameAr : item.name;
          return (
            <div key={i} className="flex items-center gap-4 p-4 border-b last:border-0">
              <div className="w-16 h-16 bg-gray-50 rounded-lg flex items-center justify-center">
                {item.image ? <img src={item.image} alt={itemName} className="max-w-full max-h-full object-contain" /> : <div className="w-10 h-10 bg-gray-200 rounded" />}
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-800">{itemName}</p>
                <p className="text-sm text-gray-500">{item.qty} x {item.price.toLocaleString()} {t.product.sar}</p>
              </div>
              <p className="font-bold text-indigo-600">{(item.price * item.qty).toLocaleString()} {t.product.sar}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white border rounded-xl p-6">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-gray-600">{t.cart.subtotal}</span><span>{order.itemsPrice.toLocaleString()} {t.product.sar}</span></div>
          <div className="flex justify-between"><span className="text-gray-600">{t.cart.shipping}</span><span>{order.shippingPrice === 0 ? (lang === 'ar' ? 'مجاني' : 'Free') : `${order.shippingPrice} ${t.product.sar}`}</span></div>
          <hr />
          <div className="flex justify-between text-lg font-bold"><span>{t.cart.total}</span><span className="text-indigo-600">{order.totalPrice.toLocaleString()} {t.product.sar}</span></div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsPage;
