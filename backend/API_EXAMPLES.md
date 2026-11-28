# API request examples

Start with `POST /api/auth/login`; copy the returned token into the `Authorization` header for protected requests.

## Login
```http
POST /api/auth/login
Content-Type: application/json

{"email":"hr@talenthub.com","password":"HrDemo123!"}
```

## List public jobs
```http
GET /api/jobs?search=developer&location=India
```

## Create a job (Admin/HR)
```http
POST /api/jobs
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "companyId": 1,
  "title": "QA Engineer",
  "description": "Test web applications and APIs.",
  "type": "Full-time",
  "location": "India",
  "salaryMin": 300000,
  "salaryMax": 500000,
  "experience": "Fresher"
}
```

## Apply for a job (Candidate)
```http
POST /api/applications
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{"jobId":1}
```

## Change application stage (Admin/HR)
```http
PATCH /api/applications/1/status
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{"status":"Screening","remarks":"Initial profile review"}
```

## Upload a resume (Candidate)
Use multipart form data with a file field named `resume`:
```bash
curl -X POST http://localhost:5000/api/candidate/resume \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "resume=@./my-resume.pdf"
```
