import { Brand } from '@/features/catalog/models/Brand';
import { Category } from '@/features/catalog/models/Category';
import { Product } from '@/features/catalog/models/Product';
import { ProductVariant } from '@/features/catalog/models/ProductVariant';
import { Inventory } from '@/features/inventory/models/Inventory';
import { Coupon } from '@/features/marketing/models/Coupon';
import { User } from '@/features/users/models/User';
import { Role } from '@/features/admin/models/Role';
import { hashPassword } from '@/lib/security/argon2';
import { seedPermissionsAndRoles } from '@/lib/security/rbac';

export async function seedCatalogAndInventory() {
  try {
    // 0. Seed Roles, Permissions, and Super Admin
    await seedPermissionsAndRoles();
    const superAdminRole = await Role.findOne({ name: 'SUPER_ADMIN' });
    if (superAdminRole) {
      const adminUser = await User.findOne({ role: superAdminRole._id });
      if (!adminUser) {
        const passwordHash = await hashPassword('admin123');
        const newAdmin = new User({
          email: 'admin@store.io',
          username: 'admin',
          passwordHash,
          isEmailVerified: true,
          role: superAdminRole._id,
          status: 'ACTIVE',
          profile: {
            firstName: 'Super',
            lastName: 'Admin',
            avatarUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Super+Admin'
          }
        });
        await newAdmin.save();
        console.log('Super admin account seeded: admin@store.io / admin123');
      }
    }

    // 1. Seed Categories
    const categoryCount = await Category.countDocuments();
    if (categoryCount > 0) return; // Already seeded

    console.log('Seeding demo eCommerce data...');

    const electronics = new Category({ name: 'Electronics', slug: 'electronics', description: 'Gears, gadgets, and computers.' });
    const apparel = new Category({ name: 'Apparel', slug: 'apparel', description: 'Premium designer apparel.' });
    await Promise.all([electronics.save(), apparel.save()]);

    // 2. Seed Brands
    const brand1 = new Brand({ name: 'Nova Corp', slug: 'nova-corp', website: 'https://novacorp.io' });
    const brand2 = new Brand({ name: 'Omni Threads', slug: 'omni-threads', website: 'https://omnithreads.com' });
    await Promise.all([brand1.save(), brand2.save()]);

    // 3. Seed Products, Variants, & Inventories
    // Product A: Quantum Suit
    const productA = new Product({
      name: 'Quantum Tech Suit',
      slug: 'quantum-tech-suit',
      description: 'Futuristic atmospheric protection suit with built-in HUD and life support.',
      brandId: brand2._id,
      categoryId: apparel._id,
      approvalStatus: 'APPROVED',
      seoTitle: 'Buy Quantum Tech Suit - Omni Threads',
      seoDescription: 'Atmospheric protection suit with HUD and heating.',
    });
    await productA.save();

    const variantA1 = new ProductVariant({
      productId: productA._id,
      sku: 'QUANTUM-SUIT-M',
      price: 1200,
      compareAtPrice: 1500,
      attributes: { size: 'M', color: 'Midnight White' },
    });
    const variantA2 = new ProductVariant({
      productId: productA._id,
      sku: 'QUANTUM-SUIT-L',
      price: 1250,
      attributes: { size: 'L', color: 'Midnight White' },
    });
    await Promise.all([variantA1.save(), variantA2.save()]);

    // Product B: Holo Glasses
    const productB = new Product({
      name: 'HoloLens Pro Glasses',
      slug: 'hololens-pro-glasses',
      description: 'Mixed reality augmented display glasses for high-performance engineers.',
      brandId: brand1._id,
      categoryId: electronics._id,
      approvalStatus: 'APPROVED',
      seoTitle: 'HoloLens Pro Glasses - Augmented Displays',
      seoDescription: 'Mixed reality augmented display glasses for productivity.',
    });
    await productB.save();

    const variantB1 = new ProductVariant({
      productId: productB._id,
      sku: 'HOLOLENS-PRO',
      price: 850,
      compareAtPrice: 999,
      attributes: { model: 'V2', display: 'Micro-OLED' },
    });
    await variantB1.save();

    // 4. Seed Inventories for Variants
    await Promise.all([
      new Inventory({ sku: 'QUANTUM-SUIT-M', quantity: 20, reservedQuantity: 0 }).save(),
      new Inventory({ sku: 'QUANTUM-SUIT-L', quantity: 15, reservedQuantity: 0 }).save(),
      new Inventory({ sku: 'HOLOLENS-PRO', quantity: 30, reservedQuantity: 0 }).save(),
    ]);

    // 5. Seed Coupons
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + 6);
    await new Coupon({
      code: 'ENTERPRISE20',
      discountType: 'PERCENTAGE',
      value: 20,
      minOrderAmount: 100,
      expiresAt: expiry,
      usageLimit: 1000,
      usedCount: 0,
    }).save();

    console.log('eCommerce seeding completed.');

  } catch (error) {
    console.error('Error seeding eCommerce details:', error);
  }
}
