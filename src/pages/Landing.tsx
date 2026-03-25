import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BrainCircuit, Rocket, Target, BarChart3, ChevronRight, Sparkles } from 'lucide-react';

const features = [
  {
    icon: <BarChart3 className="w-6 h-6 text-indigo-600" />,
    title: "Skill Gap Analysis",
    description: "Compare your current skills with industry standards for your target role."
  },
  {
    icon: <Target className="w-6 h-6 text-violet-600" />,
    title: "Personalized Roadmap",
    description: "Get a step-by-step learning path tailored to your experience level."
  },
  {
    icon: <Rocket className="w-6 h-6 text-indigo-600" />,
    title: "Resource Curation",
    description: "Hand-picked free courses, YouTube tutorials, and documentation."
  }
];

export default function Landing() {
  return (
    <div className="space-y-24">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
          <div className="absolute top-0 left-1/4 w-72 h-72 bg-indigo-300/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-violet-300/20 rounded-full blur-3xl animate-pulse delay-700" />
        </div>

        <div className="text-center max-w-4xl mx-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm font-semibold border border-indigo-100 dark:border-indigo-800"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI-Powered Career Growth</span>
          </motion.div>

          <h1 className="text-6xl md:text-7xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-[1.1]">
            Bridge the Gap to Your <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 bg-[length:200%_auto] animate-gradient">
              Dream Career
            </span>
          </h1>

          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto leading-relaxed">
            Stop guessing what to learn next. Our AI analyzes your skills and generates a personalized roadmap to help you land your target role.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              to="/login"
              className="group px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 dark:shadow-none flex items-center gap-2"
            >
              Start Free Analysis
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/login"
              className="px-8 py-4 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 rounded-2xl font-bold text-lg border border-gray-200 dark:border-gray-800 hover:border-indigo-200 dark:hover:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all"
            >
              View Sample Roadmap
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid md:grid-cols-3 gap-8">
        {features.map((feature, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1 }}
            className="p-8 bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group"
          >
            <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              {feature.icon}
            </div>
            <h3 className="text-xl font-bold mb-3 text-gray-900 dark:text-white">{feature.title}</h3>
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{feature.description}</p>
          </motion.div>
        ))}
      </section>

      {/* Stats Section */}
      <section className="bg-indigo-900 dark:bg-indigo-950 rounded-[3rem] p-12 md:p-20 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-bold leading-tight">
              Built for the next generation of developers.
            </h2>
            <p className="text-indigo-200 dark:text-indigo-300/80 text-lg">
              Whether you're a student or a professional switching careers, SkillGap AI provides the clarity you need to succeed.
            </p>
            <div className="flex gap-8 pt-4">
              <div>
                <div className="text-3xl font-bold">50+</div>
                <div className="text-indigo-300 dark:text-indigo-400 text-sm">Target Roles</div>
              </div>
              <div>
                <div className="text-3xl font-bold">1000+</div>
                <div className="text-indigo-300 dark:text-indigo-400 text-sm">Curated Resources</div>
              </div>
            </div>
          </div>
          <div className="relative">
             <div className="aspect-video bg-indigo-800/50 dark:bg-indigo-900/50 rounded-2xl border border-indigo-700 dark:border-indigo-800 backdrop-blur-sm p-4 flex items-center justify-center">
                <BrainCircuit className="w-24 h-24 text-indigo-400 animate-pulse" />
             </div>
          </div>
        </div>
      </section>
    </div>
  );
}
