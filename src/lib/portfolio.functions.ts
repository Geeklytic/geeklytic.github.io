import { createServerFn } from '@tanstack/react-start';

export const getPortfolio = createServerFn({ method: 'GET' }).handler(async () => {
  const { createClient } = await import('@supabase/supabase-js');
  type Database = import('@/integrations/supabase/types').Database;
  const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
  const client = createClient<Database>(process.env['SUPABASE_URL']!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
      headers.set('apikey', key);
      return fetch(input, { ...init, headers });
    } },
  });
  const [projects, reviews] = await Promise.all([
    client.from('projects').select('id,title,category,description,image_url,tags').eq('published', true).order('created_at', { ascending: false }).limit(30),
    client.from('reviews').select('id,client_name,company,quote,rating').eq('published', true).order('created_at', { ascending: false }).limit(30),
  ]);
  if (projects.error || reviews.error) throw new Error('Portfolio content could not load.');
  return { projects: projects.data ?? [], reviews: reviews.data ?? [] };
});
export const recordView = createServerFn({ method: 'POST' }).handler(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { error } = await supabaseAdmin.rpc('record_portfolio_view');
  return { ok: !error };
});
