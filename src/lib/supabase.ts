import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Missing Supabase credentials. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.');
}

export const supabase = createClient(supabaseUrl || 'https://ykxwdjhyyvyyjvtlgdpt.supabase.co', supabaseAnonKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreHdkamh5eXZ5eWp2dGxnZHB0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzOTQxMjcsImV4cCI6MjA5NTk3MDEyN30.CTwb0OuP_E0vVIOVUmy75Xq2_mX6_KnTFEPDc8FxlSo');

