'use server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {getPublisherSession} from '../../../../../src/publisher/supabase/server';
import {parseAccessFields,validUuid} from '../../../../../src/partnership/elite-access/model';
import {accessListFilters,accessListHref} from '../../../../../src/partnership/elite-access/list';
const route='/admin/partnership/elite-access';

export async function saveEliteAccess(form:FormData){
 const returnFilters=accessListFilters({locale:form.get('return_locale'),provider:form.get('return_provider'),bucket:form.get('return_bucket'),page:form.get('return_page')});
 const finish=(status:string):never=>redirect(accessListHref(returnFilters,status));
 const {supabase,user,profile}=await getPublisherSession();
 if(!supabase||!user||profile?.role!=='admin')redirect('/admin');
 const fields=parseAccessFields({phone_last4:form.get('phone_last4'),locale:form.get('locale'),provider:form.get('provider'),expires_on:form.get('expires_on'),review_state:form.get('review_state')});
 if(!fields||form.get('source_verified')!=='on')return finish('invalid');
 if(fields.review_state==='retirada_confirmada'&&form.get('removal_verified')!=='on')return finish('confirm_removal');
 const id=form.get('id'),previous=form.get('updated_at');
 const now=new Date().toISOString();
 const data={...fields,checked_at:now,updated_at:now};
 if(id){
  if(!validUuid(id)||typeof previous!=='string'||!Number.isFinite(Date.parse(previous)))return finish('invalid');
  const {data:updated,error}=await supabase.from('elite_access_registry').update(data).eq('id',id).eq('updated_at',previous).select('id').maybeSingle();
  if(error)return finish('unavailable');if(!updated)return finish('changed');
 }else{
  // Last four digits are not unique. Warn about exact collisions without merging people or inventing a match.
  const query=supabase.from('elite_access_registry').select('id',{count:'exact',head:true}).eq('phone_last4',fields.phone_last4).eq('locale',fields.locale).eq('provider',fields.provider);
  const {count,error}=await (fields.expires_on?query.eq('expires_on',fields.expires_on):query.is('expires_on',null));
  if(error||count==null)return finish('unavailable');
  if(count>0&&form.get('separate_subscription')!=='on')return finish('duplicate');
  const {error:insertError}=await supabase.from('elite_access_registry').insert(data);
  if(insertError)return finish('unavailable');
 }
 revalidatePath(route);return finish('saved');
}
