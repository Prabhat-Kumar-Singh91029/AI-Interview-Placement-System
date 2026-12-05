import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  BrainCircuit,
  FileCheck2,
  BarChart2,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  Shield,
  Layers,
  Code2,
} from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="pt-12 pb-14 border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 border border-slate-300 rounded-md text-slate-700 text-xs font-semibold">
            <GraduationCap className="w-4 h-4 text-slate-700" />
            <span>Academic Project • Placement Preparation Platform</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            AI Interview & Placement Preparation System
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            A centralized platform for practicing technical, HR, and aptitude interviews with AI-powered question generation, rubric-based answer evaluation, and personalized feedback for college students.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/register"
              className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-lg border border-slate-300 shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>Sign In to Dashboard</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 border-t border-slate-100 text-left text-xs text-slate-600">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-1">Target Audience</span>
              <span>Engineering & MCA students preparing for campus hiring and placement cells.</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-1">Core Functionality</span>
              <span>Dynamic AI mock interviews, practice test bank, and resume skill gap benchmarking.</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-900 block mb-1">Evaluation Model</span>
              <span>Granular rubric scoring across technical correctness, communication clarity, and completeness.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Preparation Workflow Steps */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-slate-900">Placement Preparation Workflow</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-xl mx-auto">
            The continuous practice-evaluate-improve cycle designed to prepare candidates for campus recruitment rounds.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              step: '1',
              title: 'Profile & Skills',
              desc: 'Select your target job role, list technical competencies, and upload your PDF resume for skill benchmarking.',
            },
            {
              step: '2',
              title: 'Practice Modules',
              desc: 'Drill through timed MCQ sets organized by category, topic, and difficulty with immediate answer explanations.',
            },
            {
              step: '3',
              title: 'AI Mock Interview',
              desc: 'Participate in simulated turn-by-turn interviews using typed or voice answers with dynamic question generation.',
            },
            {
              step: '4',
              title: 'Feedback & Analytics',
              desc: 'Review structured rubric evaluations, identify weak topics, and follow prioritized 5-day improvement recommendations.',
            },
          ].map((item) => (
            <div key={item.step} className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm space-y-2">
              <div className="w-7 h-7 rounded-md bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                {item.step}
              </div>
              <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Major System Modules Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-slate-900">Core System Modules</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-xl mx-auto">
            Modular software architecture addressing all major stages of technical recruitment.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">AI Mock Interview Simulator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Conducts simulated interviews using role-tailored questions across Technical, HR, and Role-specific tracks with voice or text response options.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Rubric Answer Evaluation</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Analyzes submitted answers across relevance, technical correctness, clarity, completeness, strengths, and targeted improvement suggestions.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
              <Code2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Question Bank & Practice Tests</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Curated tests covering Technical (JavaScript, React, DBMS, OS, DSA), HR behavioral questions, and Quantitative Aptitude.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Resume Skill Gap Analyzer</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Extracts skills from uploaded PDF resumes, computes match scores against target roles, and pinpoints missing prerequisite technologies.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
              <BarChart2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Performance Dashboard</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Interactive Recharts visualizations comparing student performance against placement cutoffs and tracking score trajectories over time.
            </p>
          </div>

          <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Placement Cell Administration</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Administrative tools for placement officers to audit student readiness, review interview transcripts, and curate custom questions.
            </p>
          </div>
        </div>
      </section>

      {/* Target Job Roles */}
      <section className="bg-slate-100 py-12 border-y border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-xl font-bold text-slate-900">Supported Target Roles & Frameworks</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
            Configurable evaluation tracks calibrated for standard campus recruitment profiles.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
            {[
              'MERN Developer',
              'Full Stack Developer',
              'Frontend Developer',
              'Backend Developer',
              'Java Developer',
              'Python Developer',
              'Software Engineer',
              'Data Analyst',
            ].map((role) => (
              <span
                key={role}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-700 shadow-sm"
              >
                {role}
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
