import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { analyzeSkillGap } from '../services/gemini';
import { motion } from 'framer-motion';
import { 
  Plus, 
  X, 
  Target, 
  ChevronRight, 
  Sparkles, 
  GraduationCap, 
  Briefcase,
  AlertCircle
} from 'lucide-react';

const roles = [
  "Software Development Engineer (SDE)",
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "Data Analyst",
  "DevOps Engineer",
  "Mobile App Developer",
  "UI/UX Designer",
  "Cybersecurity Analyst"
];

const levels = ["Beginner", "Intermediate", "Advanced"];

export default function SkillInput() {
  const [targetRole, setTargetRole] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Beginner');
  const [currentSkills, setCurrentSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const addSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill && !currentSkills.includes(newSkill)) {
      setCurrentSkills([...currentSkills, newSkill]);
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setCurrentSkills(currentSkills.filter(s => s !== skill));
  };

  const handleSubmit = async () => {
    if (!targetRole || currentSkills.length === 0) {
      setError('Please select a role and add at least one skill.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const analysis = await analyzeSkillGap(currentSkills, targetRole, experienceLevel);
      
      const roadmapRef = await addDoc(collection(db, 'roadmaps'), {
        userId: auth.currentUser?.uid,
        steps: analysis.roadmap,
        createdAt: new Date().toISOString(),
      });

      await addDoc(collection(db, 'reports'), {
        userId: auth.currentUser?.uid,
        currentSkills,
        targetRole,
        experienceLevel,
        missingSkills: analysis.missingSkills,
        weakSkills: analysis.weakSkills,
        strongSkills: analysis.strongSkills,
        roadmapId: roadmapRef.id,
        createdAt: new Date().toISOString(),
      });

      navigate('/dashboard');
    } catch (err: any) {
      setError('Failed to analyze skills. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white">Analyze Your Skill Gap</h1>
        <p className="text-gray-500 dark:text-gray-400 text-lg max-w-2xl mx-auto">
          Tell us about your current skills and your dream role. Our AI will handle the rest.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column: Role & Level */}
        <div className="space-y-8">
          <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] shadow-xl shadow-indigo-100 dark:shadow-none border border-gray-100 dark:border-gray-800 space-y-6">
            <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 mb-2">
              <Briefcase className="w-6 h-6" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Target Career</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1">Dream Role</label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="block w-full px-4 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none appearance-none cursor-pointer text-gray-900 dark:text-white"
                >
                  <option value="">Select a role...</option>
                  {roles.map(role => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1">Experience Level</label>
                <div className="grid grid-cols-3 gap-2">
                  {levels.map(level => (
                    <button
                      key={level}
                      onClick={() => setExperienceLevel(level)}
                      className={`py-3 rounded-xl text-sm font-bold transition-all ${
                        experienceLevel === level
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none'
                          : 'bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-red-600 dark:text-red-400 rounded-2xl flex items-center gap-3 text-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right Column: Skills */}
        <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] shadow-xl shadow-indigo-100 dark:shadow-none border border-gray-100 dark:border-gray-800 space-y-6">
          <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400 mb-2">
            <GraduationCap className="w-6 h-6" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Current Skills</h2>
          </div>

          <form onSubmit={addSkill} className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              placeholder="Add a skill (e.g. React, Python)"
              className="flex-1 px-4 py-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none text-gray-900 dark:text-white"
            />
            <button
              type="submit"
              className="p-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-none"
            >
              <Plus className="w-6 h-6" />
            </button>
          </form>

          <div className="flex flex-wrap gap-2 min-h-[100px]">
            {currentSkills.length === 0 ? (
              <p className="text-gray-400 dark:text-gray-500 text-sm italic py-4">No skills added yet...</p>
            ) : (
              currentSkills.map(skill => (
                <motion.span
                  key={skill}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 rounded-full text-sm font-bold border border-indigo-100 dark:border-indigo-800"
                >
                  {skill}
                  <button onClick={() => removeSkill(skill)} className="hover:text-red-500 dark:hover:text-red-400 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </motion.span>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-8">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="group px-12 py-5 bg-indigo-600 text-white rounded-[2rem] font-bold text-xl hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-200 dark:shadow-none flex items-center gap-3 disabled:opacity-50"
        >
          {loading ? (
            <>
              <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing Skills...
            </>
          ) : (
            <>
              <Sparkles className="w-6 h-6" />
              Generate Roadmap
              <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
