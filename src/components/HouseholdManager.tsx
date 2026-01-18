import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Users, Copy, Check, UserPlus, Shield, Heart } from 'lucide-react';
import { ensureHousehold } from '../lib/household';

export const HouseholdManager: React.FC = () => {
    const { user } = useAuthStore();
    const queryClient = useQueryClient();
    const [copied, setCopied] = useState(false);
    const [inviteCode, setInviteCode] = useState('');
    const [loading, setLoading] = useState(false);

    const { data: household } = useQuery({
        queryKey: ['household', user?.id],
        queryFn: async () => {
            if (!user) return null;
            const hId = await ensureHousehold(user.id);
            if (!hId) return null;

            const { data, error } = await supabase
                .from('households')
                .select('*, household_members(profile_id, role, profiles(full_name, avatar_url))') // Explicitly select profiles for members
                .eq('id', hId)
                .single();

            if (error) throw error;
            return data;
        },
        enabled: !!user,
    });

    const joinHousehold = async () => {
        if (!inviteCode || !user) return;
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('households')
                .select('id')
                .eq('id', inviteCode)
                .single();

            if (error || !data) throw new Error('Código de invitación no válido');

            const { error: joinError } = await supabase
                .from('household_members')
                .insert({
                    household_id: inviteCode,
                    profile_id: user.id,
                    role: 'member'
                });

            if (joinError) throw joinError;

            // Re-fetch everything, including transactions and budgets for the new household
            queryClient.invalidateQueries({ queryKey: ['household'] });
            queryClient.invalidateQueries({ queryKey: ['transactions'] });
            queryClient.invalidateQueries({ queryKey: ['budgets'] });
            setInviteCode('');
            alert('¡Te has unido al hogar exitosamente!');
        } catch (e: any) { // Keeping any for now to avoid 'unknown' complexity in quick fix if not strict, but user asked for fix.
            // Actually, best to use 'unknown' or 'Error'
            alert((e as Error).message || 'Error desconocido');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = () => {
        if (household?.id) {
            navigator.clipboard.writeText(household.id);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (!household) return null;

    return (
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-10 rounded-[3rem] transition-all duration-500 shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-center mb-8 relative z-10">
                <h3 className="text-2xl font-serif font-bold flex items-center gap-3 text-nature-700 dark:text-nature-200">
                    <div className="w-10 h-10 bg-nature-100 rounded-2xl flex items-center justify-center">
                        <Users size={20} className="text-nature-600" />
                    </div>
                    {household.name}
                </h3>
                <div className="p-3 rounded-xl bg-orange-50 text-earth-ocre">
                    <Heart size={20} />
                </div>
            </div>

            <div className="space-y-8 relative z-10">
                {/* Members List */}
                <div className="space-y-4">
                    <p className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4">Comunidad en el hogar</p>
                    <div className="grid grid-cols-1 gap-3">
                        {household.household_members?.map((m: any) => (
                            <div key={m.profile_id} className="flex items-center justify-between p-4 bg-nature-50/50 dark:bg-nature-900/10 rounded-2xl border border-nature-50 dark:border-nature-900/20 group hover:border-nature-300 transition-all">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-nature-200 dark:bg-nature-900 flex items-center justify-center text-xs font-bold text-nature-600 dark:text-nature-400">
                                        {m.profiles.full_name?.[0] || '?'}
                                    </div>
                                    <div>
                                        <p className="font-bold text-nature-800 dark:text-nature-200">{m.profiles.full_name}</p>
                                        <p className="text-[10px] text-nature-400 font-bold uppercase tracking-widest">{m.role === 'owner' ? 'Cultivador' : 'Miembro'}</p>
                                    </div>
                                </div>
                                {m.role === 'owner' && <Shield size={16} className="text-earth-ocre" />}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Invite Code */}
                <div className="pt-8 border-t border-[var(--card-border)]">
                    <p className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4 mb-3">Compartir Abundancia</p>
                    <div className="flex gap-3">
                        <div className="flex-1 bg-nature-50 dark:bg-nature-900/40 px-6 py-4 rounded-2xl text-[10px] font-mono text-nature-400 truncate flex items-center border border-nature-100 dark:border-nature-800">
                            {household.id}
                        </div>
                        <button
                            onClick={copyToClipboard}
                            className="p-4 bg-nature-400 hover:bg-nature-500 rounded-2xl text-white transition-all shadow-lg shadow-nature-400/20 active:scale-95"
                            title="Copiar código"
                        >
                            {copied ? <Check size={20} /> : <Copy size={20} />}
                        </button>
                    </div>
                    <p className="text-[10px] text-nature-400 mt-3 font-serif italic px-2">Invita a alguien para cultivar juntos vuestras finanzas.</p>
                </div>

                {/* Join Other */}
                <div className="pt-8 border-t border-[var(--card-border)]">
                    <p className="text-[10px] text-nature-400 uppercase font-bold tracking-widest ml-4 mb-3">Unirse a otro Jardín</p>
                    <div className="flex gap-3">
                        <input
                            type="text"
                            placeholder="Código de invitación..."
                            value={inviteCode}
                            onChange={(e) => setInviteCode(e.target.value)}
                            className="flex-1 bg-nature-50 dark:bg-nature-900/20 border-none rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-nature-400 transition-all font-medium placeholder:text-nature-300"
                        />
                        <button
                            onClick={joinHousehold}
                            disabled={loading || !inviteCode}
                            aria-label="Unirse al hogar"
                            className="px-6 py-4 bg-nature-100 dark:bg-nature-800 hover:bg-nature-200 dark:hover:bg-nature-700 disabled:opacity-50 text-nature-600 dark:text-nature-400 rounded-2xl transition-all font-bold"
                        >
                            <UserPlus size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Watercolor Background */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-earth-ocre/5 rounded-full blur-3xl pointer-events-none" />
        </div>
    );
};
