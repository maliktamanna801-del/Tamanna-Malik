import { useState, useEffect } from 'react';
import { auth, db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot, doc, getDoc, deleteDoc } from 'firebase/firestore';
import { SkillGapReport, Roadmap } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { 
  Target, 
  Calendar, 
  ChevronRight, 
  ExternalLink, 
  Trash2, 
  Clock, 
  AlertCircle,
  CheckCircle2,
  Trophy,
  Youtube,
  BookOpen,
  Globe,
  Download,
  CheckCircle,
  Circle
} from 'lucide-react';
import AIAssistant from '../components/AIAssistant';
import { updateDoc } from 'firebase/firestore';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function Dashboard() {
  const [reports, setReports] = useState<SkillGapReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<SkillGapReport | null>(null);
  const [selectedRoadmap, setSelectedRoadmap] = useState<Roadmap | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'reports'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reportsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SkillGapReport));
      setReports(reportsData);
      if (reportsData.length > 0 && !selectedReport) {
        handleSelectReport(reportsData[0]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSelectReport = async (report: SkillGapReport) => {
    setSelectedReport(report);
    const roadmapDoc = await getDoc(doc(db, 'roadmaps', report.roadmapId));
    if (roadmapDoc.exists()) {
      setSelectedRoadmap({ id: roadmapDoc.id, ...roadmapDoc.data() } as Roadmap);
    }
  };

  const toggleStepCompletion = async (stepIdx: number) => {
    if (!selectedRoadmap || !selectedRoadmap.id) return;

    const currentCompleted = selectedRoadmap.completedSteps || [];
    const isCompleted = currentCompleted.includes(stepIdx);
    
    const newCompleted = isCompleted 
      ? currentCompleted.filter(idx => idx !== stepIdx)
      : [...currentCompleted, stepIdx];

    try {
      await updateDoc(doc(db, 'roadmaps', selectedRoadmap.id), {
        completedSteps: newCompleted
      });
      setSelectedRoadmap({ ...selectedRoadmap, completedSteps: newCompleted });
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const exportToPDF = async () => {
    const element = document.getElementById('roadmap-content');
    if (!element) return;

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`SkillGap_Roadmap_${selectedReport?.targetRole}.pdf`);
  };

  const handleDeleteReport = async (report: SkillGapReport) => {
    if (!window.confirm('Are you sure you want to delete this report?')) return;
    
    try {
      await deleteDoc(doc(db, 'reports', report.id!));
      await deleteDoc(doc(db, 'roadmaps', report.roadmapId));
      if (selectedReport?.id === report.id) {
        setSelectedReport(null);
        setSelectedRoadmap(null);
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-indigo-100 dark:border-indigo-900 border-t-indigo-600 dark:border-t-indigo-400 rounded-full animate-spin" />
      </div>
    );
  }

  if (reports.length === 0) {
    return (
      <div className="text-center space-y-8 py-20">
        <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mx-auto">
          <Target className="w-12 h-12 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">No reports yet</h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            Start your first skill gap analysis to see your personalized roadmap and progress.
          </p>
        </div>
        <a
          href="/analyze"
          className="inline-flex items-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
        >
          Create New Analysis
          <ChevronRight className="w-5 h-5" />
        </a>
      </div>
    );
  }

  const chartData = selectedReport ? [
    { name: 'Strong', value: selectedReport.strongSkills.length, color: '#10b981' },
    { name: 'Weak', value: selectedReport.weakSkills.length, color: '#f59e0b' },
    { name: 'Missing', value: selectedReport.missingSkills.length, color: '#ef4444' },
  ] : [];

  return (
    <div className="grid lg:grid-cols-12 gap-8">
      {/* Sidebar: History */}
      <div className="lg:col-span-3 space-y-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">History</h2>
          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded-full">
            {reports.length} Reports
          </span>
        </div>
        <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto pr-2 custom-scrollbar">
          {reports.map((report) => (
            <button
              key={report.id}
              onClick={() => handleSelectReport(report)}
              className={`w-full text-left p-4 rounded-2xl border transition-all group relative ${
                selectedReport?.id === report.id
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none'
                  : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-indigo-200 dark:hover:border-indigo-700 text-gray-700 dark:text-gray-300'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-sm truncate pr-6">{report.targetRole}</h3>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteReport(report);
                  }}
                  className={`p-1 rounded-lg transition-colors ${
                    selectedReport?.id === report.id ? 'hover:bg-indigo-500' : 'hover:bg-red-50 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-500 dark:hover:text-red-400'
                  }`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2 text-[10px] opacity-80">
                <Calendar className="w-3 h-3" />
                {new Date(report.createdAt).toLocaleDateString()}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content: Report & Roadmap */}
      <div className="lg:col-span-9 space-y-8">
        <AnimatePresence mode="wait">
          {selectedReport && (
            <motion.div
              key={selectedReport.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {/* Header Card */}
              <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] shadow-xl shadow-indigo-100 dark:shadow-none border border-gray-100 dark:border-gray-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
                      <Trophy className="w-5 h-5" />
                      <span className="text-sm font-bold uppercase tracking-wider">Analysis Result</span>
                    </div>
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">{selectedReport.targetRole}</h1>
                    <p className="text-gray-500 dark:text-gray-400 font-medium">Level: {selectedReport.experienceLevel}</p>
                  </div>
                  <div className="flex gap-4">
                     <div className="text-center px-6 py-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800">
                        <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{selectedReport.strongSkills.length}</div>
                        <div className="text-[10px] font-bold text-indigo-400 dark:text-indigo-500 uppercase tracking-widest">Strong</div>
                     </div>
                     <div className="text-center px-6 py-3 bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-100 dark:border-amber-800">
                        <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{selectedReport.weakSkills.length}</div>
                        <div className="text-[10px] font-bold text-amber-400 dark:text-amber-500 uppercase tracking-widest">Weak</div>
                     </div>
                     <div className="text-center px-6 py-3 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-100 dark:border-red-800">
                        <div className="text-2xl font-bold text-red-600 dark:text-red-400">{selectedReport.missingSkills.length}</div>
                        <div className="text-[10px] font-bold text-red-400 dark:text-red-500 uppercase tracking-widest">Missing</div>
                     </div>
                  </div>
                </div>
              </div>

              {/* Visualization & Skills */}
              <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] shadow-xl shadow-indigo-100 dark:shadow-none border border-gray-100 dark:border-gray-800">
                  <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
                    <BarChart className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    Skill Distribution
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" className="dark:stroke-gray-800" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                        <YAxis hide />
                        <Tooltip 
                          cursor={{ fill: '#f9fafb' }}
                          contentStyle={{ 
                            borderRadius: '16px', 
                            border: 'none', 
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                            backgroundColor: '#fff',
                            color: '#111'
                          }}
                        />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] shadow-xl shadow-indigo-100 dark:shadow-none border border-gray-100 dark:border-gray-800 space-y-6">
                  <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-white">
                    <AlertCircle className="w-5 h-5 text-red-500" />
                    Critical Gaps
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedReport.missingSkills.map(skill => (
                      <span key={skill} className="px-4 py-2 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full text-sm font-bold border border-red-100 dark:border-red-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-xl font-bold flex items-center gap-2 pt-4 text-gray-900 dark:text-white">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    Your Strengths
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedReport.strongSkills.map(skill => (
                      <span key={skill} className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-full text-sm font-bold border border-emerald-100 dark:border-emerald-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Roadmap Section */}
              {selectedRoadmap && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800"></div>
                      <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white px-4">Learning Roadmap</h2>
                      <div className="h-px flex-1 bg-gray-200 dark:bg-gray-800"></div>
                    </div>
                    <button
                      onClick={exportToPDF}
                      className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 rounded-2xl font-bold hover:bg-gray-50 dark:hover:bg-gray-800 transition-all shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      Export PDF
                    </button>
                  </div>

                  {/* Progress Bar */}
                  <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm space-y-3">
                    <div className="flex justify-between items-center text-sm font-bold">
                      <span className="text-gray-500 dark:text-gray-400 uppercase tracking-widest">Overall Progress</span>
                      <span className="text-indigo-600 dark:text-indigo-400">
                        {Math.round(((selectedRoadmap.completedSteps?.length || 0) / selectedRoadmap.steps.length) * 100)}%
                      </span>
                    </div>
                    <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${((selectedRoadmap.completedSteps?.length || 0) / selectedRoadmap.steps.length) * 100}%` }}
                        className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                      />
                    </div>
                  </div>

                  <div id="roadmap-content" className="space-y-8 relative before:absolute before:left-8 before:top-8 before:bottom-8 before:w-px before:bg-indigo-100 dark:before:bg-indigo-900/30">
                    {selectedRoadmap.steps.map((step, idx) => {
                      const isCompleted = selectedRoadmap.completedSteps?.includes(idx);
                      return (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          className="relative pl-20"
                        >
                          <button 
                            onClick={() => toggleStepCompletion(idx)}
                            className={`absolute left-0 top-0 w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black shadow-lg transition-all z-10 border-4 ${
                              isCompleted 
                                ? 'bg-emerald-500 border-emerald-50 dark:border-emerald-900/30 text-white shadow-emerald-100 dark:shadow-none' 
                                : 'bg-white dark:bg-gray-900 border-indigo-50 dark:border-indigo-900/30 text-indigo-600 dark:text-indigo-400 shadow-indigo-100 dark:shadow-none'
                            }`}
                          >
                            {isCompleted ? <CheckCircle className="w-8 h-8" /> : idx + 1}
                          </button>
                          <div className={`bg-white dark:bg-gray-900 p-8 rounded-[2.5rem] shadow-xl shadow-indigo-100 dark:shadow-none border transition-all ${
                            isCompleted ? 'border-emerald-200 dark:border-emerald-900/30 bg-emerald-50/10 dark:bg-emerald-900/5' : 'border-gray-100 dark:border-gray-800 hover:border-indigo-200 dark:hover:border-indigo-700'
                          }`}>
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                              <h3 className={`text-2xl font-bold ${isCompleted ? 'text-emerald-900 dark:text-emerald-400 line-through opacity-60' : 'text-gray-900 dark:text-white'}`}>
                                {step.title}
                              </h3>
                              <div className="flex gap-2">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                                  step.priority === 'High' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' : 
                                  step.priority === 'Medium' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
                                }`}>
                                  {step.priority} Priority
                                </span>
                                <span className="px-3 py-1 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-full text-[10px] font-bold uppercase tracking-widest flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {step.estimatedTime}
                                </span>
                              </div>
                            </div>
                            
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-6">{step.description}</p>
                            
                            <div className="grid md:grid-cols-2 gap-6">
                              <div className="space-y-3">
                                <h4 className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Key Topics</h4>
                                <ul className="grid grid-cols-1 gap-2">
                                  {step.topics.map(topic => (
                                    <li key={topic} className="flex items-center gap-2 text-gray-700 dark:text-gray-300 text-sm">
                                      <div className="w-1.5 h-1.5 bg-indigo-400 dark:bg-indigo-600 rounded-full"></div>
                                      {topic}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="space-y-3">
                                <h4 className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Resources</h4>
                                <div className="space-y-2">
                                  {step.resources.map((res, ridx) => (
                                    <a
                                      key={ridx}
                                      href={res.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all group"
                                    >
                                      <div className="flex items-center gap-3">
                                        {res.type === 'YouTube' ? <Youtube className="w-4 h-4 text-red-500" /> :
                                         res.type === 'Course' ? <BookOpen className="w-4 h-4 text-emerald-500" /> :
                                         <Globe className="w-4 h-4 text-blue-500" />}
                                        <span className="text-sm font-semibold truncate max-w-[150px]">{res.title}</span>
                                      </div>
                                      <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </a>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <AIAssistant context={selectedReport ? `Target Role: ${selectedReport.targetRole}, Skills: ${selectedReport.currentSkills.join(', ')}` : undefined} />
    </div>
  );
}
