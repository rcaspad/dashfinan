import React, { useState } from 'react';
import { z } from 'zod';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Plus, Smile, Meh, Zap, Frown, X, Leaf } from 'lucide-react';
import { ensureHousehold } from '../lib/household';

const MOODS = [
    { id: 'happy', icon: Smile, label: 'Feliz', color: 'text-green-500' },
    { id: 'neutral', icon: Meh, label: 'Neutral', color: 'text-earth-blue' },
    { id: 'impulsive', icon: Zap, label: 'Impulsivo', color: 'text-earth-ocre' },
    { id: 'regret', icon: Frown, label: 'Arrepentido', color: 'text-earth-red' },
];

const transactionSchema = z.object({
    title: z.string().min(1, 'El título es obligatorio').max(100),
    amount: z.number().positive('El monto debe ser mayor a cero'),
    type: z.enum(['income', 'expense']),
    mood: z.string().min(1),
    category: z.string().default('General'),
});

export const TransactionForm: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [mood, setMood] = useState<string>('neutral');
    const [isOpen, setIsOpen] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        const validation = transactionSchema.safeParse({
            title,
            amount: parseFloat(amount),
            type,
            mood,
        });

        if (!validation.success) {
            alert(validation.error.errors[0].message);
            return;
        }

        setLoading(true);
        try {
            const hId = await ensureHousehold(user.id);

            const { error } = await supabase.from('transactions').insert({
                household_id: hId,
                profile_id: user.id,
                ...validation.data
            });

            if (error) throw error;

            setTitle('');
            setAmount('');
            setIsOpen(false);
            onSuccess();
        } catch (error) {
            alert('Error al guardar el registro. Por favor, verifica los datos.');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                aria-label="Agregar nueva transacción"
                className="fixed bottom-8 right-8 w-16 h-16 bg-nature-400 hover:bg-nature-500 rounded-full flex items-center justify-center shadow-xl shadow-nature-400/30 transition-all hover:scale-110 active:scale-95 z-50 text-white"
            >
                <Plus size={32} />
            </button>
        );
    }

    return (
        <div className="fixed inset-0 bg-nature-900/40 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <div className="w-full max-w-md bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[2.5rem] p-10 shadow-2xl relative transition-all animate-in fade-in zoom-in duration-300">
                <button
                    onClick={() => setIsOpen(false)}
                    aria-label="Cerrar formulario"
                    className="absolute top-8 right-8 text-nature-300 hover:text-nature-600 transition-colors"
                >
                    <X size={24} />
                </button>

                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-nature-100 rounded-2xl flex items-center justify-center">
                        <Leaf size={20} className="text-nature-600" />
                    </div>
                    <h2 className="text-3xl font-serif font-bold text-nature-800 dark:text-nature-200">Nuevo Registro</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="flex bg-nature-50 dark:bg-nature-900/30 rounded-2xl p-1.5">
                        <button
                            type="button"
                            onClick={() => setType('expense')}
                            className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${type === 'expense' ? 'bg-white dark:bg-nature-800 shadow-sm text-earth-red' : 'text-nature-400 hover:text-nature-600'}`}
                        >
                            Gasto
                        </button>
                        <button
                            type="button"
                            onClick={() => setType('income')}
                            className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${type === 'income' ? 'bg-white dark:bg-nature-800 shadow-sm text-nature-600' : 'text-nature-400 hover:text-nature-600'}`}
                        >
                            Ingreso
                        </button>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">¿En qué has invertido?</label>
                            <input
                                type="text"
                                placeholder="Nombre de la transacción"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full bg-nature-50 dark:bg-nature-900/20 border-none rounded-[1.5rem] py-4 px-6 focus:ring-2 focus:ring-nature-400 transition-all placeholder:text-nature-300 font-medium"
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">Monto</label>
                            <div className="relative">
                                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-nature-300 font-bold">$</span>
                                <input
                                    type="number"
                                    step="0.01"
                                    placeholder="0.00"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full bg-nature-50 dark:bg-nature-900/20 border-none rounded-[1.5rem] py-4 pl-12 pr-6 focus:ring-2 focus:ring-nature-400 transition-all placeholder:text-nature-300 font-bold text-lg"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">¿Cuál es tu vibra hoy?</label>
                        <div className="grid grid-cols-4 gap-3">
                            {MOODS.map(({ id, icon: Icon, color, label }) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setMood(id)}
                                    title={label}
                                    className={`flex flex-col items-center justify-center p-4 rounded-[1.5rem] border-2 transition-all ${mood === id ? `bg-nature-50 dark:bg-nature-900/40 border-nature-400 ${color} scale-105 shadow-md` : 'bg-transparent border-nature-100 dark:border-nature-900/20 text-nature-200 hover:border-nature-200'}`}
                                >
                                    <Icon size={28} />
                                </button>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-nature-400 hover:bg-nature-500 disabled:opacity-50 text-white font-bold py-5 rounded-[1.5rem] transition-all active:scale-[0.98] shadow-lg shadow-nature-400/20 text-lg flex items-center justify-center gap-2"
                    >
                        {loading ? 'Cultivando...' : 'Guardar Registro'}
                        {!loading && <Leaf size={20} />}
                    </button>
                </form>
            </div>
        </div>
    );
};
