import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import useTranslate from '../hooks/useTranslate';
import StarRating from './StarRating';

const ProductCard = ({ product }) => {
  const t = useTranslate();
  const { lang, addItem } = useCart();

  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 overflow-hidden">
      <Link to={`/product/${product.slug}`}>
        <div className="aspect-square bg-gray-50 flex items-center justify-center p-4">
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={product.name} className="w-full h-full object-contain" />
          ) : (
            <div className="text-gray-300 text-center">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}
        </div>
      </Link>
      <div className="p-4">
        <p className="text-xs text-indigo-500 font-medium mb-1">{product.brand}</p>
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-semibold text-gray-800 line-clamp-2 hover:text-indigo-600">
            {lang === 'ar' && product.nameAr ? product.nameAr : product.name}
          </h3>
        </Link>
        <div className="mt-1">
          <StarRating rating={product.rating} numReviews={product.numReviews} />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-indigo-600">{product.price.toLocaleString()}</span>
            <span className="text-xs text-gray-500 mr-1">{t.product.sar}</span>
          </div>
          {product.comparePrice && (
            <span className="text-sm text-gray-400 line-through">{product.comparePrice.toLocaleString()}</span>
          )}
        </div>
        <button
          onClick={(e) => { e.preventDefault(); addItem(product); }}
          disabled={product.countInStock === 0}
          className={`mt-3 w-full py-2 rounded-lg text-sm font-medium transition-colors ${
            product.countInStock > 0
              ? 'bg-indigo-600 text-white hover:bg-indigo-700'
              : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          {product.countInStock > 0 ? t.product.addToCart : t.product.outOfStock}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
