import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight, FiLayers } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { getLocalizedField } from '../utils/i18nField';
import { htmlToExcerpt } from '../utils/html';
import placeholderProduct from '../assets/placeholder-product.svg';

/**
 * Card "sản phẩm chính" (product line / danh mục sản phẩm) cho lưới ở trang
 * /products.
 *
 * Mỗi card = 1 product line: ảnh vuông, tên, mô tả rút gọn, badge số SKU và
 * link "Xem chi tiết". Bấm vào card (hoặc link) điều hướng tới trang chi tiết
 * `/{lang}/categories/:id`, nơi liệt kê các SKU bên trong.
 */
const ProductLineCard = ({ group, lang = 'vi', index = 0 }) => {
  const { t } = useTranslation();
  const line = group?.line;
  if (!line) return null;

  const name = getLocalizedField(line, lang, 'name', 'nameEn');
  const description = getLocalizedField(line, lang, 'description', 'descriptionEn');
  const excerpt = htmlToExcerpt(description, 140);
  const detailUrl = `/${lang}/categories/${line._id}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.28 }}
      className="group h-full flex flex-col bg-white border border-gray-100 rounded-2xl overflow-hidden hover:border-primary/40 hover:shadow-card transition-all duration-200"
    >
      <Link to={detailUrl} className="flex flex-col flex-1">
        <div className="aspect-square bg-primary-50 overflow-hidden">
          <img
            src={line.imageUrl || placeholderProduct}
            alt={name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = placeholderProduct;
            }}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div className="flex flex-col flex-1 p-4">
          <h3 className="text-sm font-semibold text-slate-900 group-hover:text-primary transition-colors line-clamp-2">
            {name}
          </h3>

          <p className="mt-1.5 text-xs text-slate-500 leading-relaxed line-clamp-2">
            {excerpt || t('product.noDescription')}
          </p>

          <div className="mt-auto pt-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary-50 text-primary text-[10px] font-semibold">
              <FiLayers size={9} />
              {t('product.skuCount', { n: group.skuCount ?? 0 })}
            </span>

            <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
              {t('product.viewDetails')}
              <FiArrowRight
                size={12}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
};

export default ProductLineCard;
