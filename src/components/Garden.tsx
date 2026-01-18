import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Sprout, Plus, X, Leaf, Target } from 'lucide-react';
import { ensureHousehold } from '../lib/household';

export const Garden: React.FC = () => {
    const { user } = useAuthStore();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState('');
    const [target, setTarget] = useState('');

    const { data: goals, isLoading } = useQuery({
        queryKey: ['goals', user?.id],
        queryFn: async () => {
            const { data, error } = await supabase.from('goals').select('*');
            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    const createGoal = useMutation({
        mutationFn: async () => {
            if (!user) return;
            const householdId = await ensureHousehold(user.id);

            const { error } = await supabase.from('goals').insert({
                household_id: householdId,
                title: name,
                target: parseFloat(target),
                current: 0
            });

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['goals'] });
            setIsOpen(false);
            setName('');
            setTarget('');
        },
        onError: (error: Error) => {
            alert('Error al crear la meta: ' + (error.message || 'Verifica los datos'));
        }
    });

    if (isLoading) return <div className="text-nature-400 text-center py-12 italic font-serif">Cultivando tu jardín de sueños...</div>;

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-10 rounded-[3rem] transition-all duration-500 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-center mb-8 relative z-10">
                <h3 className="text-2xl font-serif font-bold flex items-center gap-3 text-nature-700 dark:text-nature-200">
                    <div className="w-10 h-10 bg-nature-100 rounded-2xl flex items-center justify-center">
                        <Leaf size={20} className="text-nature-600" />
                    </div>
                    Mi Jardín
                </h3>
                <button
                    onClick={() => setIsOpen(true)}
                    aria-label="Agregar nueva meta"
                    className="w-10 h-10 flex items-center justify-center bg-nature-50 hover:bg-nature-100 rounded-xl text-nature-600 transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>

            <div className="grid grid-cols-1 gap-6 relative z-10">
                {goals?.map((goal) => {
                    const progress = ((goal.current || 0) / goal.target) * 100;
                    return (
                        <div key={goal.id} className="bg-nature-100/30 dark:bg-nature-900/10 p-6 rounded-[2rem] border border-nature-100 dark:border-nature-900/20 group hover:shadow-md transition-all">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h4 className="text-xl font-serif font-bold text-nature-800 dark:text-nature-200 mb-1">{goal.title}</h4>
                                    <p className="text-[10px] text-nature-400 font-bold uppercase tracking-widest flex items-center gap-2">
                                        <Target size={12} />
                                        Meta: ${goal.target.toLocaleString()}
                                    </p>
                                </div>
                                <div className={`p-2 rounded-xl bg-white dark:bg-nature-800 shadow-sm text-nature-400 group-hover:scale-110 transition-transform ${progress >= 100 ? 'text-nature-600' : ''}`}>
                                    <Sprout size={20} />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex justify-between text-xs font-serif font-bold italic">
                                    <span className="text-nature-600">${(goal.current || 0).toLocaleString()}</span>
                                    <span className="text-nature-400">{Math.round(progress)}%</span>
                                </div>
                                <div className="w-full h-2 bg-white dark:bg-nature-900/30 rounded-full overflow-hidden border border-nature-50 dark:border-nature-800">
                                    <div
                                        className="h-full bg-nature-400 rounded-full transition-all duration-1000"
                                        style={{ width: `${Math.min(progress, 100)}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    );
                })}

                {!goals?.length && (
                    <div className="text-center py-10">
                        <p className="text-nature-300 font-serif italic text-lg px-8">Siembra tus metas para verlas florecer en tu jardín financiero.</p>
                    </div>
                )}
            </div>

            {/* Watercolor Background */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-nature-200/5 rounded-full blur-3xl pointer-events-none" />

            {isOpen && (
                <div className="fixed inset-0 bg-nature-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[90]">
                    <div className="w-full max-w-sm bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[2.5rem] p-10 shadow-2xl relative transition-all animate-in fade-in zoom-in duration-300">
                        <button
                            onClick={() => setIsOpen(false)}
                            aria-label="Cerrar"
                            className="absolute top-8 right-8 text-nature-300 hover:text-nature-600 transition-colors"
                        >
                            <X size={24} />
                        </button>

                        <h2 className="text-3xl font-serif font-bold mb-8 text-nature-800 dark:text-nature-200">Nueva Meta</h2>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">Nombre del Sueño</label>
                                <input
                                    type="text"
                                    placeholder="Ej: Viaje a Japón"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-nature-50 dark:bg-nature-900/20 border-none rounded-[1.5rem] py-4 px-6 focus:ring-2 focus:ring-nature-400 transition-all font-medium placeholder:text-nature-300"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">Presupuesto Meta</label>
                                <div className="relative">
                                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-nature-300 font-bold">$</span>
                                    <input
                                        type="number"
                                        placeholder="0"
                                        value={target}
                                        onChange={(e) => setTarget(e.target.value)}
                                        className="w-full bg-nature-50 dark:bg-nature-900/20 border-none rounded-[1.5rem] py-4 pl-12 pr-6 focus:ring-2 focus:ring-nature-400 transition-all font-bold text-lg"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => createGoal.mutate()}
                                disabled={createGoal.isPending || !name || !target}
                                className="w-full bg-nature-400 hover:bg-nature-500 disabled:opacity-50 text-white font-bold py-5 rounded-[1.5rem] flex items-center justify-center gap-3 mt-4 transition-all active:scale-95 shadow-lg shadow-nature-400/20"
                            >
                                {createGoal.isPending ? 'Sembrando...' : 'Comenzar a Cultivar'}
                                <Sprout size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
