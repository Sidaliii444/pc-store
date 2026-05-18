import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api/users';
import { getUserOrders } from '../api/orders';
import useTranslate from '../hooks/useTranslate';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';
import Message from '../components/Message';

const ProfilePage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    const fetchOrders = async () => {
      try {
        const { data } = await getUserOrders();
        setOrders(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchOrders();
  }, [user, navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await updateProfile({ name, email, password: password || undefined });
      localStorage.setItem('userInfo', JSON.stringify(data));
      setMessage({ type: 'success', text: lang === 'ar' ? 'تم التحديث' : 'Profile updated' });
      setPassword('');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t.nav.profile}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white border rounded-xl p-6">
          <h2 className="text-lg font-bold mb-4">{lang === 'ar' ? 'البيانات الشخصية' : 'Personal Info'}</h2>
          {message && <Message type={message.type}>{message.text}</Message>}
          <form onSubmit={handleUpdate}>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.name}</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.auth.email}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">{lang === 'ar' ? 'كلمة مرور جديدة' : 'New Password'}</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" placeholder={lang === 'ar' ? 'اتركه فارغاً إذا لا تريد التغيير' : 'Leave empty to keep current'} />
            </div>
            <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm hover:bg-indigo-700">{lang === 'ar' ? 'حفظ التغييرات' : 'Save Changes'}</button>
          </form>
          <button onClick={() => { logout(); navigate('/'); }} className="w-full mt-3 bg-red-50 text-red-600 py-2 rounded-lg text-sm hover:bg-red-100">{t.nav.logout}</button>
        </div>

        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold mb-4">{t.nav.orders}</h2>
          {loading ? <Loader /> : (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <p className="text-gray-500">{lang === 'ar' ? 'لا توجد طلبات' : 'No orders yet'}</p>
              ) : orders.map((order) => (
                <Link key={order._id} to={`/orders/${order._id}`} className="block bg-white border rounded-xl p-4 hover:shadow-sm">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-800">{t.order.orderId}: {order._id.slice(-8)}</p>
                      <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-indigo-600">{order.totalPrice.toLocaleString()} {t.product.sar}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        order.shippingStatus === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.shippingStatus === 'shipped' ? 'bg-blue-100 text-blue-700' :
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
      </div>
    </div>
  );
};

export default ProfilePage;
