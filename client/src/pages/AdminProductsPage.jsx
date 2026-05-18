import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getProducts, deleteProduct, createProduct, updateProduct, getProductById } from '../api/products';
import { getCategories } from '../api/categories';
import useTranslate from '../hooks/useTranslate';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';
import Message from '../components/Message';

const initialForm = {
  name: '', nameAr: '', description: '', descriptionAr: '',
  price: '', comparePrice: '', countInStock: '', brand: '',
  category: '', featured: false, slug: '', images: [],
  specs: [],
};

const AdminProductsPage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [specInput, setSpecInput] = useState({ label: '', labelAr: '', value: '', valueAr: '' });
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!user?.isAdmin) { navigate('/'); return; }
    const fetch = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          getProducts({ page: 1, pageSize: 100 }),
          getCategories(),
        ]);
        setProducts(prodRes.data.products);
        setCategories(catRes.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user, navigate]);

  const handleDelete = async (id) => {
    if (!confirm(lang === 'ar' ? 'متأكد من الحذف؟' : 'Are you sure?')) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  const openEdit = async (id) => {
    try {
      const { data } = await getProductById(id);
      setForm({
        name: data.name, nameAr: data.nameAr || '', description: data.description,
        descriptionAr: data.descriptionAr || '', price: data.price, comparePrice: data.comparePrice || '',
        countInStock: data.countInStock, brand: data.brand || '', category: data.category?._id || '',
        featured: data.featured, slug: data.slug, images: data.images || [], specs: data.specs || [],
      });
      setEditingId(id);
      setShowForm(true);
    } catch (err) { setMsg({ type: 'error', text: 'Error loading product' }); }
  };

  const openNew = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(true);
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const addSpec = () => {
    if (!specInput.label || !specInput.value) return;
    setForm((prev) => ({ ...prev, specs: [...prev.specs, { ...specInput }] }));
    setSpecInput({ label: '', labelAr: '', value: '', valueAr: '' });
  };

  const removeSpec = (idx) => {
    setForm((prev) => ({ ...prev, specs: prev.specs.filter((_, i) => i !== idx) }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        comparePrice: form.comparePrice ? Number(form.comparePrice) : undefined,
        countInStock: Number(form.countInStock),
      };
      if (editingId) {
        await updateProduct(editingId, payload);
        setMsg({ type: 'success', text: lang === 'ar' ? 'تم التحديث' : 'Updated' });
      } else {
        await createProduct(payload);
        setMsg({ type: 'success', text: lang === 'ar' ? 'تمت الإضافة' : 'Created' });
      }
      setShowForm(false);
      const prodRes = await getProducts({ page: 1, pageSize: 100 });
      setProducts(prodRes.data.products);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error saving' });
    }
  };

  if (!user?.isAdmin) return null;
  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t.admin.products}</h1>
        <button onClick={openNew} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
          + {t.admin.addProduct}
        </button>
      </div>

      {msg && <Message type={msg.type}>{msg.text}</Message>}

      {showForm && (
        <div className="bg-white border rounded-xl p-6 mb-6">
          <h2 className="text-lg font-bold mb-4">{editingId ? t.admin.editProduct : t.admin.addProduct}</h2>
          <form onSubmit={handleSave}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input name="name" value={form.name} onChange={handleFormChange} placeholder="Name (EN)" className="px-3 py-2 border rounded-lg text-sm" required />
              <input name="nameAr" value={form.nameAr} onChange={handleFormChange} placeholder="الاسم (AR)" className="px-3 py-2 border rounded-lg text-sm" />
              <textarea name="description" value={form.description} onChange={handleFormChange} placeholder="Description (EN)" className="px-3 py-2 border rounded-lg text-sm col-span-2" rows={2} required />
              <textarea name="descriptionAr" value={form.descriptionAr} onChange={handleFormChange} placeholder="الوصف (AR)" className="px-3 py-2 border rounded-lg text-sm col-span-2" rows={2} />
              <input name="price" type="number" value={form.price} onChange={handleFormChange} placeholder="Price" className="px-3 py-2 border rounded-lg text-sm" required />
              <input name="comparePrice" type="number" value={form.comparePrice} onChange={handleFormChange} placeholder="Compare at price" className="px-3 py-2 border rounded-lg text-sm" />
              <input name="countInStock" type="number" value={form.countInStock} onChange={handleFormChange} placeholder="Stock" className="px-3 py-2 border rounded-lg text-sm" required />
              <input name="brand" value={form.brand} onChange={handleFormChange} placeholder="Brand" className="px-3 py-2 border rounded-lg text-sm" />
              <select name="category" value={form.category} onChange={handleFormChange} className="px-3 py-2 border rounded-lg text-sm" required>
                <option value="">{lang === 'ar' ? 'اختر تصنيف' : 'Select category'}</option>
                {categories.map((cat) => <option key={cat._id} value={cat._id}>{lang === 'ar' ? cat.nameAr : cat.name}</option>)}
              </select>
              <input name="images" value={form.images.join(', ')} onChange={(e) => setForm((prev) => ({ ...prev, images: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} placeholder="Image URLs (comma separated)" className="px-3 py-2 border rounded-lg text-sm" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="featured" checked={form.featured} onChange={handleFormChange} />
                {lang === 'ar' ? 'منتج مميز' : 'Featured'}
              </label>
            </div>

            <div className="mb-4">
              <h4 className="font-medium text-sm mb-2">{t.product.specs}</h4>
              <div className="flex gap-2 mb-2">
                <input value={specInput.label} onChange={(e) => setSpecInput(p => ({ ...p, label: e.target.value }))} placeholder="Label (EN)" className="flex-1 px-3 py-2 border rounded-lg text-sm" />
                <input value={specInput.labelAr} onChange={(e) => setSpecInput(p => ({ ...p, labelAr: e.target.value }))} placeholder="التسمية (AR)" className="flex-1 px-3 py-2 border rounded-lg text-sm" />
                <input value={specInput.value} onChange={(e) => setSpecInput(p => ({ ...p, value: e.target.value }))} placeholder="Value (EN)" className="flex-1 px-3 py-2 border rounded-lg text-sm" />
                <input value={specInput.valueAr} onChange={(e) => setSpecInput(p => ({ ...p, valueAr: e.target.value }))} placeholder="القيمة (AR)" className="flex-1 px-3 py-2 border rounded-lg text-sm" />
                <button type="button" onClick={addSpec} className="px-3 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">+</button>
              </div>
              {form.specs.map((spec, i) => (
                <div key={i} className="flex items-center gap-2 text-sm mb-1">
                  <span className="bg-gray-100 px-2 py-1 rounded">{spec.label}</span>
                  <span className="text-gray-400">-</span>
                  <span className="bg-gray-100 px-2 py-1 rounded">{spec.value}</span>
                  <button type="button" onClick={() => removeSpec(i)} className="text-red-500 hover:text-red-700 text-xs">×</button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-indigo-700">
                {editingId ? (lang === 'ar' ? 'تحديث' : 'Update') : (lang === 'ar' ? 'إضافة' : 'Create')}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="px-6 py-2 border rounded-lg text-sm hover:bg-gray-50">
                {lang === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left">
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'الاسم' : 'Name'}</th>
              <th className="p-3 font-medium text-gray-500">{t.product.sar}</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'المخزون' : 'Stock'}</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'التصنيف' : 'Category'}</th>
              <th className="p-3 font-medium text-gray-500">{lang === 'ar' ? 'خيارات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-b hover:bg-gray-50">
                <td className="p-3">{lang === 'ar' && p.nameAr ? p.nameAr : p.name}</td>
                <td className="p-3">{p.price.toLocaleString()}</td>
                <td className="p-3">{p.countInStock}</td>
                <td className="p-3">{p.category?.name || '-'}</td>
                <td className="p-3 flex gap-2">
                  <button onClick={() => openEdit(p._id)} className="text-indigo-600 hover:underline text-xs">{lang === 'ar' ? 'تعديل' : 'Edit'}</button>
                  <button onClick={() => handleDelete(p._id)} className="text-red-500 hover:underline text-xs">{lang === 'ar' ? 'حذف' : 'Delete'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminProductsPage;
