import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
const router=Router();
router.get('/dashboard',async(req,res,next)=>{
 try{
  const [jobs,apps,candidates,interviews,offers,stages]=await Promise.all([
   query("SELECT count(*)::int AS count FROM jobs WHERE status='Open'"),
   query('SELECT count(*)::int AS count FROM applications'),
   query('SELECT count(*)::int AS count FROM candidate_profiles'),
   query("SELECT count(*)::int AS count FROM interviews WHERE status='Scheduled'"),
   query("SELECT count(*)::int AS count FROM offers WHERE offer_status='Pending'"),
   query('SELECT status,count(*)::int AS count FROM applications GROUP BY status')
  ]);
  res.json({metrics:{openJobs:jobs.rows[0].count,applications:apps.rows[0].count,candidates:candidates.rows[0].count,scheduledInterviews:interviews.rows[0].count,pendingOffers:offers.rows[0].count},pipeline:stages.rows});
 }catch(e){next(e);}
});
router.get('/candidates',async(req,res,next)=>{
 try{
  const r=await query(`SELECT u.user_id AS id,u.full_name AS name,u.email,p.phone,p.location,
   count(a.application_id)::int AS applications
   FROM users u JOIN candidate_profiles p USING(user_id)
   LEFT JOIN applications a USING(profile_id)
   GROUP BY u.user_id,p.profile_id ORDER BY u.full_name`);
  res.json({candidates:r.rows});
 }catch(e){next(e);}
});
router.get('/interviews',async(req,res,next)=>{
 try{
  const r=await query(`SELECT i.*,a.application_id,u.full_name AS candidate,j.job_title AS job
   FROM interviews i JOIN applications a USING(application_id)
   JOIN candidate_profiles p USING(profile_id) JOIN users u USING(user_id)
   JOIN jobs j USING(job_id) ORDER BY i.scheduled_at`);
  res.json({interviews:r.rows});
 }catch(e){next(e);}
});
router.post('/interviews',async(req,res,next)=>{
 try{
  const d=z.object({applicationId:z.coerce.number().int().positive(),round:z.string().max(50),type:z.enum(['Online','In-person']),scheduledAt:z.string().datetime({offset:true}),durationMinutes:z.coerce.number().int().min(15).max(480).default(60),meetingLink:z.string().url().optional(),location:z.string().max(150).optional()}).parse(req.body);
  const r=await query(`INSERT INTO interviews(application_id,interview_round,interview_type,scheduled_at,duration_minutes,interviewer_user_id,meeting_link,location)
   VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
   [d.applicationId,d.round,d.type,d.scheduledAt,d.durationMinutes,req.user.user_id,d.meetingLink||null,d.location||null]);
  const c=await query(`SELECT p.user_id FROM applications a JOIN candidate_profiles p USING(profile_id) WHERE a.application_id=$1`,[d.applicationId]);
  if(c.rowCount)await query(`INSERT INTO notifications(user_id,title,message,notification_type) VALUES($1,'Interview scheduled',$2,'Interview')`,
   [c.rows[0].user_id,`Your ${d.round} interview has been scheduled.`]);
  res.status(201).json({interview:r.rows[0]});
 }catch(e){next(e);}
});
router.get('/offers',async(req,res,next)=>{
 try{
  const r=await query(`SELECT o.*,u.full_name AS candidate,j.job_title AS job FROM offers o
   JOIN applications a USING(application_id) JOIN candidate_profiles p USING(profile_id)
   JOIN users u USING(user_id) JOIN jobs j USING(job_id) ORDER BY o.created_at DESC`);
  res.json({offers:r.rows});
 }catch(e){next(e);}
});
router.post('/offers',async(req,res,next)=>{
 try{
  const d=z.object({applicationId:z.coerce.number().int().positive(),salary:z.coerce.number().positive(),joiningDate:z.string().optional()}).parse(req.body);
  const r=await query(`INSERT INTO offers(application_id,offered_salary,offer_date,joining_date,offer_status)
   VALUES($1,$2,CURRENT_DATE,$3,'Pending') RETURNING *`,[d.applicationId,d.salary,d.joiningDate||null]);
  res.status(201).json({offer:r.rows[0]});
 }catch(e){next(e);}
});
router.patch('/offers/:id/status',async(req,res,next)=>{
 try{
  const status=z.enum(['Pending','Issued','Accepted','Declined']).parse(req.body.status);
  const r=await query('UPDATE offers SET offer_status=$1 WHERE offer_id=$2 RETURNING *',[status,req.params.id]);
  if(!r.rowCount)return res.status(404).json({message:'Offer not found.'});
  res.json({offer:r.rows[0]});
 }catch(e){next(e);}
});
router.get('/users',async(req,res,next)=>{
 try{
  const r=await query('SELECT u.user_id,u.full_name,u.email,u.is_active,r.role_name FROM users u JOIN roles r USING(role_id) ORDER BY u.user_id');
  res.json({users:r.rows});
 }catch(e){next(e);}
});
export default router;
