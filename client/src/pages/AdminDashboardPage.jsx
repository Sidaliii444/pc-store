import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProducts } from '../api/products';
import { getOrders } from '../api/orders';
import { getUsers } from '../api/users';
import useTranslate from '../hooks/useTranslate';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';

const AdminDashboardPage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, revenue: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.isAdmin) { navigate('/'); return; }
    const fetch = async () => {
      try {
        const [prodRes, orderRes, userRes] = await Promise.all([
          getProducts({ page: 1, pageSize: 1 }),
          getOrders(),
          getUsers(),
        ]);
        const orders = orderRes.data;
        const revenue = orders.filter(o => o.isPaid).reduce((a, o) => a + o.totalPrice, 0);
        setStats({ products: prodRes.data.count, orders: orders.length, users: userRes.data.length, revenue });
        setRecentOrders(orders.slice(0, 5));
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user, navigate]);

  if (!user?.isAdmin) return null;
  if (loading) return <Loader />;

  const statCards = [
    { label: t.admin.totalOrders, value: stats.orders, color: 'bg-blue-500', path: '/admin/orders' },
    { label: t.admin.totalProducts, value: stats.products, color: 'bg-indigo-500', path: '/admin/products' },
    { label: t.admin.totalUsers, value: stats.users, color: 'bg-purple-500', path: '/admin/users' },
    { label: t.admin.revenue, value: `${stats.revenue.toLocaleString()} ${t.product.sar}`, color: 'bg-green-500', path: '/admin/orders' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t.admin.dashboard}</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((card, i) => (
          <Link key={i} to={card.path} className="bg-white border rounded-xl p-6 hover:shadow-md transition-shadow">
            <div className={`w-10 h-10 rounded-lg ${card.color} flex items-center justify-center mb-3`}>
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <p className="text-2xl font-bold text-gray-800">{card.value}</p>
            <p className="text-sm text-gray-500">{card.label}</p>
          </Link>
        ))}
      </div>

      <div className="bg-white border rounded-xl p-6">
        <h2 className="text-lg font-bold mb-4">{lang === 'ar' ? 'آخر الطلبات' : 'Recent Orders'}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left">
                <th className="pb-2 font-medium text-gray-500">{t.order.orderId}</th>
                <th className="pb-2 font-medium text-gray-500">{lang === 'ar' ? 'العميل' : 'Customer'}</th>
                <th className="pb-2 font-medium text-gray-500">{t.cart.total}</th>
                <th className="pb-2 font-medium text-gray-500">{t.order.status}</th>
                <th className="pb-2 font-medium text-gray-500">{t.order.date}</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order._id} className="border-b last:border-0">
                  <td className="py-3">
                    <Link to={`/orders/${order._id}`} className="text-indigo-600 hover:underline">#{order._id.slice(-8)}</Link>
                  </td>
                  <td className="py-3">{order.user?.name || 'Guest'}</td>
                  <td className="py-3 font-medium">{order.totalPrice.toLocaleString()} {t.product.sar}</td>
                  <td className="py-3">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      order.shippingStatus === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.shippingStatus === 'shipped' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {t.order[order.shippingStatus] || order.shippingStatus}
                    </span>
                  </td>
                  <td className="py-3 text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
