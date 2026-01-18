import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Plus, X, PieChart, Wallet } from 'lucide-react';
import { ensureHousehold } from '../lib/household';

export const Budgets: React.FC = () => {
    const { user } = useAuthStore();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [category, setCategory] = useState('General');
    const [amount, setAmount] = useState('');

    const { data: budgets, isLoading } = useQuery({
        queryKey: ['budgets', user?.id],
        queryFn: async () => {
            const { data, error } = await supabase.from('budgets').select('*');
            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    const { data: transactions } = useQuery({
        queryKey: ['transactions', user?.id],
        queryFn: async () => {
            const { data, error } = await supabase.from('transactions').select('*');
            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    const createBudget = useMutation({
        mutationFn: async () => {
            if (!user) return;
            const householdId = await ensureHousehold(user.id);
            console.log('Household ID resolved:', householdId);

            if (!householdId) {
                throw new Error('No se pudo obtener el ID del hogar.');
            }

            const { error } = await supabase.from('budgets').upsert({
                household_id: householdId,
                category,
                amount: parseFloat(amount)
            }, { onConflict: 'household_id, category' });

            if (error) {
                console.error('Supabase error:', error);
                throw error;
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['budgets'] });
            setAmount('');
            setIsOpen(false);
        },
        onError: (error: any) => {
            console.error(error);
            alert('Error al guardar: ' + (error.message || 'Verifica los permisos o conexión'));
        }
    });

    const getSpent = (cat: string) => {
        return transactions
            ?.filter(t => t.type === 'expense' && t.category === cat)
            .reduce((acc, t) => acc + Number(t.amount), 0) || 0;
    };

    if (isLoading) return <div className="text-nature-400 text-center py-12 italic font-serif">Equilibrando tus energías financieras...</div>;

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-10 rounded-[3rem] transition-all duration-500 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-center mb-8 relative z-10">
                <h3 className="text-2xl font-serif font-bold flex items-center gap-3 text-nature-700 dark:text-nature-200">
                    <div className="w-10 h-10 bg-nature-100 rounded-2xl flex items-center justify-center">
                        <Wallet size={20} className="text-nature-600" />
                    </div>
                    Presupuestos
                </h3>
                <button
                    onClick={() => setIsOpen(true)}
                    aria-label="Crear presupuesto"
                    className="w-10 h-10 flex items-center justify-center bg-nature-50 hover:bg-nature-100 rounded-xl text-nature-600 transition-colors"
                >
                    <Plus size={20} />
                </button>
            </div>

            <div className="space-y-8 relative z-10">
                {budgets?.map((budget) => {
                    const spent = getSpent(budget.category);
                    const progress = (spent / budget.amount) * 100;
                    const isOver = spent > budget.amount;

                    return (
                        <div key={budget.id} className="space-y-3">
                            <div className="flex justify-between items-end">
                                <div>
                                    <h4 className="font-serif font-bold text-lg text-nature-800 dark:text-nature-200">{budget.category}</h4>
                                    <p className="text-[10px] text-nature-400 uppercase tracking-widest font-bold">
                                        Faltan: ${(budget.amount - spent).toLocaleString()}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className={`text-sm font-serif font-bold ${isOver ? 'text-earth-red' : 'text-nature-600'}`}>
                                        ${spent.toLocaleString()} <span className="text-xs text-nature-300 font-normal">/ {budget.amount.toLocaleString()}</span>
                                    </p>
                                </div>
                            </div>
                            <div className="w-full h-3 bg-nature-50 dark:bg-nature-900/20 rounded-full overflow-hidden p-0.5 border border-nature-100 dark:border-nature-900/30">
                                <div
                                    className={`h-full rounded-full transition-all duration-1000 ${isOver ? 'bg-earth-red' : progress > 80 ? 'bg-earth-ocre' : 'bg-nature-400'}`}
                                    style={{ width: `${Math.min(progress, 100)}%` }}
                                />
                            </div>
                        </div>
                    );
                })}

                {!budgets?.length && (
                    <p className="text-center text-sm font-serif italic text-nature-400 py-6">Define tus límites para crecer con intención.</p>
                )}
            </div>

            {/* Backgound Watercolor Accent */}
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-nature-400/5 rounded-full blur-3xl pointer-events-none" />

            {isOpen && (
                <div className="fixed inset-0 bg-nature-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[80]">
                    <div className="w-full max-w-sm bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[2.5rem] p-10 shadow-2xl relative transition-all animate-in fade-in zoom-in duration-300">
                        <button
                            onClick={() => setIsOpen(false)}
                            aria-label="Cerrar"
                            className="absolute top-8 right-8 text-nature-300 hover:text-nature-600 transition-colors"
                        >
                            <X size={24} />
                        </button>

                        <h2 className="text-3xl font-serif font-bold mb-8 text-nature-800 dark:text-nature-200">Presupuesto</h2>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">Categoría</label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    aria-label="Seleccionar categoría"
                                    className="w-full bg-nature-50 dark:bg-nature-900/20 border-none rounded-[1.5rem] py-4 px-6 focus:ring-2 focus:ring-nature-400 transition-all font-medium appearance-none"
                                >
                                    <option value="General">General</option>
                                    <option value="Comida">Comida</option>
                                    <option value="Transporte">Transporte</option>
                                    <option value="Ocio">Ocio</option>
                                    <option value="Hogar">Hogar</option>
                                    <option value="Suscripción">Suscripción</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">Inversión Mensual</label>
                                <div className="relative">
                                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-nature-300 font-bold">$</span>
                                    <input
                                        type="number"
                                        placeholder="Monto"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="w-full bg-nature-50 dark:bg-nature-900/20 border-none rounded-[1.5rem] py-4 pl-12 pr-6 focus:ring-2 focus:ring-nature-400 transition-all font-bold text-lg"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={() => createBudget.mutate()}
                                disabled={createBudget.isPending || !amount}
                                className="w-full bg-nature-400 hover:bg-nature-500 disabled:opacity-50 text-white font-bold py-5 rounded-[1.5rem] flex items-center justify-center gap-3 mt-4 transition-all active:scale-95 shadow-lg shadow-nature-400/20"
                            >
                                {createBudget.isPending ? 'Guardando...' : 'Guardar Intención'}
                                <PieChart size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
