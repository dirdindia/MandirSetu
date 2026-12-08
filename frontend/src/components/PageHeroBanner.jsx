import { motion } from 'framer-motion';

/**
 * Shared animated hero banner with subtle Ken Burns image reveal,
 * sacred mandala glow, and staggered text entrance.
 */
export default function PageHeroBanner({ imageSrc, imageAlt, mantra, title, subtitle }) {
  return (
    <>
      <section className="relative h-[60vh] min-h-[400px] flex flex-col justify-end items-center pt-16 overflow-hidden">
        <motion.div
          initial={{ scale: 1.08, opacity: 0.75 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img
            src={imageSrc}
            alt={imageAlt}
            className="w-full h-full object-cover"
          />
        </motion.div>

        <div className="absolute inset-0 z-10 bg-gradient-to-b from-maroon-darker/90 via-maroon/70 to-premium pointer-events-none" />

        {/* Subtle Rotating Sacred Ring Behind Title */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none overflow-hidden">
          <svg
            viewBox="0 0 300 300"
            className="w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] text-gold/10 animate-spin-slow"
            fill="none"
          >
            <circle cx="150" cy="150" r="140" stroke="currentColor" strokeWidth="1" strokeDasharray="6 6" />
            <circle cx="150" cy="150" r="105" stroke="currentColor" strokeWidth="0.8" />
          </svg>
        </div>

        {/* Hero Content */}
        <div className="relative z-20 flex flex-col items-center text-center px-4 w-full max-w-5xl pb-16">
          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-gold text-lg sm:text-xl font-serif tracking-widest mb-2"
          >
            {mantra}
          </motion.h2>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="text-5xl sm:text-7xl font-serif text-white mb-4 drop-shadow-xl uppercase tracking-wider"
          >
            {title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-sm sm:text-lg text-premium max-w-2xl mx-auto leading-relaxed drop-shadow-md font-light italic"
          >
            {subtitle}
          </motion.p>
        </div>
      </section>

      {/* Decorative Animated Divider */}
      <motion.div
        initial={{ opacity: 0, scale: 0.6 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="mt-20 mb-10 flex justify-center text-gold"
      >
        <span className="text-2xl">▲</span>
      </motion.div>
    </>
  );
}
