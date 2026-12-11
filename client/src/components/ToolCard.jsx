import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ToolCard({
  title,
  description,
  icon: Icon,
  credits = 1,
  to = '/editor/bg-remove',
  badge = null,
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [6, -6]), { stiffness: 260, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-6, 6]), { stiffness: 260, damping: 20 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative flex flex-col justify-between rounded-lg border border-white/[0.08] bg-surface-container/75 p-6 backdrop-blur-xl transition-colors duration-200 hover:border-primary/50 hover:shadow-glow"
    >
      <div>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-md border border-primary/30 bg-primary/15 text-gradient-cyan transition-transform duration-200 group-hover:scale-105">
            {Icon && <Icon className="h-5 w-5" />}
          </div>
          <div className="flex items-center gap-2">
            {badge && (
              <span className="rounded-full border border-accent/30 bg-accent/15 px-2.5 py-0.5 text-label-sm text-accent">
                {badge}
              </span>
            )}
            <span className="rounded-full border border-outline bg-surface-container-high px-2.5 py-0.5 text-label-sm text-on-surface-variant">
              {credits} {credits === 1 ? 'Credit' : 'Credits'}
            </span>
          </div>
        </div>

        <h3 className="font-display text-title-lg font-semibold text-on-surface">{title}</h3>
        <p className="mt-2 text-body-md text-on-surface-variant">{description}</p>
      </div>

      <Link
        to={to}
        className="mt-6 inline-flex items-center gap-1.5 text-label-lg font-semibold text-gradient-cyan transition-colors group-hover:text-white"
      >
        <span>Open Tool</span>
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
      </Link>
    </motion.div>
  );
}
