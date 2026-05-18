import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUserOrders } from '../api/orders';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import useTranslate from '../hooks/useTranslate';
import Loader from '../components/Loader';

const OrdersPage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    const fetch = async () => {
      try {
        const { data } = await getUserOrders();
        setOrders(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t.nav.orders}</h1>
      {loading ? <Loader /> : (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-12">{lang === 'ar' ? 'لا توجد طلبات' : 'No orders yet'}</p>
          ) : orders.map((order) => (
            <Link key={order._id} to={`/orders/${order._id}`} className="block bg-white border rounded-xl p-4 hover:shadow-sm">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-800">{t.order.orderId}: {order._id.slice(-8)}</p>
                  <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-indigo-600">{order.totalPrice.toLocaleString()} {t.product.sar}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    order.shippingStatus === 'delivered' ? 'bg-green-100 text-green-700' :
                    order.shippingStatus === 'shipped' ? 'bg-blue-100 text-blue-700' :
                    order.shippingStatus === 'processing' ? 'bg-indigo-100 text-indigo-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {t.order[order.shippingStatus] || order.shippingStatus}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
