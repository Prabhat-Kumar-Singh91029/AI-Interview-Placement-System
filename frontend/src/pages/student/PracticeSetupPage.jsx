import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { Code2, Play, History } from 'lucide-react';

const PracticeSetupPage = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState(['Technical', 'HR', 'Aptitude']);
  const [topicsByCategory, setTopicsByCategory] = useState({
    Technical: ['JavaScript', 'React', 'Node.js', 'Express.js', 'MongoDB', 'SQL', 'DBMS', 'Operating System', 'DSA'],
    HR: ['Tell me about yourself', 'Strengths', 'Weaknesses', 'Conflict management', 'Why should we hire you?'],
    Aptitude: ['Time and Work', 'Percentage', 'Time Speed Distance', 'HCF and LCM', 'Probability'],
  });

  const [selectedCategory, setSelectedCategory] = useState('Technical');
  const [selectedTopic, setSelectedTopic] = useState('All Topics');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Medium');
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTaxonomy = async () => {
      try {
        const res = await api.get('/questions/taxonomy');
        if (res.data.success) {
          setCategories(res.data.categories || ['Technical', 'HR', 'Aptitude']);
          setTopicsByCategory(res.data.topicsByCategory);
        }
      } catch (err) {
        console.warn('Could not fetch taxonomy, using safe defaults:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTaxonomy();
  }, []);

  const handleStart = (e) => {
    e.preventDefault();
    navigate('/practice/session', {
      state: {
        category: selectedCategory,
        topic: selectedTopic,
        difficulty: selectedDifficulty,
        count: questionCount,
      },
    });
  };

  const currentTopics = topicsByCategory[selectedCategory] || [];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Placement Practice Room</h1>
          <p className="text-xs text-slate-500 mt-1">
            Configure focused MCQ tests across Technical, HR, and Quantitative Aptitude question banks.
          </p>
        </div>

        <Link
          to="/practice/history"
          className="inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg shadow-sm transition-colors"
        >
          <History className="w-4 h-4 text-slate-600" />
          <span>View Practice History</span>
        </Link>
      </div>

      <form onSubmit={handleStart} className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200 shadow-sm space-y-6">
        {/* Category Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            1. Select Test Category
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedTopic('All Topics');
                }}
                className={`py-3 px-4 rounded-lg text-sm font-bold border transition-colors text-center ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Topic Selection */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            2. Choose Specific Topic
          </label>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-blue-600 font-medium"
          >
            <option value="All Topics">All Topics in {selectedCategory}</option>
            {currentTopics.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        {/* Difficulty Level */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            3. Target Difficulty
          </label>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {['All', 'Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDifficulty(diff)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors text-center ${
                  selectedDifficulty === diff
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* Number of Questions */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            4. Number of Questions
          </label>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {[5, 10, 15, 20].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => setQuestionCount(num)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors text-center ${
                  questionCount === num
                    ? 'bg-blue-50 text-blue-700 border-blue-300 font-bold'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {num} Questions
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Launch Timed Practice Test</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PracticeSetupPage;
