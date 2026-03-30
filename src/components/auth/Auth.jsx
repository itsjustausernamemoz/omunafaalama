import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import toast from 'react-hot-toast';
import { Mail, Lock, Loader2, UserPlus, LogIn } from 'lucide-react';

export default function Auth({ onAuthComplete }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            emailRedirectTo: window.location.origin
          }
        });
        if (error) throw error;
        toast.success('Sign up successful! Your account is now active.');
        setTimeout(() => { if (onAuthComplete) onAuthComplete(); }, 1500);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success('Signed in successfully!');
        if (onAuthComplete) onAuthComplete();
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl shadow-xl border border-app-border">
      <div className="text-center mb-8">
        <h2 className="font-playfair text-2xl font-bold text-earth">
          {isSignUp ? 'Create an Account' : 'Welcome Back'}
        </h2>
        <p className="text-sm text-app-text-3 mt-2">
          {isSignUp 
            ? 'Sign up to sync your farm data to the cloud' 
            : 'Sign in to access your synced farm records'}
        </p>
      </div>

      <form onSubmit={handleAuth} className="space-y-4">
        <div>
          <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider block">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-app-text-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-sand/30 border border-app-border rounded-lg text-sm text-app-text focus:ring-2 focus:ring-earth/20 focus:border-earth focus:outline-none"
              placeholder="farmer@example.com"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-app-text mb-1.5 uppercase tracking-wider block">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-app-text-3" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-sand/30 border border-app-border rounded-lg text-sm text-app-text focus:ring-2 focus:ring-earth/20 focus:border-earth focus:outline-none"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-earth text-white rounded-lg font-bold shadow-md hover:bg-earth-mid transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 animate-spin" />
          ) : isSignUp ? (
            <><UserPlus className="w-5 h-5" /> Create Account</>
          ) : (
            <><LogIn className="w-5 h-5" /> Sign In</>
          )}
        </button>
      </form>

      <div className="mt-6 text-center">
        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="text-sm font-medium text-earth hover:underline"
        >
          {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
        </button>
      </div>
    </div>
  );
}
