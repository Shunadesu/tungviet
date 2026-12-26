import Category from '../models/Category.js';
import { logger } from '../utils/logger.js';

/**
 * One-time migration to ensure backward-compatibility with old data.
 * - Old Categories have no mainTree → leave as null
 */
export const migrationService = {
  async runHierarchyMigration() {
    try {
      // Ensure Categories have a slug (back-compat). If missing, generate from name.
      const catsWithoutSlug = await Category.find({
        $or: [{ slug: { $exists: false } }, { slug: '' }, { slug: null }],
      }).select('_id name').lean();

      if (catsWithoutSlug.length > 0) {
        const slugify = (s) =>
          (s || '')
            .toString()
            .toLowerCase()
            .trim()
            .replace(/\s+/g, '-')
            .replace(/[^\w\-]+/g, '')
            .replace(/\-\-+/g, '-');
        const ops = catsWithoutSlug.map((c) => ({
          updateOne: {
            filter: { _id: c._id },
            update: { $set: { slug: slugify(c.name) } },
          },
        }));
        await Category.bulkWrite(ops);
        logger.info(
          { migrated: catsWithoutSlug.length },
          'Migrated Category.slug (one-time)'
        );
      }
    } catch (err) {
      logger.warn({ err: err.message }, 'Hierarchy migration skipped');
    }
  },
};

export default migrationService;