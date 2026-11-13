--
-- PostgreSQL database dump
--

\restrict hO30Qnak3B8dq3USD0ZqrFgqnyH2W4SgSiCy3T1FPSA7jy7sLhmKZaADW8rtgh6

-- Dumped from database version 17.12
-- Dumped by pg_dump version 17.12

-- Started on 2026-11-13 20:27:04

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 5041 (class 0 OID 16390)
-- Dependencies: 218
-- Data for Name: roles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.roles (role_id, role_name) FROM stdin;
1	Admin
2	HR
3	Candidate
\.


--
-- TOC entry 5043 (class 0 OID 16400)
-- Dependencies: 220
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (user_id, full_name, email, password_hash, role_id, is_active, created_at) FROM stdin;
1	Admin User	admin@talentpulse.com	demo_hash_admin	1	t	2026-11-13 19:53:21.055096
2	HR User	hr@talentpulse.com	demo_hash_hr	2	t	2026-11-13 19:53:21.055096
3	Candidate User	candidate@talentpulse.com	demo_hash_candidate	3	t	2026-11-13 19:53:21.055096
\.


--
-- TOC entry 5047 (class 0 OID 16428)
-- Dependencies: 224
-- Data for Name: candidate_profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_profiles (profile_id, user_id, phone, date_of_birth, gender, location, bio, created_at) FROM stdin;
1	3	9876543210	\N	\N	India	Computer Science student interested in software development	2026-11-13 19:54:43.057247
\.


--
-- TOC entry 5045 (class 0 OID 16418)
-- Dependencies: 222
-- Data for Name: companies; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.companies (company_id, company_name, industry, website, location, created_at) FROM stdin;
1	TCS	IT Services	https://www.tcs.com	India	2026-11-13 19:52:06.933084
2	Infosys	IT Services	https://www.infosys.com	India	2026-11-13 19:52:06.933084
3	Walmart	Retail Technology	https://www.walmart.com	USA	2026-11-13 19:52:06.933084
\.


--
-- TOC entry 5053 (class 0 OID 16474)
-- Dependencies: 230
-- Data for Name: jobs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.jobs (job_id, company_id, job_title, job_description, job_type, location, salary_min, salary_max, experience_required, status, created_at) FROM stdin;
1	1	Software Developer	Develop and maintain software applications.	Full-time	India	400000.00	600000.00	Fresher	Open	2026-11-13 19:59:36.379848
2	2	Frontend Developer	Build responsive user interfaces using React.	Full-time	India	350000.00	500000.00	Fresher	Open	2026-11-13 19:59:36.379848
3	3	Backend Developer	Develop backend APIs and database systems.	Full-time	India	500000.00	700000.00	1 Year	Open	2026-11-13 19:59:36.379848
\.


--
-- TOC entry 5057 (class 0 OID 16509)
-- Dependencies: 234
-- Data for Name: resumes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.resumes (resume_id, profile_id, file_name, file_url, uploaded_at, is_active) FROM stdin;
1	1	candidate_resume.pdf	https://example.com/candidate_resume.pdf	2026-11-13 20:03:20.228538	t
\.


--
-- TOC entry 5059 (class 0 OID 16525)
-- Dependencies: 236
-- Data for Name: applications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.applications (application_id, profile_id, job_id, resume_id, status, applied_at, updated_at) FROM stdin;
2	1	1	1	Applied	2026-11-13 20:03:34.224997	2026-11-13 20:03:34.224997
\.


--
-- TOC entry 5071 (class 0 OID 16650)
-- Dependencies: 248
-- Data for Name: activity_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.activity_logs (log_id, user_id, application_id, action, details, created_at) FROM stdin;
1	2	2	Application Reviewed	HR reviewed the candidate application.	2026-11-13 20:10:27.344533
2	2	2	Interview Scheduled	HR scheduled a technical interview.	2026-11-13 20:10:27.344533
3	1	2	Offer Created	A sample job offer was created for the candidate.	2026-11-13 20:10:27.344533
\.


--
-- TOC entry 5061 (class 0 OID 16552)
-- Dependencies: 238
-- Data for Name: application_status_history; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.application_status_history (history_id, application_id, old_status, new_status, changed_by, changed_at, remarks) FROM stdin;
2	2	\N	Applied	2	2026-11-13 20:06:31.103248	Candidate submitted job application
\.


--
-- TOC entry 5049 (class 0 OID 16445)
-- Dependencies: 226
-- Data for Name: skills; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.skills (skill_id, skill_name, created_at) FROM stdin;
1	Java	2026-11-13 19:55:51.251934
2	Python	2026-11-13 19:55:51.251934
3	JavaScript	2026-11-13 19:55:51.251934
4	React	2026-11-13 19:55:51.251934
5	Node.js	2026-11-13 19:55:51.251934
6	HTML	2026-11-13 19:55:51.251934
7	CSS	2026-11-13 19:55:51.251934
8	PostgreSQL	2026-11-13 19:55:51.251934
9	MongoDB	2026-11-13 19:55:51.251934
10	Express.js	2026-11-13 19:55:51.251934
\.


--
-- TOC entry 5051 (class 0 OID 16455)
-- Dependencies: 228
-- Data for Name: candidate_skills; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.candidate_skills (candidate_skill_id, profile_id, skill_id, proficiency_level) FROM stdin;
1	1	1	Intermediate
2	1	3	Intermediate
3	1	4	Beginner
4	1	6	Intermediate
5	1	7	Intermediate
6	1	8	Beginner
\.


--
-- TOC entry 5063 (class 0 OID 16572)
-- Dependencies: 240
-- Data for Name: interviews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.interviews (interview_id, application_id, interview_round, interview_type, scheduled_at, duration_minutes, interviewer_user_id, meeting_link, location, status, created_at) FROM stdin;
1	2	Technical Round	Online	2026-11-20 10:00:00	60	2	https://meet.google.com/demo-meeting	\N	Scheduled	2026-11-13 20:07:52.500292
\.


--
-- TOC entry 5065 (class 0 OID 16596)
-- Dependencies: 242
-- Data for Name: interview_feedback; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.interview_feedback (feedback_id, interview_id, reviewer_user_id, rating, feedback, recommendation, created_at) FROM stdin;
1	1	2	4.5	Good technical knowledge and problem-solving skills.	Recommended	2026-11-13 20:08:41.538122
\.


--
-- TOC entry 5055 (class 0 OID 16490)
-- Dependencies: 232
-- Data for Name: job_skills; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.job_skills (job_skill_id, job_id, skill_id) FROM stdin;
1	1	1
2	1	3
3	1	8
4	2	3
5	2	4
6	2	6
7	2	7
8	3	1
9	3	8
10	3	9
11	3	10
\.


--
-- TOC entry 5069 (class 0 OID 16634)
-- Dependencies: 246
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (notification_id, user_id, title, message, notification_type, is_read, created_at) FROM stdin;
1	3	Interview Scheduled	Your technical interview has been scheduled. Please check your interview details.	Interview	f	2026-11-13 20:09:48.848845
2	3	Application Update	Your job application has been received successfully.	Application	f	2026-11-13 20:09:48.848845
3	2	New Application	A candidate has applied for the Software Developer position.	Recruitment	f	2026-11-13 20:09:48.848845
\.


--
-- TOC entry 5067 (class 0 OID 16616)
-- Dependencies: 244
-- Data for Name: offers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.offers (offer_id, application_id, offered_salary, offer_date, joining_date, offer_status, offer_letter_url, created_at) FROM stdin;
1	2	600000.00	2026-11-21	2026-12-01	Pending	https://example.com/demo-offer-letter.pdf	2026-11-13 20:09:18.28473
\.


--
-- TOC entry 5073 (class 0 OID 16670)
-- Dependencies: 250
-- Data for Name: onboarding_tasks; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.onboarding_tasks (task_id, offer_id, task_title, task_description, assigned_to, due_date, task_status, completed_at, created_at) FROM stdin;
1	1	Submit Documents	Submit identity proof and educational certificates.	2	2026-11-28	Pending	\N	2026-11-13 20:10:56.237023
\.


--
-- TOC entry 5079 (class 0 OID 0)
-- Dependencies: 247
-- Name: activity_logs_log_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.activity_logs_log_id_seq', 3, true);


--
-- TOC entry 5080 (class 0 OID 0)
-- Dependencies: 237
-- Name: application_status_history_history_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.application_status_history_history_id_seq', 2, true);


--
-- TOC entry 5081 (class 0 OID 0)
-- Dependencies: 235
-- Name: applications_application_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.applications_application_id_seq', 2, true);


--
-- TOC entry 5082 (class 0 OID 0)
-- Dependencies: 223
-- Name: candidate_profiles_profile_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_profiles_profile_id_seq', 1, true);


--
-- TOC entry 5083 (class 0 OID 0)
-- Dependencies: 227
-- Name: candidate_skills_candidate_skill_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.candidate_skills_candidate_skill_id_seq', 6, true);


--
-- TOC entry 5084 (class 0 OID 0)
-- Dependencies: 221
-- Name: companies_company_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.companies_company_id_seq', 3, true);


--
-- TOC entry 5085 (class 0 OID 0)
-- Dependencies: 241
-- Name: interview_feedback_feedback_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.interview_feedback_feedback_id_seq', 1, true);


--
-- TOC entry 5086 (class 0 OID 0)
-- Dependencies: 239
-- Name: interviews_interview_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.interviews_interview_id_seq', 1, true);


--
-- TOC entry 5087 (class 0 OID 0)
-- Dependencies: 231
-- Name: job_skills_job_skill_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.job_skills_job_skill_id_seq', 11, true);


--
-- TOC entry 5088 (class 0 OID 0)
-- Dependencies: 229
-- Name: jobs_job_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.jobs_job_id_seq', 3, true);


--
-- TOC entry 5089 (class 0 OID 0)
-- Dependencies: 245
-- Name: notifications_notification_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_notification_id_seq', 3, true);


--
-- TOC entry 5090 (class 0 OID 0)
-- Dependencies: 243
-- Name: offers_offer_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.offers_offer_id_seq', 1, true);


--
-- TOC entry 5091 (class 0 OID 0)
-- Dependencies: 249
-- Name: onboarding_tasks_task_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.onboarding_tasks_task_id_seq', 1, true);


--
-- TOC entry 5092 (class 0 OID 0)
-- Dependencies: 233
-- Name: resumes_resume_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.resumes_resume_id_seq', 1, true);


--
-- TOC entry 5093 (class 0 OID 0)
-- Dependencies: 217
-- Name: roles_role_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.roles_role_id_seq', 3, true);


--
-- TOC entry 5094 (class 0 OID 0)
-- Dependencies: 225
-- Name: skills_skill_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.skills_skill_id_seq', 10, true);


--
-- TOC entry 5095 (class 0 OID 0)
-- Dependencies: 219
-- Name: users_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_user_id_seq', 3, true);


-- Completed on 2026-11-13 20:27:05

--
-- PostgreSQL database dump complete
--

\unrestrict hO30Qnak3B8dq3USD0ZqrFgqnyH2W4SgSiCy3T1FPSA7jy7sLhmKZaADW8rtgh6

