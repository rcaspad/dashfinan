import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Fingerprint, Info } from 'lucide-react';

const MOOD_COLORS: Record<string, string> = {
    happy: '#8ba888',     // nature-400 (Sage)
    neutral: '#778da9',   // earth-blue
    impulsive: '#d4a373', // earth-ocre
    regret: '#c06c5d',    // earth-red
};

const MOOD_LABELS: Record<string, string> = {
    happy: 'Bienestar',
    neutral: 'Calma',
    impulsive: 'Impulso',
    regret: 'Lección',
};

export const Footprint: React.FC = () => {
    const { user } = useAuthStore();

    const { data: moodData, isLoading } = useQuery({
        queryKey: ['mood-analysis', user?.id],
        queryFn: async () => {
            const { data, error } = await supabase
                .from('transactions')
                .select('mood, amount')
                .eq('type', 'expense');

            if (error) throw error;

            const analysis = data.reduce((acc: any, t) => {
                acc[t.mood] = (acc[t.mood] || 0) + 1;
                return acc;
            }, {});

            return Object.entries(analysis).map(([mood, value]) => ({
                name: MOOD_LABELS[mood] || mood,
                mood,
                value
            }));
        },
        enabled: !!user,
    });

    if (isLoading) return <div className="text-nature-400 text-center py-12 italic font-serif">Analizando tu huella emocional...</div>;

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-10 rounded-[3rem] h-full flex flex-col transition-all duration-500 shadow-sm overflow-hidden relative">
            <div className="flex justify-between items-start mb-8 relative z-10">
                <div>
                    <h3 className="text-2xl font-serif font-bold flex items-center gap-3 text-nature-700 dark:text-nature-200">
                        <div className="w-10 h-10 bg-nature-100 rounded-2xl flex items-center justify-center">
                            <Fingerprint size={20} className="text-nature-600" />
                        </div>
                        Huella Emocional
                    </h3>
                    <p className="text-nature-400 text-[10px] uppercase font-bold tracking-widest mt-2">Tu relación con la abundancia</p>
                </div>
                <button className="text-nature-300 hover:text-nature-500 transition-colors" aria-label="Más información sobre tu huella emocional">
                    <Info size={20} />
                </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center min-h-[200px] relative z-10">
                {moodData && moodData.length > 0 ? (
                    <>
                        <div className="w-full h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={moodData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={70}
                                        outerRadius={95}
                                        paddingAngle={10}
                                        dataKey="value"
                                        stroke="none"
                                        cornerRadius={40}
                                    >
                                        {moodData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={MOOD_COLORS[entry.mood]} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                                            backdropFilter: 'blur(8px)',
                                            border: 'none',
                                            borderRadius: '20px',
                                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                            padding: '12px 16px'
                                        }}
                                        itemStyle={{ color: '#2c422c', fontWeight: 'bold', fontFamily: 'Lora' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="grid grid-cols-2 gap-x-12 gap-y-4 mt-8">
                            {moodData.map((entry) => (
                                <div key={entry.mood} className="flex items-center gap-3">
                                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: MOOD_COLORS[entry.mood] }} />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] text-nature-400 font-bold uppercase tracking-wider">{entry.name}</span>
                                        <span className="text-lg font-serif font-bold text-nature-700 dark:text-nature-200">{entry.value} registros</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="text-center py-12">
                        <p className="text-nature-300 italic font-serif text-lg">Aún no hay flores en tu huella emocional.</p>
                    </div>
                )}
            </div>

            {/* Watercolor Background */}
            <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-nature-400/5 rounded-full blur-3xl pointer-events-none" />
        </div>
    );
};
