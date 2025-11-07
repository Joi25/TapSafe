import { supabase } from './supabase';

export async function sendSms(phone: string, message: string): Promise<boolean> {
  try {
    console.log('📤 Sending SMS to:', phone);

    const { data, error } = await supabase.functions.invoke('send-sms', {
      method: 'POST',
      body: { phone, message },
    });

    // Handle Supabase-level error
    if (error) {
      console.error('❌ Supabase Function Error:', error.message);
      if ((error as any).details) console.error('Details:', (error as any).details);
      return false;
    }

    // Handle function returning a failure
    if (!data || (data as any).success === false) {
      console.error('⚠️ Edge Function returned an error:', (data as any)?.error || 'Unknown error');
      return false;
    }

    console.log('✅ SMS sent successfully:', data);
    return true;
  } catch (err: any) {
    console.error('🚨 Error calling Edge Function:', err.message || err);
    return false;
  }
}
