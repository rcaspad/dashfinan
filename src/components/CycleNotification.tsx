import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ensureHousehold } from '../lib/household';

export const CycleNotification: React.FC = () => {
    const { user } = useAuthStore();
    const [dismissed, setDismissed] = useState<Set<string>>(new Set());

    const { data: upcomingSubs } = useQuery({
        queryKey: ['upcoming-notifications', user?.id],
        queryFn: async () => {
            if (!user) return [];
            await ensureHousehold(user.id);

            const today = new Date();
            const inThreeDays = new Date();
            inThreeDays.setDate(today.getDate() + 3);

            const { data, error } = await supabase
                .from('subscriptions')
                .select('*')
                .lte('next_billing_date', inThreeDays.toISOString())
                .gte('next_billing_date', today.toISOString());

            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    const notifications = upcomingSubs
        ?.filter(sub => !dismissed.has(sub.id))
        .map(sub => ({
            id: sub.id,
            message: `Próximo ciclo: ${sub.title} por $${sub.amount} en camino.`,
            type: 'info' as const
        })) || [];

    const removeNotif = (id: string) => {
        setDismissed(prev => new Set(prev).add(id));
    };

    return (
        <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 w-80 pointer-events-none">
            <AnimatePresence>
                {notifications.map((n) => (
                    <motion.div
                        key={n.id}
                        initial={{ opacity: 0, x: 50, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                        className="pointer-events-auto bg-[#1a201a]/95 backdrop-blur-md border border-nature-600/30 p-4 rounded-2xl shadow-2xl flex items-start gap-4"
                    >
                        <div className="p-2 bg-nature-600/20 rounded-xl text-nature-400">
                            <Zap size={18} />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm text-nature-100 font-medium leading-tight">{n.message}</p>
                            <button
                                onClick={() => removeNotif(n.id)}
                                className="text-[10px] text-nature-500 hover:text-nature-300 font-bold uppercase tracking-widest mt-2 transition-colors"
                            >
                                Entendido
                            </button>
                        </div>
                        <button
                            onClick={() => removeNotif(n.id)}
                            aria-label="Cerrar notificación"
                            className="text-nature-700 hover:text-nature-500 transition-colors"
                        >
                            <X size={16} />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};
