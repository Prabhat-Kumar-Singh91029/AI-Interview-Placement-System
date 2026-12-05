import React from 'react';
import { Target, Cpu, CheckCircle2, ShieldCheck, BookOpen, Layers } from 'lucide-react';

const AboutPage = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10">
      <div className="text-center space-y-2">
        <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 border border-slate-300 rounded-md text-slate-700">
          Project Documentation
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          About the System
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
          An AI-powered full-stack web application developed for engineering and MCA students to simulate placement interview rounds, practice question banks, and receive objective rubric feedback.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Project Objective</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Campus placement drives involve diverse rounds including technical screenings, quantitative aptitude, and behavioral HR interviews. Students frequently use fragmented tools with little to no actionable feedback. This project integrates all stages into a unified platform that guides students through an iterative cycle: Practice ➔ Evaluate ➔ Improve ➔ Practice Again.
          </p>
        </div>

        <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">System Architecture</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Built using the MERN stack (MongoDB, Express.js, React, Node.js) with JWT authentication and Recharts data visualization. The AI evaluation layer connects to LLM APIs via a decoupled backend service with strict JSON schema parsing and a fallback heuristic engine to ensure continuous availability.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">Rubric Evaluation Criteria</h2>
        <p className="text-xs text-slate-500">
          Interview responses are evaluated against standard industry competencies on a 10-point scale:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900">Technical Correctness</h3>
            <p className="text-[11px] text-slate-600 mt-1">Accuracy of conceptual definitions, programming logic, and architectural design.</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900">Communication Clarity</h3>
            <p className="text-[11px] text-slate-600 mt-1">Structured presentation, concise phrasing, and application of the STAR method.</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900">Relevance</h3>
            <p className="text-[11px] text-slate-600 mt-1">Directly answering the specific interviewer prompt without drifting into tangential topics.</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <h3 className="text-xs font-bold text-slate-900">Completeness</h3>
            <p className="text-[11px] text-slate-600 mt-1">Addressing trade-offs, edge-cases, and real-world practical implementations.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
