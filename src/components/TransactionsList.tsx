import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Smile, Meh, Zap, Frown, TrendingDown, TrendingUp } from 'lucide-react';

const MOOD_ICONS: Record<string, any> = {
    happy: { icon: Smile, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
    neutral: { icon: Meh, color: 'text-earth-blue', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    impulsive: { icon: Zap, color: 'text-earth-ocre', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    regret: { icon: Frown, color: 'text-earth-red', bg: 'bg-red-50 dark:bg-red-900/20' },
};

export const TransactionsList: React.FC = () => {
    const { user } = useAuthStore();

    const { data: transactions, isLoading } = useQuery({
        queryKey: ['transactions', user?.id],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('transactions')
                .select('*')
                .order('date', { ascending: false });

            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    if (isLoading) return <div className="text-nature-400 text-center py-12 italic font-serif">Escuchando el ritmo de tus finanzas...</div>;

    if (!transactions?.length) {
        return (
            <div className="text-center py-16 bg-nature-50/50 dark:bg-nature-900/10 rounded-[2.5rem] border-2 border-dashed border-nature-100 dark:border-nature-900/20">
                <p className="text-nature-400 font-serif italic">Tu historia financiera comienza aquí.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {transactions.map((t) => {
                const moodInfo = MOOD_ICONS[t.mood] || MOOD_ICONS.neutral;
                const MoodIcon = moodInfo.icon;

                return (
                    <div key={t.id} className="bg-[var(--card-bg)] border border-[var(--card-border)] p-5 rounded-[2rem] flex items-center justify-between hover:shadow-xl hover:shadow-nature-900/5 transition-all group duration-500">
                        <div className="flex items-center gap-5">
                            <div className={`p-3 rounded-2xl ${moodInfo.bg} ${moodInfo.color} transition-transform group-hover:scale-110 duration-500`}>
                                <MoodIcon size={24} />
                            </div>
                            <div>
                                <h4 className="font-bold text-nature-800 dark:text-nature-200">{t.title}</h4>
                                <p className="text-[10px] text-nature-400 uppercase tracking-widest font-bold">
                                    {new Date(t.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} • {t.category}
                                </p>
                            </div>
                        </div>
                        <div className="text-right flex items-center gap-4">
                            <div>
                                <span className={`text-xl font-serif font-bold ${t.type === 'expense' ? 'text-nature-700 dark:text-nature-200' : 'text-nature-400 font-italic'}`}>
                                    {t.type === 'expense' ? '-' : '+'}${t.amount.toLocaleString()}
                                </span>
                            </div>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${t.type === 'expense' ? 'bg-earth-red/10 text-earth-red' : 'bg-nature-400/10 text-nature-400'}`}>
                                {t.type === 'expense' ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
