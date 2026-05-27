import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { ServiceCategory } from '../types/service';
import Image, { StaticImageData } from 'next/image';
import reputationImg from '../../../../../../../public/assets/presence/category-reputation.jpg';
import seoImg from '../../../../../../../public/assets/presence/category-seo.jpg';
import profilesImg from '../../../../../../../public/assets/presence/category-profiles.jpg';

interface CategoryTabsProps {
  activeCategory: ServiceCategory;
  onCategoryChange: (category: ServiceCategory) => void;
}

const categories: { id: ServiceCategory; label: string; image: StaticImageData }[] = [
  { id: 'reputation', label: 'Reputation', image: reputationImg },
  { id: 'seo', label: 'SEO', image: seoImg },
  { id: 'profiles', label: 'Profiles', image: profilesImg },
];

export function CategoryTabs({ activeCategory, onCategoryChange }: CategoryTabsProps) {
  return (
    <div className="flex items-center gap-6 md:gap-8">
      {categories.map((category) => (
        <button
          key={category.id}
          onClick={() => onCategoryChange(category.id)}
          className="category-btn group"
        >
          <motion.div
            className="relative"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
          >
           <Image
              src={category.image}
              alt={category.label}
              width={80}
              height={80}
              className={cn(
                'category-btn-image',
                activeCategory === category.id && 'active'
              )}
            />
            {activeCategory === category.id && (
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-primary"
                layoutId="categoryRing"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
          </motion.div>
          <span
            className={cn(
              'category-btn-label',
              activeCategory === category.id && 'active'
            )}
          >
            {category.label}
          </span>
        </button>
      ))}
    </div>
  );
}
