import React, { useState } from 'react';
import { BookOpen, BarChart3, Fingerprint, ShieldCheck, ArrowRight, Zap, Cloud, MousePointer2 } from 'lucide-react';
import Auth from '../components/auth/Auth';
import Modal from '../components/ui/Modal';

export default function Landing() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const features = [
    {
      title: "Consolidated Records",
      desc: "All your breed groups, health logs, and individual animals in one secure register.",
      icon: Fingerprint,
      color: "text-earth"
    },
    {
      title: "Real-time Profitability",
      desc: "Instant calculations of gross and net margins across all your livestock enterprises.",
      icon: BarChart3,
      color: "text-blue-600"
    },
    {
      title: "Cloud Sync (CIA Triad)",
      desc: "Your data is encrypted, backed up, and only accessible by you. Always available, even offline.",
      icon: ShieldCheck,
      color: "text-green-600"
    }
  ];

  const steps = [
    {
      id: "01",
      title: "Setup Enterprises",
      desc: "Enable Sheep, Goats, or Cattle and set your estimated annual costs."
    },
    {
      id: "02",
      title: "Register Animals",
      desc: "Tag individual animals and record births to track breeding performance."
    },
    {
      id: "03",
      title: "Track Sales",
      desc: "Log every sale to get real-time revenue and margin updates on your dashboard."
    }
  ];

  return (
    <div className="min-h-screen bg-cream overflow-x-hidden">
      {/* Hero Section */}
      <header className="relative bg-earth pt-16 pb-24 lg:pt-24 lg:pb-32 px-6 lg:px-12 overflow-hidden">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 opacity-10">
          <Zap className="w-96 h-96 text-white" />
        </div>
        
        <div className="max-w-6xl mx-auto relative z-10 text-center lg:text-left flex flex-col lg:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-sand text-xs font-bold uppercase tracking-widest">
              <Cloud className="w-3.5 h-3.5" /> Next-Gen Farm Management
            </div>
            <h1 className="font-playfair text-4xl lg:text-6xl text-white font-black leading-tight">
              Master Your Farm's <span className="text-gold">Profitability</span>
            </h1>
            <p className="text-sand/80 text-lg lg:text-xl max-w-xl">
              The Omunafaalama™ system provides small to medium scale farmers with the tools to track every animal, log every sale, and master their cashflow.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => setIsAuthOpen(true)}
                className="px-8 py-4 bg-gold text-earth font-black rounded-xl shadow-lg hover:bg-gold/90 transition-all flex items-center justify-center gap-2 group"
              >
                Get Started Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => document.getElementById('how-it-works').scrollIntoView({ behavior: 'smooth' })}
                className="px-8 py-4 bg-white/5 border border-white/20 text-white font-bold rounded-xl hover:bg-white/10 transition-all"
              >
                See How It Works
              </button>
            </div>
          </div>
          
          <div className="flex-1 w-full max-w-lg">
            <div className="bg-white/5 p-4 rounded-3xl border border-white/10 shadow-2xl backdrop-blur-sm">
              <div className="bg-white rounded-2xl p-6 shadow-inner space-y-4">
                <div className="flex items-center justify-between border-b pb-4">
                  <div className="w-12 h-2 bg-earth/10 rounded-full" />
                  <div className="w-8 h-8 bg-earth rounded-full" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="h-24 bg-sand/30 rounded-xl" />
                  <div className="h-24 bg-sand/30 rounded-xl" />
                </div>
                <div className="h-32 bg-earth/5 rounded-xl border border-earth/10 flex items-center justify-center italic text-earth/40 text-sm">
                  Analytics Preview
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Primary Features */}
      <section className="py-20 px-6 lg:px-12 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-playfair text-3xl lg:text-4xl text-earth font-black mb-4">Why Omunafaalama™?</h2>
            <div className="w-20 h-1.5 bg-gold mx-auto rounded-full" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {features.map((f, i) => (
              <div key={i} className="space-y-4 group">
                <div className={`w-14 h-14 bg-sand/20 rounded-2xl flex items-center justify-center ${f.color} group-hover:scale-110 transition-transform`}>
                  <f.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-earth">{f.title}</h3>
                <p className="text-app-text-3 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 px-6 lg:px-12 bg-sand/10 border-y border-app-border">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row items-end justify-between mb-16 gap-6">
            <div className="max-w-xl">
              <h2 className="font-playfair text-3xl lg:text-4xl text-earth font-black mb-4">Simple Onboarding</h2>
              <p className="text-app-text-3 text-lg">Designed for real farmers. No complex spreadsheets, just a powerful, intuitive interface.</p>
            </div>
            <div className="hidden lg:block">
               <BookOpen className="w-12 h-12 text-earth opacity-20" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <div key={i} className="bg-white p-8 rounded-2xl border border-app-border shadow-sm flex flex-col group hover:border-gold transition-colors">
                <span className="text-5xl font-black text-earth/5 mb-4 group-hover:text-gold/20 transition-colors tracking-tighter">{s.id}</span>
                <h4 className="text-lg font-bold text-earth mb-2">{s.title}</h4>
                <p className="text-sm text-app-text-3 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 lg:px-12">
        <div className="max-w-4xl mx-auto bg-earth rounded-[2.5rem] p-12 text-center relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gold/10 to-transparent pointer-events-none" />
          <h2 className="font-playfair text-3xl lg:text-4xl text-white font-bold mb-6 relative z-10">Start Growing Your Farm Business</h2>
          <p className="text-sand/70 mb-10 text-lg relative z-10">Join other farmers using the system to optimize their profits and secure their legacy.</p>
          <button 
            onClick={() => setIsAuthOpen(true)}
            className="px-12 py-5 bg-gold text-earth font-black rounded-2xl shadow-xl hover:scale-105 transition-all text-lg relative z-10"
          >
            Create Your Free Account
          </button>
        </div>
      </section>

      <footer className="py-12 border-t border-app-border text-center text-app-text-3 text-sm">
        <p>© 2026 Omunafaalama™ Management Systems. All rights reserved.</p>
      </footer>

      <Modal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} title="Join Omunafaalama™">
        <Auth onAuthComplete={() => setIsAuthOpen(false)} />
      </Modal>
    </div>
  );
}
