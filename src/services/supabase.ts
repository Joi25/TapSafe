import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ojuektwxoktqsrzoyjsr.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9qdWVrdHd4b2t0cXNyem95anNyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI0MzMzODYsImV4cCI6MjA3ODAwOTM4Nn0.XsA-J5u-mhGKiKFzPWdG1sHuVEMwHHnhUzfDWHfM2Oo';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
