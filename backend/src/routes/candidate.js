import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
const router=Router();
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const uploadRoot=path.resolve(process.env.UPLOAD_DIR || path.join(__dirname,'../../private_uploads'));
fs.mkdirSync(uploadRoot,{recursive:true});
const upload=multer({
 storage:multer.diskStorage({
  destination:(req,file,cb)=>cb(null,uploadRoot),
  filename:(req,file,cb)=>cb(null,crypto.randomUUID()+path.extname(file.originalname).toLowerCase())
 }),
 limits:{fileSize:Number(process.env.MAX_FILE_SIZE_MB||5)*1024*1024},
 fileFilter:(req,file,cb)=>{
  const allowed=['application/pdf'];
  if(allowed.includes(file.mimetype) && path.extname(file.originalname).toLowerCase()==='.pdf') cb(null,true);
  else cb(new Error('Only PDF resumes are accepted.'));
 }
});
router.post('/resume',upload.single('resume'),async(req,res,next)=>{
 try{
  if(!req.file)return res.status(400).json({message:'Choose a PDF resume.'});
  const profile=await query('SELECT profile_id FROM candidate_profiles WHERE user_id=$1',[req.user.user_id]);
  if(!profile.rowCount)return res.status(404).json({message:'Candidate profile not found.'});
  await query('UPDATE resumes SET is_active=false WHERE profile_id=$1',[profile.rows[0].profile_id]);
  const saved=await query(`INSERT INTO resumes(profile_id,file_name,file_url,is_active)
   VALUES($1,$2,$3,true) RETURNING resume_id,file_name,uploaded_at`,
   [profile.rows[0].profile_id,req.file.originalname,req.file.filename]);
  res.status(201).json({resume:saved.rows[0]});
 }catch(e){next(e);}
});
router.get('/resume/:id/download',async(req,res,next)=>{
 try{
  const r=await query(`SELECT r.file_name,r.file_url,p.user_id FROM resumes r
   JOIN candidate_profiles p USING(profile_id) WHERE r.resume_id=$1 AND r.is_active=true`,[req.params.id]);
  if(!r.rowCount)return res.status(404).json({message:'Resume not found.'});
  if(r.rows[0].user_id!==req.user.user_id)return res.status(403).json({message:'You cannot access this resume.'});
  const file=path.join(uploadRoot,path.basename(r.rows[0].file_url));
  if(!fs.existsSync(file))return res.status(404).json({message:'Resume file is unavailable.'});
  res.download(file,r.rows[0].file_name);
 }catch(e){next(e);}
});
router.get('/profile',async(req,res,next)=>{
 try{
  const r=await query(`SELECT p.*,u.full_name,u.email FROM candidate_profiles p JOIN users u USING(user_id) WHERE p.user_id=$1`,[req.user.user_id]);
  if(!r.rowCount)return res.status(404).json({message:'Profile not found.'});
  res.json({profile:r.rows[0]});
 }catch(e){next(e);}
});
router.put('/profile',async(req,res,next)=>{
 try{
  const d=z.object({phone:z.string().max(20).optional(),location:z.string().max(150).optional(),bio:z.string().max(2000).optional()}).parse(req.body);
  const r=await query(`UPDATE candidate_profiles SET phone=$1,location=$2,bio=$3 WHERE user_id=$4 RETURNING *`,
   [d.phone||null,d.location||null,d.bio||null,req.user.user_id]);
  res.json({profile:r.rows[0]});
 }catch(e){next(e);}
});
router.get('/notifications',async(req,res,next)=>{
 try{
  const r=await query('SELECT * FROM notifications WHERE user_id=$1 ORDER BY created_at DESC',[req.user.user_id]);
  res.json({notifications:r.rows});
 }catch(e){next(e);}
});
router.patch('/notifications/:id/read',async(req,res,next)=>{
 try{
  const r=await query('UPDATE notifications SET is_read=true WHERE notification_id=$1 AND user_id=$2 RETURNING *',[req.params.id,req.user.user_id]);
  if(!r.rowCount)return res.status(404).json({message:'Notification not found.'});
  res.json({notification:r.rows[0]});
 }catch(e){next(e);}
});
export default router;
