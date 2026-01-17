import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { User, Lock, ArrowRight, MapPin, CheckCircle2 } from 'lucide-react';
import authBg from '../assets/auth_bg.png';

const Auth = ({ setUser }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const url = isLogin ? '/api/auth/login' : '/api/auth/register';
            const response = await axios.post(`http://localhost:5001${url}`, { username, password });

            localStorage.setItem('token', response.data.token);
            setUser(response.data.user);
            navigate('/dashboard');
        } catch (err) {
            console.error('Auth error:', err);
            console.error('Error response:', err.response);
            const errorMessage = err.response?.data?.message || err.message || 'Something went wrong. Please try again.';
            setError(errorMessage);
        }
    };

    return (
        <div className="min-h-screen bg-modern-gradient flex items-center justify-center px-4 relative overflow-hidden font-inter">
            {/* Background Visual */}
            <div className="absolute inset-0 z-0 opacity-10">
                <img src={authBg} alt="" className="w-full h-full object-cover" />
            </div>

            <div className="max-w-md w-full relative z-10 animate-fade-up">
                {/* Brand Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-14 h-14 bg-white rounded-2xl shadow-soft mb-4">
                        <MapPin className="text-[#FF8200]" size={28} />
                    </div>
                    <h1 className="text-2xl font-bold text-[#0A2540] tracking-tight">
                        Swift<span className="text-[#FF8200]">Track</span>
                    </h1>
                    <p className="text-sm text-gray-500 mt-1 font-medium italic">Precision Tracking Simplified</p>
                </div>

                {/* Main Card */}
                <div className="clean-card p-8 md:p-10">
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-[#0A2540]">
                            {isLogin ? 'Welcome Back' : 'Create Account'}
                        </h2>
                        <p className="text-sm text-gray-500 mt-2">
                            {isLogin
                                ? 'Sign in to access your tracking dashboard'
                                : 'Start your journey with professional tracking'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#0A2540] uppercase tracking-wider ml-1">Username</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your username"
                                    className="input-modern pl-11"
                                    autoComplete="off"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-[#0A2540] uppercase tracking-wider ml-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="input-modern pl-11"
                                    autoComplete="new-password"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl">
                                <p className="text-sm font-bold text-red-600 text-center">{error}</p>
                            </div>
                        )}

                        <button type="submit" className="w-full btn-premium flex items-center justify-center gap-2 group">
                            {isLogin ? 'Sign In' : 'Sign Up Now'}
                            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100 text-center">
                        <p className="text-sm text-gray-500">
                            {isLogin ? "Don't have an account?" : "Already have an account?"}
                            <button
                                onClick={() => setIsLogin(!isLogin)}
                                className="ml-2 font-bold text-[#FF8200] hover:text-[#E67600] transition-colors"
                            >
                                {isLogin ? 'Create Account' : 'Sign In'}
                            </button>
                        </p>
                    </div>
                </div>

                {/* Trust Indicators */}
                <div className="mt-8 flex items-center justify-center gap-6 text-gray-400">
                    <div className="flex items-center gap-1.5 grayscale opacity-70">
                        <CheckCircle2 size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Enterprise Ready</span>
                    </div>
                    <div className="flex items-center gap-1.5 grayscale opacity-70">
                        <MapPin size={14} />
                        <span className="text-[10px] font-bold uppercase tracking-widest">Real-time Sync</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Auth;
