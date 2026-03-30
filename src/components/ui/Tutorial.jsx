import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { ChevronRight, ChevronLeft, X, Play, Info, Target, Landmark, PieChart, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Tutorial() {
  const { showTutorial, completeTutorial } = useFarm();
  const [step, setStep] = useState(0);

  if (!showTutorial) return null;

  const tutorialSteps = [
    {
      title: "Welcome to Omunafaalama™",
      content: "This system is designed to help you manage your farm's profitability. Let's take a 60-second tour of the key features.",
      icon: Play,
      color: "bg-earth text-white"
    },
    {
      title: "Your Dashboard Insights",
      content: "View your total revenue, costs, and net profit at a glance. The charts help you see which enterprise (Sheep, Goats, or Cattle) is performing best.",
      icon: PieChart,
      color: "bg-blue-600 text-white"
    },
    {
      title: "Operations: Livestock Setup",
      content: "Start by enabling your enterprises in 'Livestock Setup'. Here you can set your annual cost estimates for feed, vet, and labour.",
      icon: Target,
      color: "bg-gold text-earth"
    },
    {
      title: "Individual Animal Register",
      content: "The heart of the system. Record every animal by eartag, track births, and monitor health history for precise management.",
      icon: Info,
      color: "bg-green-600 text-white"
    },
    {
      title: "Finance & Payroll",
      content: "Log your sales to see live margin updates, manage your monthly cashflow, and keep track of employee salaries.",
      icon: Landmark,
      color: "bg-rust text-white"
    },
    {
      title: "You're All Set!",
      content: "Your data is automatically synced to the cloud whenever you're online. Click 'Finish' to start managing your farm profit.",
      icon: ShieldCheck, // Note: I should use a valid import, I'll use Info if not present
      color: "bg-earth text-white"
    }
  ];

  // Replacing ShieldCheck with Info if I missed it in imports
  const currentStep = tutorialSteps[step];
  const StepIcon = currentStep.icon || Info;

  const nextStep = () => {
    if (step < tutorialSteps.length - 1) {
      setStep(step + 1);
    } else {
      completeTutorial();
    }
  };

  const prevStep = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-earth/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-white/20">
        <div className="relative p-8 text-center space-y-6">
          <button 
            onClick={completeTutorial}
            className="absolute top-4 right-4 p-2 text-app-text-3 hover:bg-sand/20 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className={`w-20 h-20 ${currentStep.color} rounded-3xl mx-auto flex items-center justify-center shadow-lg transition-all duration-500`}>
            <StepIcon className="w-10 h-10" />
          </div>

          <div className="space-y-3">
            <h2 className="font-playfair text-2xl font-black text-earth tracking-tight">
              {currentStep.title}
            </h2>
            <p className="text-app-text-2 leading-relaxed">
              {currentStep.content}
            </p>
          </div>

          <div className="flex items-center justify-between pt-6 border-t border-sand/50">
            <div className="flex gap-1.5">
              {tutorialSteps.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-earth' : 'w-2 bg-sand'}`}
                />
              ))}
            </div>

            <div className="flex gap-3">
              {step > 0 && (
                <button 
                  onClick={prevStep}
                  className="px-4 py-2 text-sm font-bold text-earth hover:bg-sand/20 rounded-lg transition-all"
                >
                  Back
                </button>
              )}
              <button 
                onClick={nextStep}
                className="px-6 py-2 bg-earth text-white rounded-lg font-bold shadow-md hover:bg-earth-mid transition-all flex items-center gap-2"
              >
                {step === tutorialSteps.length - 1 ? 'Finish' : 'Next'} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        
        <div className="bg-sand/10 px-8 py-3 flex justify-center">
          <button 
            onClick={completeTutorial}
            className="text-[10px] font-bold text-app-text-3 uppercase tracking-widest hover:text-rust transition-colors"
          >
            Skip Tutorial Completely
          </button>
        </div>
      </div>
    </div>
  );
}
