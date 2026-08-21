import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Search, Filter, Box } from 'lucide-react';
import { useCartStore } from '../store/cart';
import Breadcrumb from '../components/Breadcrumb';
import toast from 'react-hot-toast';

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'All'>('All');
  const addItem = useCartStore(state => state.addItem);

  useEffect(() => {
    Promise.all([
      fetch('/api/shop/products').then(res => res.json()),
      fetch('/api/shop/categories').then(res => res.json())
    ])
      .then(([productsData, categoriesData]) => {
        const published = (Array.isArray(productsData) ? productsData : []).filter((p: any) => p.status !== 'draft');
        setProducts(published);
        setFilteredProducts(published);
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      })
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    let result = products;
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.categoryId === selectedCategory);
    }
    if (searchQuery) {
      result = result.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }
    setFilteredProducts(result);
  }, [searchQuery, selectedCategory, products]);

  const handleAddToCart = (product: any, e: any) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.salePrice || product.price,
      quantity: 1,
      image: product.featuredImage,
      isDigital: !!product.isDigital
    });
    toast.success('Added to cart!');
  };

  const getCategoryName = (categoryId: number) => {
    return categories.find(c => c.id === categoryId)?.name || 'Product';
  };

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <Breadcrumb 
        items={[
          { label: 'Shop' }
        ]} 
      />
      
      <div className="bg-slate-900 pt-16 pb-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute w-[400px] h-[400px] top-0 right-0 bg-blue-500 rounded-full blur-[100px] mix-blend-screen"></div>
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight">Software & Hardware <span className="text-blue-400">Products</span></h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Discover premium IT products, software licenses, and digital assets to elevate your business.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-10 relative z-20">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar */}
          <div className="lg:w-72 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 sticky top-28">
              <div className="flex items-center gap-2 font-bold text-lg text-slate-900 mb-6 pb-4 border-b border-slate-100">
                <Filter className="w-5 h-5 text-blue-600" />
                Filters & Categories
              </div>
              
              <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input 
                  type="text" 
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                />
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold tracking-widest text-slate-400 uppercase mb-3">Categories</h3>
                <button
                  onClick={() => setSelectedCategory('All')}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-between ${
                    selectedCategory === 'All' 
                      ? 'bg-blue-50 text-blue-700' 
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  All Products
                </button>
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-between ${
                      selectedCategory === cat.id 
                        ? 'bg-blue-50 text-blue-700' 
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
                <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-slate-500 font-medium">Loading products...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 group border border-slate-100 flex flex-col overflow-hidden">
                    <Link to={`/products/${product.slug}`} className="aspect-square bg-slate-50 relative flex items-center justify-center overflow-hidden border-b border-slate-100 p-6">
                      {product.featuredImage ? (
                        <img src={product.featuredImage} alt={product.name} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <Box className="w-16 h-16 text-slate-300 group-hover:scale-110 transition-transform duration-500" />
                      )}
                      
                      {product.status === 'out_of_stock' && (
                        <div className="absolute top-4 right-4 bg-red-100 text-red-600 px-3 py-1 text-xs font-bold uppercase rounded-full">
                          Out of Stock
                        </div>
                      )}
                      {product.salePrice && product.status !== 'out_of_stock' && (
                        <div className="absolute top-4 right-4 bg-green-100 text-green-700 px-3 py-1 text-xs font-bold uppercase rounded-full">
                          Sale
                        </div>
                      )}
                    </Link>
                    
                    <div className="p-6 flex flex-col flex-grow">
                      <div className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
                        {getCategoryName(product.categoryId)}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                        <Link to={`/products/${product.slug}`}>{product.name}</Link>
                      </h3>
                      
                      <div className="mt-auto pt-4 flex items-center justify-between">
                        <div className="flex flex-col">
                          {product.salePrice ? (
                            <>
                              <span className="text-sm text-slate-400 line-through">৳{product.price.toLocaleString()}</span>
                              <span className="text-xl font-bold text-slate-900">৳{product.salePrice.toLocaleString()}</span>
                            </>
                          ) : (
                            <span className="text-xl font-bold text-slate-900">৳{product.price.toLocaleString()}</span>
                          )}
                        </div>
                        
                        <button 
                          onClick={(e) => handleAddToCart(product, e)}
                          disabled={product.status === 'out_of_stock'}
                          className="w-12 h-12 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed group/btn"
                        >
                          <ShoppingCart className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                
                {filteredProducts.length === 0 && (
                  <div className="col-span-full text-center py-24 bg-white rounded-3xl shadow-sm border border-slate-100">
                    <Box className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-900 mb-2">No products found</h3>
                    <p className="text-slate-500">Try adjusting your search or category filter.</p>
                  </div>
                )}
              </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
}
