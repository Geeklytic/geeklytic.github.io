import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { projectSchema, reviewSchema, deleteContentSchema } from './admin-schema';

export const getAdminData = createServerFn({ method:'GET' }).middleware([requireSupabaseAuth]).handler(async ({context})=>{
 const {data:admin,error:roleError}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
 if(roleError||!admin)return {allowed:false as const};
 const [projects,reviews,contacts,stats,enquiries]=await Promise.all([
 context.supabase.from('projects').select('*').order('created_at',{ascending:false}).limit(100),
 context.supabase.from('reviews').select('*').order('created_at',{ascending:false}).limit(100),
 context.supabase.from('contact_submissions').select('*').order('created_at',{ascending:false}).limit(100),
 context.supabase.from('page_stats').select('*').order('day',{ascending:false}).limit(366),
 context.supabase.from('contact_submissions').select('id',{count:'exact',head:true}),
 ]);
 if(projects.error||reviews.error||contacts.error||stats.error||enquiries.error)throw new Error('Could not load admin data.');
 const today=new Date().toISOString().slice(0,10);const week=new Date(Date.now()-6*86400000).toISOString().slice(0,10);
 return {allowed:true as const,data:{projects:projects.data??[],reviews:reviews.data??[],contacts:contacts.data??[],stats:{views:(stats.data??[]).reduce((n,s)=>n+s.views,0),today:stats.data?.find(s=>s.day===today)?.views??0,week:(stats.data??[]).filter(s=>s.day>=week).reduce((n,s)=>n+s.views,0),enquiries:enquiries.count??0}}};
});
export const saveProject=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(projectSchema).handler(async({context,data})=>{
 const {data:admin}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!admin)throw new Error('Admin access required.');
 const {id,...values}=data;const result=id?await context.supabase.from('projects').update(values).eq('id',id):await context.supabase.from('projects').insert(values);if(result.error)throw new Error('Project could not be saved.');return {ok:true};
});
export const saveReview=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(reviewSchema).handler(async({context,data})=>{
 const {data:admin}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!admin)throw new Error('Admin access required.');
 const {id,...values}=data;const result=id?await context.supabase.from('reviews').update(values).eq('id',id):await context.supabase.from('reviews').insert(values);if(result.error)throw new Error('Review could not be saved.');return {ok:true};
});
export const deleteContent=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(deleteContentSchema).handler(async({context,data})=>{
 const {data:admin}=await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});if(!admin)throw new Error('Admin access required.');
 const {error}=await context.supabase.from(data.table).delete().eq('id',data.id);if(error)throw new Error('Content could not be deleted.');return {ok:true};
});
