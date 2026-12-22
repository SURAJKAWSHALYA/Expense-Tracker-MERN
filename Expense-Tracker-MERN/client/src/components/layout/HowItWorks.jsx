import { motion } from 'framer-motion';
import { UserPlus, Wallet, BarChart3 } from 'lucide-react';
import TiltGlassCard from '../landing/TiltGlassCard';

const steps = [
  {
    step: '1',
    title: 'Create Your Account',
    description: 'Sign up with email verification or Google/Apple login, set your preferred display currency, and configure your profile.',
    icon: UserPlus,
  },
  {
    step: '2',
    title: 'Track Your Income and Expenses',
    description: 'Log income and expenses across custom categories, set category budgets with alert thresholds, and fund savings goals.',
    icon: Wallet,
  },
  {
    step: '3',
    title: 'Analyze and Improve Your Financial Habits',
    description: 'Review monthly, yearly, category, and budget performance reports with charts, statistical insights, and CSV exports.',
    icon: BarChart3,
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: 'easeOut' } },
};

export default function HowItWorks() {
  return (
    <motion.section
      id="how-it-works"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={containerVariants}
      className="mx-auto w-full max-w-7xl px-5 sm:px-8 pb-24"
    >
      <TiltGlassCard className="p-8 sm:p-14" glowColor="rgba(109, 74, 255, 0.12)">
        <motion.div variants={itemVariants} className="mb-14 text-center">
          <p className="text-sm uppercase tracking-[0.26em] text-[#6D4AFF] dark:text-yellow-400 transition-colors">
            How It Works
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#171326] dark:text-white sm:text-4xl transition-colors">
            Three simple steps to financial clarity
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-8 text-[#6B667A] dark:text-slate-300 transition-colors">
            Start tracking in minutes and build consistent money habits over time.
          </p>
        </motion.div>

        <div className="relative grid gap-8 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <motion.div key={step.step} variants={itemVariants} className="relative flex flex-col items-center gap-5 text-center p-4">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6D4AFF] to-[#8B5CF6] text-white shadow-lg shadow-[#6D4AFF]/25 z-10">
                  <Icon size={24} />
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border border-white dark:border-[#160d24] bg-[#FACC15] text-xs font-bold text-[#171326] shadow-sm">
                    {step.step}
                  </span>
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-[#171326] dark:text-white transition-colors">
                    {step.title}
                  </h3>
                  <p className="text-sm leading-6 text-[#6B667A] dark:text-slate-300 transition-colors">
                    {step.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </TiltGlassCard>
    </motion.section>
  );
}
