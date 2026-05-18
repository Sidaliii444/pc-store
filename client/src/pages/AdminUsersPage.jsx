import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUsers, deleteUser } from '../api/users';
import useTranslate from '../hooks/useTranslate';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';
import Message from '../components/Message';

const AdminUsersPage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!user?.isAdmin) { navigate('/'); return; }
    const fetch = async () => {
      try {
        const { data } = await getUsers();
        setUsers(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user, navigate]);

  const handleDelete = async (id) => {
    if (!confirm(lang === 'ar' ? 'متأكد من الحذف؟' : 'Are you sure?')) return;
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      setMsg({ type: 'success', text: lang === 'ar' ? 'تم الحذف' : 'Deleted' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  if (!user?.isAdmin) return null;
  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">{t.admin.users}</h1>
      {msg && <Message type={msg.type}>{msg.text}</Message>}

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left">
              <th className="p-3 font-medium text-gray-500">{t.auth.name}</th>
              <th className="p-3 font-medium text-gray-500">{t.auth.email}</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'مسؤول' : 'Admin'}</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'التاريخ' : 'Joined'}</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'خيارات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b hover:bg-gray-50">
                <td className="p-3 font-medium">{u.name}</td>
                <td className="p-3 text-gray-500">{u.email}</td>
                <td className="p-3">
                  {u.isAdmin ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">{lang === 'ar' ? 'نعم' : 'Yes'}</span>
                  ) : (
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">{lang === 'ar' ? 'لا' : 'No'}</span>
                  )}
                </td>
                <td className="p-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="p-3">
                  {!u.isAdmin && (
                    <button onClick={() => handleDelete(u._id)} className="text-red-500 hover:underline text-xs">
                      {lang === 'ar' ? 'حذف' : 'Delete'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminUsersPage;
