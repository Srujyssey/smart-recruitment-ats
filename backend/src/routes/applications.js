import { Router } from 'express';
import { z } from 'zod';
import { query, pool } from '../db.js';
import { allowRoles } from '../middleware/auth.js';
const router = Router();
const stages = ['Applied','Screening','Interview','Selected','Offered','Rejected'];
router.get('/', async(req,res,next)=>{
  try {
    let sql=`SELECT a.application_id AS id,a.status AS stage,a.applied_at,
      j.job_title AS job,p.profile_id,u.full_name AS candidate,u.email
      FROM applications a JOIN candidate_profiles p ON p.profile_id=a.profile_id
      JOIN users u ON u.user_id=p.user_id JOIN jobs j ON j.job_id=a.job_id`;
    const params=[];
    if(req.user.role_name==='Candidate'){sql+=' WHERE p.user_id=$1';params.push(req.user.user_id);}
    const r=await query(sql+' ORDER BY a.applied_at DESC',params);
    res.json({applications:r.rows});
  }catch(e){next(e);}
});
router.post('/', allowRoles('Candidate'), async(req,res,next)=>{
  const data=z.object({jobId:z.coerce.number().int().positive(),resumeId:z.coerce.number().int().positive().optional()}).parse(req.body);
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const profile=await client.query('SELECT profile_id FROM candidate_profiles WHERE user_id=$1',[req.user.user_id]);
    if(!profile.rowCount){await client.query('ROLLBACK');return res.status(400).json({message:'Candidate profile not found.'});}
    const job=await client.query("SELECT job_id FROM jobs WHERE job_id=$1 AND status='Open'",[data.jobId]);
    if(!job.rowCount){await client.query('ROLLBACK');return res.status(404).json({message:'This job is not open.'});}
    if(data.resumeId){
      const resume=await client.query('SELECT resume_id FROM resumes WHERE resume_id=$1 AND profile_id=$2 AND is_active=true',[data.resumeId,profile.rows[0].profile_id]);
      if(!resume.rowCount){await client.query('ROLLBACK');return res.status(403).json({message:'Resume does not belong to this candidate.'});}
    }
    const a=await client.query(`INSERT INTO applications(profile_id,job_id,resume_id,status) VALUES($1,$2,$3,'Applied') RETURNING *`,
      [profile.rows[0].profile_id,data.jobId,data.resumeId||null]);
    await client.query(`INSERT INTO application_status_history(application_id,new_status,changed_by,remarks) VALUES($1,'Applied',$2,'Application submitted')`,[a.rows[0].application_id,req.user.user_id]);
    await client.query(`INSERT INTO activity_logs(user_id,application_id,action,details) VALUES($1,$2,'Application submitted','Candidate submitted an application')`,[req.user.user_id,a.rows[0].application_id]);
    await client.query('COMMIT');
    res.status(201).json({application:a.rows[0]});
  }catch(e){await client.query('ROLLBACK');next(e);}finally{client.release();}
});
router.patch('/:id/status', allowRoles('Admin','HR'), async(req,res,next)=>{
  const data=z.object({status:z.enum(stages),remarks:z.string().max(500).optional()}).parse(req.body);
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const current=await client.query('SELECT application_id,status FROM applications WHERE application_id=$1 FOR UPDATE',[req.params.id]);
    if(!current.rowCount){await client.query('ROLLBACK');return res.status(404).json({message:'Application not found.'});}
    const allowed={
      Applied:['Screening','Rejected'], Screening:['Interview','Rejected'],
      Interview:['Selected','Rejected'], Selected:['Offered','Rejected'],
      Offered:['Rejected']
    };
    const old=current.rows[0].status;
    if(old===data.status){await client.query('ROLLBACK');return res.status(400).json({message:'Application is already in this stage.'});}
    if(!allowed[old]?.includes(data.status)){await client.query('ROLLBACK');return res.status(400).json({message:`Transition from ${old} to ${data.status} is not allowed.`});}
    const updated=await client.query('UPDATE applications SET status=$1,updated_at=CURRENT_TIMESTAMP WHERE application_id=$2 RETURNING *',[data.status,req.params.id]);
    await client.query(`INSERT INTO application_status_history(application_id,old_status,new_status,changed_by,remarks) VALUES($1,$2,$3,$4,$5)`,
      [req.params.id,old,data.status,req.user.user_id,data.remarks||null]);
    await client.query(`INSERT INTO activity_logs(user_id,application_id,action,details) VALUES($1,$2,$3,$4)`,
      [req.user.user_id,req.params.id,'Application stage changed',`${old} → ${data.status}`]);
    const candidate=await client.query(`SELECT u.user_id FROM applications a JOIN candidate_profiles p USING(profile_id) JOIN users u USING(user_id) WHERE a.application_id=$1`,[req.params.id]);
    if(candidate.rowCount) await client.query(`INSERT INTO notifications(user_id,title,message,notification_type) VALUES($1,'Application status updated',$2,'Application')`,
      [candidate.rows[0].user_id,`Your application status is now ${data.status}.`]);
    await client.query('COMMIT');
    res.json({application:updated.rows[0]});
  }catch(e){await client.query('ROLLBACK');next(e);}finally{client.release();}
});
router.get('/:id/history', async(req,res,next)=>{
  try{
    const owner=await query(`SELECT p.user_id FROM applications a JOIN candidate_profiles p USING(profile_id) WHERE a.application_id=$1`,[req.params.id]);
    if(!owner.rowCount)return res.status(404).json({message:'Application not found.'});
    if(req.user.role_name==='Candidate' && owner.rows[0].user_id!==req.user.user_id)return res.status(403).json({message:'Forbidden.'});
    const r=await query('SELECT * FROM application_status_history WHERE application_id=$1 ORDER BY changed_at',[req.params.id]);
    res.json({history:r.rows});
  }catch(e){next(e);}
});
export default router;
