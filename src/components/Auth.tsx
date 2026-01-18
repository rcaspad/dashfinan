import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Leaf, Mail, Lock, User, ArrowRight, Sparkles } from 'lucide-react';

export const Auth: React.FC = () => {
    const [loading, setLoading] = useState(false);
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isRegister) {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { full_name: fullName }
                    }
                });
                if (error) throw error;
                alert('¡Bienvenido! Por favor, verifica tu correo electrónico.');
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });
                if (error) throw error;
            }
        } catch (error: any) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--app-bg)] flex items-center justify-center p-6 relative overflow-hidden">
            {/* watercolor blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-nature-400/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-earth-ocre/10 rounded-full blur-[100px]" />
            <div className="absolute top-[20%] right-[-5%] w-[30%] h-[30%] bg-earth-blue/5 rounded-full blur-[80px]" />

            <div className="w-full max-w-xl bg-white/40 dark:bg-nature-900/40 backdrop-blur-xl border border-white/20 dark:border-nature-800/20 rounded-[4rem] p-12 lg:p-20 shadow-2xl relative z-10 transition-all duration-700">
                <div className="flex flex-col items-center mb-16 text-center">
                    <div className="w-20 h-20 bg-nature-400 rounded-[2rem] flex items-center justify-center mb-8 transform rotate-6 shadow-xl shadow-nature-400/30">
                        <Leaf size={40} className="text-white" />
                    </div>
                    <h1 className="text-6xl font-serif font-bold tracking-tight text-nature-600 dark:text-nature-400 mb-4">dashfinan</h1>
                    <p className="text-nature-400 font-serif italic text-lg max-w-xs leading-relaxed">
                        Encuentra la armonía en tu flujo de abundancia.
                    </p>
                </div>

                <form onSubmit={handleAuth} className="space-y-8">
                    {isRegister && (
                        <div className="space-y-2">
                            <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-6">¿Cómo te llamas?</label>
                            <div className="relative">
                                <User className="absolute left-6 top-1/2 -translate-y-1/2 text-nature-300" size={20} />
                                <input
                                    type="text"
                                    placeholder="Tu nombre completo"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    className="w-full bg-white/60 dark:bg-nature-900/40 border border-white/40 dark:border-nature-800/40 rounded-[2rem] py-5 pl-16 pr-6 focus:ring-2 focus:ring-nature-400 transition-all font-medium placeholder:text-nature-300"
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-6">Correo Electrónico</label>
                        <div className="relative">
                            <Mail className="absolute left-6 top-1/2 -translate-y-1/2 text-nature-300" size={20} />
                            <input
                                type="email"
                                placeholder="tu@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-white/60 dark:bg-nature-900/40 border border-white/40 dark:border-nature-800/40 rounded-[2rem] py-5 pl-16 pr-6 focus:ring-2 focus:ring-nature-400 transition-all font-medium placeholder:text-nature-300"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-6">Contraseña</label>
                        <div className="relative">
                            <Lock className="absolute left-6 top-1/2 -translate-y-1/2 text-nature-300" size={20} />
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-white/60 dark:bg-nature-900/40 border border-white/40 dark:border-nature-800/40 rounded-[2rem] py-5 pl-16 pr-6 focus:ring-2 focus:ring-nature-400 transition-all font-medium placeholder:text-nature-300"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-nature-400 hover:bg-nature-500 disabled:opacity-50 text-white font-bold py-6 rounded-[2rem] flex items-center justify-center gap-3 transition-all active:scale-[0.98] shadow-2xl shadow-nature-400/20 text-xl"
                    >
                        {loading ? 'Sincronizando...' : isRegister ? 'Comenzar mi viaje' : 'Entrar en calma'}
                        {!loading && <ArrowRight size={24} />}
                    </button>
                </form>

                <div className="mt-12 text-center">
                    <button
                        onClick={() => setIsRegister(!isRegister)}
                        className="text-nature-400 hover:text-nature-600 transition-colors flex items-center gap-2 mx-auto font-serif italic text-lg"
                    >
                        <Sparkles size={18} />
                        {isRegister ? 'Ya tengo una cuenta' : 'Quiero crear mi jardín'}
                    </button>
                </div>
            </div>
        </div>
    );
};
