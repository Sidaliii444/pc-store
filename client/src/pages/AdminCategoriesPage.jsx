import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../api/categories';
import useTranslate from '../hooks/useTranslate';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';
import Message from '../components/Message';

const AdminCategoriesPage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', nameAr: '', slug: '', image: '' });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!user?.isAdmin) { navigate('/'); return; }
    const fetch = async () => {
      try {
        const { data } = await getCategories();
        setCategories(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateCategory(editingId, form);
        setMsg({ type: 'success', text: lang === 'ar' ? 'تم التحديث' : 'Updated' });
      } else {
        await createCategory(form);
        setMsg({ type: 'success', text: lang === 'ar' ? 'تمت الإضافة' : 'Created' });
      }
      setShowForm(false);
      setEditingId(null);
      setForm({ name: '', nameAr: '', slug: '', image: '' });
      const { data } = await getCategories();
      setCategories(data);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  const handleEdit = (cat) => {
    setForm({ name: cat.name, nameAr: cat.nameAr, slug: cat.slug, image: cat.image || '' });
    setEditingId(cat._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm(lang === 'ar' ? 'متأكد؟' : 'Are you sure?')) return;
    try {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c._id !== id));
      setMsg({ type: 'success', text: lang === 'ar' ? 'تم الحذف' : 'Deleted' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  if (!user?.isAdmin) return null;
  if (loading) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t.admin.categories}</h1>
        <button onClick={() => { setShowForm(true); setEditingId(null); setForm({ name: '', nameAr: '', slug: '', image: '' }); }}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
          + {lang === 'ar' ? 'إضافة تصنيف' : 'Add Category'}
        </button>
      </div>

      {msg && <Message type={msg.type}>{msg.text}</Message>}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white border rounded-xl p-6 mb-6">
          <h2 className="text-lg font-bold mb-4">{editingId ? (lang === 'ar' ? 'تعديل تصنيف' : 'Edit Category') : (lang === 'ar' ? 'إضافة تصنيف' : 'New Category')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Name (EN)" className="px-3 py-2 border rounded-lg text-sm" required />
            <input value={form.nameAr} onChange={(e) => setForm(p => ({ ...p, nameAr: e.target.value }))} placeholder="الاسم (AR)" className="px-3 py-2 border rounded-lg text-sm" required />
            <input value={form.slug} onChange={(e) => setForm(p => ({ ...p, slug: e.target.value }))} placeholder="Slug (e.g. laptops)" className="px-3 py-2 border rounded-lg text-sm" required />
            <input value={form.image} onChange={(e) => setForm(p => ({ ...p, image: e.target.value }))} placeholder="Image URL" className="px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-indigo-700">{editingId ? (lang === 'ar' ? 'تحديث' : 'Update') : (lang === 'ar' ? 'إضافة' : 'Create')}</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 border rounded-lg text-sm hover:bg-gray-50">{lang === 'ar' ? 'إلغاء' : 'Cancel'}</button>
          </div>
        </form>
      )}

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left">
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'الاسم' : 'Name'}</th>
              <th className="p-3 font-medium text-gray-500">Slug</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'خيارات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat._id} className="border-b hover:bg-gray-50">
                <td className="p-3">{lang === 'ar' ? cat.nameAr : cat.name}</td>
                <td className="p-3 text-gray-500">{cat.slug}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => handleEdit(cat)} className="text-indigo-600 hover:underline text-xs">{lang === 'ar' ? 'تعديل' : 'Edit'}</button>
                  <button onClick={() => handleDelete(cat._id)} className="text-red-500 hover:underline text-xs">{lang === 'ar' ? 'حذف' : 'Delete'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCategoriesPage;
