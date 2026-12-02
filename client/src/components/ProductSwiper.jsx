import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import { motion } from 'framer-motion';
import ProductCard from './ProductCard';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

/**
 * ProductSwiper - carousel sản phẩm (khối "Slide" của wireframe).
 *
 * Component này chỉ lo render giao diện; nguồn dữ liệu do component cha
 * (`FeaturedProductsCarousel`) cung cấp qua prop `products`.
 */
const ProductSwiper = ({ products = [], title, subtitle, eyebrow }) => {
  if (!products || products.length === 0) return null;

  return (
    <div>
      {(title || eyebrow) && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45 }}
          className="mb-8"
        >
          {eyebrow && (
            <span className="heading-eyebrow mb-2 inline-block">{eyebrow}</span>
          )}
          <h2 className="heading-section">{title}</h2>
          {subtitle && <p className="mt-3 text-sm md:text-base text-slate-600 max-w-2xl">{subtitle}</p>}
        </motion.div>
      )}

      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        spaceBetween={16}
        slidesPerView={1}
        navigation
        pagination={{ clickable: true }}
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        breakpoints={{
          480: { slidesPerView: 2 },
          768: { slidesPerView: 3 },
          1280: { slidesPerView: 4 },
        }}
        className="pb-10"
      >
        {products.map((product, index) => (
          <SwiperSlide key={product._id}>
            <ProductCard product={product} index={index} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
};

export default ProductSwiper;
