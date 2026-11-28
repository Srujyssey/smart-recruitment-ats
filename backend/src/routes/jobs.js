import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { authenticate, allowRoles } from '../middleware/auth.js';
const router = Router();
const jobSchema = z.object({
  companyId: z.coerce.number().int().positive(), title: z.string().trim().min(2).max(150),
  description: z.string().max(10000).optional(), type: z.string().max(50).optional(),
  location: z.string().max(150).optional(), salaryMin: z.coerce.number().nonnegative().optional(),
  salaryMax: z.coerce.number().nonnegative().optional(), experience: z.string().max(100).optional()
}).refine(v => v.salaryMin == null || v.salaryMax == null || v.salaryMax >= v.salaryMin, { message: 'Maximum salary must be greater than minimum salary.' });
router.get('/', async (req,res,next) => {
  try {
    const { search='', location='', type='' } = req.query;
    const result = await query(
      `SELECT j.job_id AS id,j.job_title AS title,j.job_description AS description,j.job_type AS type,
       j.location,j.salary_min,j.salary_max,j.experience_required,j.status,j.created_at,
       c.company_id,c.company_name AS company
       FROM jobs j JOIN companies c ON c.company_id=j.company_id
       WHERE j.status='Open' AND ($1='' OR j.job_title ILIKE '%'||$1||'%' OR c.company_name ILIKE '%'||$1||'%')
       AND ($2='' OR j.location ILIKE '%'||$2||'%') AND ($3='' OR j.job_type=$3)
       ORDER BY j.created_at DESC`, [String(search),String(location),String(type)]
    );
    res.json({ jobs: result.rows });
  } catch(e) { next(e); }
});
router.get('/:id', async (req,res,next) => {
  try {
    const r=await query(`SELECT j.job_id AS id,j.*,c.company_name AS company FROM jobs j JOIN companies c USING(company_id) WHERE j.job_id=$1`,[req.params.id]);
    if(!r.rowCount) return res.status(404).json({message:'Job not found.'});
    res.json({job:r.rows[0]});
  } catch(e){next(e);}
});
router.post('/', authenticate, allowRoles('Admin','HR'), async(req,res,next)=>{
  try {
    const d=jobSchema.parse(req.body);
    const r=await query(`INSERT INTO jobs(company_id,job_title,job_description,job_type,location,salary_min,salary_max,experience_required)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [d.companyId,d.title,d.description||null,d.type||null,d.location||null,d.salaryMin??null,d.salaryMax??null,d.experience||null]);
    res.status(201).json({job:r.rows[0]});
  }catch(e){next(e);}
});
router.patch('/:id/status', authenticate, allowRoles('Admin','HR'), async(req,res,next)=>{
  try{
    const status=z.enum(['Open','Closed','Archived']).parse(req.body.status);
    const r=await query('UPDATE jobs SET status=$1 WHERE job_id=$2 RETURNING *',[status,req.params.id]);
    if(!r.rowCount)return res.status(404).json({message:'Job not found.'});
    res.json({job:r.rows[0]});
  }catch(e){next(e);}
});
export default router;
