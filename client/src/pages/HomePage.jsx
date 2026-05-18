import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getFeaturedProducts } from '../api/products';
import { getCategories } from '../api/categories';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import { useCart } from '../context/CartContext';
import useTranslate from '../hooks/useTranslate';

const HomePage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featRes, catRes] = await Promise.all([
          getFeaturedProducts(),
          getCategories(),
        ]);
        setFeatured(featRes.data);
        setCategories(catRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <section className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{t.home.heroTitle}</h1>
          <p className="text-lg text-indigo-100 mb-8">{t.home.heroSub}</p>
          <Link to="/shop" className="inline-block bg-white text-indigo-600 px-8 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors">
            {t.home.shopNow}
          </Link>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.home.categories}</h2>
          <p className="text-gray-500 mb-6">{t.home.categoriesSub}</p>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
            {categories.map((cat) => (
              <Link key={cat._id} to={`/shop?category=${cat._id}`}
                className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-md hover:border-indigo-300 transition-all"
              >
                {cat.image && <img src={cat.image} alt={cat.name} className="w-16 h-16 mx-auto mb-2 object-contain" />}
                <span className="font-medium text-gray-700">{lang === 'ar' ? cat.nameAr : cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.home.featured}</h2>
        <p className="text-gray-500 mb-6">{t.home.featuredSub}</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
