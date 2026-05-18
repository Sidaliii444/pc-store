import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../api/products';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';
import useTranslate from '../hooks/useTranslate';
import { useCart } from '../context/CartContext';

const ShopPage = () => {
  const t = useTranslate();
  const { lang } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);

  const currentSearch = searchParams.get('search') || '';
  const currentCategory = searchParams.get('category') || '';
  const currentSort = searchParams.get('sort') || '';

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = { page };
      if (currentSearch) params.search = currentSearch;
      if (currentCategory) params.category = currentCategory;
      if (currentSort) params.sort = currentSort;

      const { data } = await getProducts(params);
      setProducts(data.products);
      setPages(data.pages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [page, currentSearch, currentCategory, currentSort]);

  const updateParams = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{t.nav.shop}</h1>
        <div className="flex gap-4 items-center">
          <input
            type="text" placeholder={t.nav.search}
            value={currentSearch}
            onChange={(e) => updateParams('search', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-400 text-sm"
          />
          <select
            value={currentSort}
            onChange={(e) => updateParams('sort', e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="">{lang === 'ar' ? 'الافتراضي' : 'Default'}</option>
            <option value="price_asc">{lang === 'ar' ? 'السعر: من الأقل' : 'Price: Low to High'}</option>
            <option value="price_desc">{lang === 'ar' ? 'السعر: من الأعلى' : 'Price: High to Low'}</option>
            <option value="rating">{lang === 'ar' ? 'التقييم' : 'Rating'}</option>
            <option value="newest">{lang === 'ar' ? 'الأحدث' : 'Newest'}</option>
          </select>
        </div>
      </div>

      {loading ? <Loader /> : (
        <>
          {products.length === 0 ? (
            <p className="text-gray-500 text-center py-12">{lang === 'ar' ? 'لا توجد منتجات' : 'No products found'}</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setPage(i + 1)}
                  className={`px-4 py-2 rounded-lg text-sm ${page === i + 1 ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ShopPage;
