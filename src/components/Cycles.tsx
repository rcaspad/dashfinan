import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { RefreshCw, Plus, X, Calendar, Bell } from 'lucide-react';
import { ensureHousehold } from '../lib/household';

export const Cycles: React.FC = () => {
    const { user } = useAuthStore();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [name, setName] = useState('');
    const [amount, setAmount] = useState('');
    const [nextDate, setNextDate] = useState('');

    const { data: cycles, isLoading } = useQuery({
        queryKey: ['subscriptions', user?.id],
        queryFn: async () => {
            const { data, error } = await supabase.from('subscriptions').select('*');
            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    const createCycle = useMutation({
        mutationFn: async () => {
            if (!user) return;
            const householdId = await ensureHousehold(user.id);

            const { error } = await supabase.from('subscriptions').insert({
                household_id: householdId,
                title: name,
                amount: parseFloat(amount),
                next_billing_date: nextDate,
                frequency: 'monthly'
            });

            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
            setIsOpen(false);
            setName('');
            setAmount('');
            setNextDate('');
        },
        onError: (error: any) => {
            alert('Error al crear el ciclo: ' + (error.message || 'Verifica los datos'));
        }
    });

    if (isLoading) return <div className="text-nature-400 text-center py-12 italic font-serif">Sincronizando tus ciclos recurrentes...</div>;

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-10 rounded-[3rem] transition-all duration-500 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-center mb-8 relative z-10">
                <h3 className="text-2xl font-serif font-bold flex items-center gap-3 text-nature-700 dark:text-nature-200">
                    <div className="w-10 h-10 bg-nature-100 rounded-2xl flex items-center justify-center">
                        <RefreshCw size={20} className="text-nature-600" />
                    </div>
                    Ciclos
                </h3>
                <button
                    onClick={() => setIsOpen(true)}
                    aria-label="Agregar ciclo"
                    className="w-10 h-10 flex items-center justify-center bg-nature-50 hover:bg-nature-100 rounded-xl text-nature-600 transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>

            <div className="space-y-4 relative z-10">
                {cycles?.map((cycle) => (
                    <div key={cycle.id} className="bg-nature-50/50 dark:bg-nature-900/10 border border-nature-100 dark:border-nature-900/20 p-5 rounded-3xl flex items-center justify-between group hover:border-nature-400 transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-2xl bg-white dark:bg-nature-800 flex items-center justify-center text-nature-400 group-hover:text-nature-600 transition-colors shadow-sm">
                                <Bell size={18} />
                            </div>
                            <div>
                                <h4 className="font-bold text-nature-800 dark:text-nature-200">{cycle.title}</h4>
                                <p className="text-[10px] text-nature-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                                    <Calendar size={10} />
                                    {new Date(cycle.next_billing_date).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                        <span className="text-xl font-serif font-bold text-nature-600 dark:text-nature-300">
                            ${cycle.amount.toLocaleString()}
                        </span>
                    </div>
                ))}

                {!cycles?.length && (
                    <p className="text-center text-sm font-serif italic text-nature-300 py-6">Organiza tus compromisos recurrentes con serenidad.</p>
                )}
            </div>

            {/* Watercolor Background */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-nature-400/5 rounded-full blur-3xl pointer-events-none" />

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

                        <h2 className="text-3xl font-serif font-bold mb-8 text-nature-800 dark:text-nature-200">Nuevo Ciclo</h2>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">Servicio / Suscripción</label>
                                <input
                                    type="text"
                                    placeholder="Nombre"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full bg-nature-50 dark:bg-nature-900/20 border-none rounded-[1.5rem] py-4 px-6 focus:ring-2 focus:ring-nature-400 transition-all font-medium placeholder:text-nature-300"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">Monto</label>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="w-full bg-nature-50 dark:bg-nature-900/20 border-none rounded-[1.5rem] py-4 px-6 focus:ring-2 focus:ring-nature-400 transition-all font-bold text-lg"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">Próximo Pago</label>
                                    <input
                                        type="date"
                                        aria-label="Seleccionar fecha"
                                        placeholder="dd/mm/aaaa"
                                        value={nextDate}
                                        onChange={(e) => setNextDate(e.target.value)}
                                        className="w-full bg-nature-50 dark:bg-nature-900/20 border-none rounded-[1.5rem] py-4 px-6 focus:ring-2 focus:ring-nature-400 transition-all font-medium text-xs text-nature-600"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => createCycle.mutate()}
                                disabled={createCycle.isPending || !name || !amount}
                                className="w-full bg-nature-400 hover:bg-nature-500 disabled:opacity-50 text-white font-bold py-5 rounded-[1.5rem] flex items-center justify-center gap-3 mt-4 transition-all active:scale-95 shadow-lg shadow-nature-400/20"
                            >
                                {createCycle.isPending ? 'Sincronizando...' : 'Establecer Ciclo'}
                                <RefreshCw size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
