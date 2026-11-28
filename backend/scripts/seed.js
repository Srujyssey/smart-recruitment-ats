import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { pool } from '../src/db.js';
dotenv.config();
try {
  const roles = await pool.query(`INSERT INTO roles(role_name) VALUES('Admin'),('HR'),('Candidate')
    ON CONFLICT DO NOTHING`);
  const users = [
    ['Admin Demo','admin@talenthub.com','Admin123!','Admin'],
    ['HR Demo','hr@talenthub.com','HrDemo123!','HR'],
    ['Candidate Demo','candidate@talenthub.com','Candidate123!','Candidate']
  ];
  for (const [name,email,password,role] of users) {
    const hash = await bcrypt.hash(password,12);
    await pool.query(`INSERT INTO users(full_name,email,password_hash,role_id)
      VALUES($1,$2,$3,(SELECT role_id FROM roles WHERE role_name=$4))
      ON CONFLICT(email) DO UPDATE SET password_hash=EXCLUDED.password_hash,
      full_name=EXCLUDED.full_name,is_active=true`,[name,email,hash,role]);
  }
  await pool.query(`INSERT INTO companies(company_name,industry,website,location)
    SELECT 'TalentHub Demo','Technology','https://example.com','India'
    WHERE NOT EXISTS(SELECT 1 FROM companies WHERE company_name='TalentHub Demo')`);
  const company=await pool.query("SELECT company_id FROM companies WHERE company_name='TalentHub Demo'");
  const jobs=[
    ['Junior Software Developer','Build and maintain web applications.','Full-time','India',300000,500000,'Fresher'],
    ['Frontend Developer','Create accessible React user interfaces.','Full-time','Remote',350000,600000,'0-1 years'],
    ['Backend Developer','Develop REST APIs and database services.','Full-time','India',400000,700000,'0-2 years']
  ];
  for(const j of jobs) await pool.query(`INSERT INTO jobs(company_id,job_title,job_description,job_type,location,salary_min,salary_max,experience_required)
    SELECT $1,$2,$3,$4,$5,$6,$7,$8 WHERE NOT EXISTS(SELECT 1 FROM jobs WHERE job_title=$2 AND company_id=$1)`,
    [company.rows[0].company_id,...j]);
  const candidate=await pool.query("SELECT user_id FROM users WHERE email='candidate@talenthub.com'");
  await pool.query('INSERT INTO candidate_profiles(user_id,location,bio) VALUES($1,$2,$3) ON CONFLICT(user_id) DO NOTHING',
    [candidate.rows[0].user_id,'India','Demo candidate profile']);
  console.log('Seed complete. Demo login credentials:');
  console.log('Admin: admin@talenthub.com / Admin123!');
  console.log('HR: hr@talenthub.com / HrDemo123!');
  console.log('Candidate: candidate@talenthub.com / Candidate123!');
} catch(err) { console.error(err); process.exitCode=1; }
finally { await pool.end(); }
