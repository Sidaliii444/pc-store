import Product from './models/Product.js';
import Category from './models/Category.js';
import User from './models/User.js';

const categories = [
  { name: 'Laptops', nameAr: 'لابتوب', slug: 'laptops', image: 'https://placehold.co/400x400?text=Laptops' },
  { name: 'Desktop PCs', nameAr: 'أجهزة مكتبية', slug: 'desktop-pcs', image: 'https://placehold.co/400x400?text=PCs' },
  { name: 'Processors', nameAr: 'معالجات', slug: 'processors', image: 'https://placehold.co/400x400?text=CPU' },
  { name: 'Graphics Cards', nameAr: 'بطاقات رسوميات', slug: 'graphics-cards', image: 'https://placehold.co/400x400?text=GPU' },
  { name: 'RAM', nameAr: 'رامات', slug: 'ram', image: 'https://placehold.co/400x400?text=RAM' },
  { name: 'Storage', nameAr: 'تخزين', slug: 'storage', image: 'https://placehold.co/400x400?text=Storage' },
  { name: 'Motherboards', nameAr: 'لوحات أم', slug: 'motherboards', image: 'https://placehold.co/400x400?text=MB' },
  { name: 'Accessories', nameAr: 'إكسسوارات', slug: 'accessories', image: 'https://placehold.co/400x400?text=Acc' },
];

const products = [
  { name: 'ASUS ROG Zephyrus G16', nameAr: 'لابتوب ASUS ROG Zephyrus G16', slug: 'asus-rog-zephyrus-g16', description: 'Intel Core i9, 32GB RAM, RTX 4070, 1TB SSD', price: 8499, countInStock: 5, brand: 'ASUS', featured: true, specs: [{ label: 'Processor', value: 'Intel Core i9-13900H' }, { label: 'RAM', value: '32GB DDR5' }, { label: 'Storage', value: '1TB NVMe SSD' }, { label: 'GPU', value: 'RTX 4070 8GB' }] },
  { name: 'MacBook Pro 16 M3 Max', nameAr: 'ماك بوك برو 16 M3 Max', slug: 'macbook-pro-16-m3-max', description: 'Apple M3 Max, 36GB RAM, 1TB SSD', price: 12999, countInStock: 3, brand: 'Apple', featured: true, specs: [{ label: 'Processor', value: 'Apple M3 Max' }, { label: 'RAM', value: '36GB Unified' }, { label: 'Storage', value: '1TB SSD' }, { label: 'Display', value: '16.2" Liquid Retina XDR' }] },
  { name: 'Custom Gaming PC - Ryzen 7', nameAr: 'كمبيوتر جيمنج مخصص - Ryzen 7', slug: 'custom-gaming-pc-ryzen-7', description: 'Ryzen 7 7800X3D, RTX 4080 Super, 32GB DDR5', price: 10999, countInStock: 2, brand: 'Custom', featured: true, specs: [{ label: 'Processor', value: 'Ryzen 7 7800X3D' }, { label: 'RAM', value: '32GB DDR5 6000MHz' }, { label: 'GPU', value: 'RTX 4080 Super 16GB' }, { label: 'Storage', value: '2TB NVMe SSD' }] },
  { name: 'Intel Core i9-14900K', nameAr: 'معالج Intel Core i9-14900K', slug: 'intel-core-i9-14900k', description: '24 Cores, 5.8GHz Max Turbo, LGA1700', price: 2499, countInStock: 10, brand: 'Intel', specs: [{ label: 'Cores', value: '24 (8P + 16E)' }, { label: 'Max Turbo', value: '5.8 GHz' }, { label: 'Socket', value: 'LGA1700' }, { label: 'TDP', value: '125W' }] },
  { name: 'NVIDIA RTX 4090', nameAr: 'بطاقة NVIDIA RTX 4090', slug: 'nvidia-rtx-4090', description: '24GB GDDR6X, Ada Lovelace', price: 7499, countInStock: 2, brand: 'NVIDIA', featured: true, specs: [{ label: 'VRAM', value: '24GB GDDR6X' }, { label: 'CUDA Cores', value: '16384' }, { label: 'Boost Clock', value: '2.52 GHz' }, { label: 'TDP', value: '450W' }] },
  { name: 'Corsair Vengeance 32GB DDR5', nameAr: 'رام Corsair Vengeance 32GB DDR5', slug: 'corsair-vengeance-32gb-ddr5', description: '32GB (2x16GB) DDR5 6000MHz', price: 549, countInStock: 20, brand: 'Corsair', specs: [{ label: 'Capacity', value: '32GB (2x16GB)' }, { label: 'Speed', value: '6000MHz' }, { label: 'Type', value: 'DDR5' }, { label: 'RGB', value: 'Yes' }] },
  { name: 'Samsung 990 Pro 2TB SSD', nameAr: 'قرص Samsung 990 Pro 2TB', slug: 'samsung-990-pro-2tb', description: 'NVMe M.2, 7450MB/s Read', price: 899, countInStock: 15, brand: 'Samsung', specs: [{ label: 'Capacity', value: '2TB' }, { label: 'Interface', value: 'NVMe M.2' }, { label: 'Read Speed', value: '7450 MB/s' }, { label: 'Write Speed', value: '6900 MB/s' }] },
  { name: 'Logitech G Pro X Superlight', nameAr: 'ماوس Logitech G Pro X Superlight', slug: 'logitech-g-pro-x-superlight', description: 'Wireless Gaming Mouse, 63g', price: 599, countInStock: 25, brand: 'Logitech', specs: [{ label: 'Weight', value: '63g' }, { label: 'Connection', value: 'Wireless' }, { label: 'Sensor', value: 'HERO 25K' }, { label: 'Battery', value: '70 hours' }] },
];

const seedData = async () => {
  const count = await Product.countDocuments();
  if (count > 0) {
    console.log('Data already exists, skipping seed.');
    return;
  }

  await Product.deleteMany({});
  await Category.deleteMany({});

  const adminUser = await User.findOne({ email: 'admin@pcstore.com' });
  if (!adminUser) {
    await User.create({ name: 'Admin', email: 'admin@pcstore.com', password: 'admin123', isAdmin: true });
    console.log('Admin user created: admin@pcstore.com / admin123');
  }

  const createdCategories = await Category.insertMany(categories);
  console.log(`${createdCategories.length} categories created`);

  const productsWithCategories = products.map((p, i) => ({
    ...p,
    category: createdCategories[i < 2 ? 0 : i < 4 ? 1 : i < 6 ? i - 2 : i < 8 ? i - 2 : 7]._id,
  }));

  const createdProducts = await Product.insertMany(productsWithCategories);
  console.log(`${createdProducts.length} products created`);
  console.log('Seed completed!');
};

export default seedData;
