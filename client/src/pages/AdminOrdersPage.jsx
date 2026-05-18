import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getOrders, updateShippingStatus } from '../api/orders';
import useTranslate from '../hooks/useTranslate';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';
import Message from '../components/Message';

const AdminOrdersPage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!user?.isAdmin) { navigate('/'); return; }
    const fetch = async () => {
      try {
        const { data } = await getOrders();
        setOrders(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user, navigate]);

  const handleStatus = async (id, status) => {
    try {
      await updateShippingStatus(id, { status });
      setOrders((prev) => prev.map((o) => o._id === id ? { ...o, shippingStatus: status } : o));
      setMsg({ type: 'success', text: lang === 'ar' ? 'تم التحديث' : 'Updated' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  if (!user?.isAdmin) return null;
  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t.admin.orders}</h1>
      {msg && <Message type={msg.type}>{msg.text}</Message>}

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left">
              <th className="p-3 font-medium text-gray-500">#</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
              <th className="p-3 font-medium text-gray-500">{t.cart.total}</th>
              <th className="p-3 font-medium text-gray-500">{t.order.status}</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'الدفع' : 'Payment'}</th>
              <th className="p-3 font-medium text-gray-500">{t.order.tracking}</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'خيارات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order._id} className="border-b hover:bg-gray-50">
                <td className="p-3 font-mono text-indigo-600">#{order._id.slice(-8)}</td>
                <td className="p-3">{order.user?.name || 'Guest'}</td>
                <td className="p-3 font-medium">{order.totalPrice.toLocaleString()} {t.product.sar}</td>
                <td className="p-3">
                  <select value={order.shippingStatus} onChange={(e) => handleStatus(order._id, e.target.value)}
                    className="text-xs px-2 py-1 border rounded-lg">
                    <option value="pending">{t.order.pending}</option>
                    <option value="processing">{t.order.processing}</option>
                    <option value="shipped">{t.order.shipped}</option>
                    <option value="delivered">{t.order.delivered}</option>
                    <option value="cancelled">{t.order.cancelled}</option>
                  </select>
                </td>
                <td className="p-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${order.isPaid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {order.isPaid ? t.order.paid : t.order.notPaid}
                  </span>
                </td>
                <td className="p-3">
                  <input
                    type="text" placeholder="Tracking #"
                    value={order.trackingNumber || ''}
                    onChange={(e) => setOrders((prev) => prev.map((o) => o._id === order._id ? { ...o, trackingNumber: e.target.value } : o))}
                    onBlur={() => order.trackingNumber && handleStatus(order._id, order.shippingStatus)}
                    className="w-24 px-2 py-1 border rounded text-xs"
                  />
                </td>
                <td className="p-3">
                  <button onClick={() => navigate(`/orders/${order._id}`)} className="text-indigo-600 hover:underline text-xs">
                    {lang === 'ar' ? 'عرض' : 'View'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrdersPage;
