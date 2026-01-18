import { supabase } from './supabase';

export const ensureHousehold = async (userId: string) => {
    // 1. Check if user already has a household
    const { data: membership } = await supabase
        .from('household_members')
        .select('household_id')
        .eq('profile_id', userId)
        .limit(1)
        .maybeSingle();

    if (membership?.household_id) {
        return membership.household_id;
    }

    // 2. If not, create a new household using the secure RPC function
    const { data: newHouseholdId, error: rpcError } = await supabase
        .rpc('create_new_household', { household_name: 'Mi Hogar' });

    if (rpcError) throw rpcError;

    return newHouseholdId;
};
