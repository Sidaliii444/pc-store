import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductBySlug, createReview } from '../api/products';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import useTranslate from '../hooks/useTranslate';
import StarRating from '../components/StarRating';
import Loader from '../components/Loader';
import Message from '../components/Message';

const ProductDetailsPage = () => {
  const { slug } = useParams();
  const t = useTranslate();
  const { lang, addItem } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getProductBySlug(slug);
        setProduct(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [slug]);

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await createReview(product._id, { rating, comment });
      setReviewMsg({ type: 'success', text: lang === 'ar' ? 'تم إضافة تقييمك' : 'Review submitted!' });
      setComment('');
      const { data } = await getProductBySlug(slug);
      setProduct(data);
    } catch (err) {
      setReviewMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  if (loading) return <Loader />;
  if (!product) return <Message>{lang === 'ar' ? 'المنتج غير موجود' : 'Product not found'}</Message>;

  const displayName = lang === 'ar' && product.nameAr ? product.nameAr : product.name;
  const displayDesc = lang === 'ar' && product.descriptionAr ? product.descriptionAr : product.description;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <nav className="text-sm text-gray-500 mb-6">
        <Link to="/" className="hover:text-indigo-600">{t.nav.home}</Link> / <Link to="/shop" className="hover:text-indigo-600">{t.nav.shop}</Link> / <span className="text-gray-800">{displayName}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <div className="aspect-square bg-gray-50 rounded-xl flex items-center justify-center p-8 border">
            {product.images?.[activeImage] ? (
              <img src={product.images[activeImage]} alt={product.name} className="max-w-full max-h-full object-contain" />
            ) : (
              <div className="text-gray-300 text-center">
                <svg className="w-24 h-24 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 mt-4">
              {product.images.map((img, idx) => (
                <button key={idx} onClick={() => setActiveImage(idx)}
                  className={`w-16 h-16 rounded-lg border-2 overflow-hidden ${idx === activeImage ? 'border-indigo-500' : 'border-gray-200'}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">{displayName}</h1>
          {product.brand && <p className="text-sm text-indigo-500 font-medium mb-2">{product.brand}</p>}
          <StarRating rating={product.rating} numReviews={product.numReviews} />

          <div className="mt-4">
            <span className="text-3xl font-bold text-indigo-600">{product.price.toLocaleString()}</span>
            <span className="text-sm text-gray-500 mr-1">{t.product.sar}</span>
            {product.comparePrice && (
              <span className="text-lg text-gray-400 line-through mr-3">{product.comparePrice.toLocaleString()}</span>
            )}
          </div>

          <p className="text-gray-600 mt-4 leading-relaxed">{displayDesc}</p>

          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center border border-gray-300 rounded-lg">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 text-gray-600 hover:bg-gray-100">-</button>
              <span className="px-4 py-2 text-gray-800 font-medium">{qty}</span>
              <button onClick={() => setQty(Math.min(product.countInStock, qty + 1))} className="px-3 py-2 text-gray-600 hover:bg-gray-100">+</button>
            </div>
            <button
              onClick={() => addItem(product, qty)}
              disabled={product.countInStock === 0}
              className={`flex-1 py-3 rounded-lg font-medium text-lg ${
                product.countInStock > 0
                  ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              {product.countInStock > 0 ? t.product.addToCart : t.product.outOfStock}
            </button>
          </div>
          <p className={`text-sm mt-2 ${product.countInStock > 0 ? 'text-green-600' : 'text-red-500'}`}>
            {product.countInStock > 0 ? `${t.product.inStock}: ${product.countInStock}` : t.product.outOfStock}
          </p>
        </div>
      </div>

      {product.specs?.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-gray-800 mb-4">{t.product.specs}</h2>
          <div className="bg-white border rounded-xl overflow-hidden">
            {product.specs.map((spec, i) => (
              <div key={i} className={`flex px-6 py-3 ${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                <span className="w-1/2 font-medium text-gray-700">{lang === 'ar' && spec.labelAr ? spec.labelAr : spec.label}</span>
                <span className="w-1/2 text-gray-600">{lang === 'ar' && spec.valueAr ? spec.valueAr : spec.value}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-xl font-bold text-gray-800 mb-4">{t.product.reviews} ({product.reviews?.length})</h2>
        {product.reviews?.length > 0 ? (
          <div className="space-y-4 mb-8">
            {product.reviews.map((rev, i) => (
              <div key={i} className="bg-white border rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-700">{rev.name}</span>
                  <span className="text-xs text-gray-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                </div>
                <StarRating rating={rev.rating} />
                <p className="text-gray-600 mt-2 text-sm">{rev.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 mb-6">{lang === 'ar' ? 'لا توجد تقييمات بعد' : 'No reviews yet'}</p>
        )}

        {user ? (
          <form onSubmit={handleReview} className="bg-white border rounded-xl p-6">
            <h3 className="font-semibold mb-4">{t.product.writeReview}</h3>
            {reviewMsg && <Message type={reviewMsg.type}>{reviewMsg.text}</Message>}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.product.rating}</label>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="px-3 py-2 border rounded-lg">
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.product.comment}</label>
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400" required />
            </div>
            <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">{t.product.submit}</button>
          </form>
        ) : (
          <p className="text-gray-500">
            <Link to="/login" className="text-indigo-600 hover:underline">{lang === 'ar' ? 'سجل دخول' : 'Login'}</Link>
            {lang === 'ar' ? ' لتكتب تقييماً' : ' to write a review'}
          </p>
        )}
      </section>
    </div>
  );
};

export default ProductDetailsPage;
