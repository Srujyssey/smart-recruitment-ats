import { useMemo, useState } from 'react'
import './App.css'

const jobs = [
  { id: 1, title: 'Senior Product Designer', department: 'Design', location: 'New York, NY', type: 'Full-time', salary: '$120k - $150k', applicants: 48, status: 'Open', posted: '2 days ago' },
  { id: 2, title: 'Frontend Engineer', department: 'Engineering', location: 'Remote', type: 'Full-time', salary: '$110k - $140k', applicants: 36, status: 'Open', posted: '3 days ago' },
  { id: 3, title: 'People Operations Manager', department: 'People', location: 'Austin, TX', type: 'Full-time', salary: '$95k - $115k', applicants: 24, status: 'Open', posted: '5 days ago' },
  { id: 4, title: 'Data Analyst', department: 'Analytics', location: 'Chicago, IL', type: 'Contract', salary: '$70k - $90k', applicants: 19, status: 'Paused', posted: '1 week ago' },
]

const candidates = [
  { id: 1, name: 'Emma Thompson', role: 'Senior Product Designer', email: 'emma.t@example.com', stage: 'Interview', score: 92, location: 'Boston, MA' },
  { id: 2, name: 'Liam Johnson', role: 'Frontend Engineer', email: 'liam.j@example.com', stage: 'Screening', score: 88, location: 'Austin, TX' },
  { id: 3, name: 'Ava Rodriguez', role: 'People Operations Manager', email: 'ava.r@example.com', stage: 'Offer', score: 95, location: 'Remote' },
  { id: 4, name: 'Ethan Lee', role: 'Data Analyst', email: 'ethan.l@example.com', stage: 'Applied', score: 81, location: 'Chicago, IL' },
]

const users = [
  { id: 1, name: 'Olivia Martin', email: 'olivia@talenthub.com', role: 'Admin', department: 'People', status: 'Active' },
  { id: 2, name: 'James Wilson', email: 'james@talenthub.com', role: 'Recruiter', department: 'Talent Acquisition', status: 'Active' },
  { id: 3, name: 'Sophia Chen', email: 'sophia@talenthub.com', role: 'Candidate', department: '-', status: 'Active' },
  { id: 4, name: 'Noah Williams', email: 'noah@talenthub.com', role: 'Recruiter', department: 'HR', status: 'Inactive' },
]

const icons = { dashboard:'▦', users:'♙', departments:'▤', skills:'◇', categories:'▱', jobs:'▣', reports:'▥', settings:'⚙', candidates:'♙', interviews:'◷', offers:'▧', notifications:'●', profile:'○', applications:'▤', saved:'☆', search:'⌕', home:'⌂' }

function Icon({ name }) { return <span className="icon" aria-hidden="true">{icons[name] || '•'}</span> }

function Login({ onLogin, onNavigate }) {
  const [role,setRole]=useState('Candidate')
  const [view,setView]=useState('login')
  const [signupError,setSignupError]=useState('')
  const [resetError,setResetError]=useState('')
  const [recoveryEmail,setRecoveryEmail]=useState('')
  const createAccount=e=>{
    e.preventDefault()
    const form=e.currentTarget
    const data=new FormData(form)
    if(data.get('password')!==data.get('confirmPassword')){
      setSignupError('Passwords do not match.')
      return
    }
    try {
      const accounts=JSON.parse(localStorage.getItem('talenthub.accounts')||'[]')
      const email=String(data.get('email')).trim().toLowerCase()
      if(accounts.some(account=>account.email===email)){
        setSignupError('An account with this email already exists.')
        return
      }
      const name=String(data.get('name')).trim()
      if(!name){
        setSignupError('Please enter your name.')
        return
      }
      const account={name,email,role}
      accounts.push(account)
      localStorage.setItem('talenthub.accounts',JSON.stringify(accounts))
      onLogin(role,account)
    } catch {
      setSignupError('Could not create your account. Please try again.')
    }
  }
  if (view === 'signup') return (
    <main className="auth-page"><form className="auth-card" onSubmit={createAccount}>
      <div className="brand-mark">T</div><h1>Create your account</h1><p>Join TalentHub and get started</p>
      <label htmlFor="signup-name">Full name</label><input id="signup-name" name="name" autoComplete="name" required/>
      <label htmlFor="signup-email">Email</label><input id="signup-email" name="email" type="email" autoComplete="email" required/>
      <label htmlFor="signup-password">Password</label><input id="signup-password" name="password" type="password" autoComplete="new-password" minLength={8} required/>
      <label htmlFor="signup-confirm">Confirm password</label><input id="signup-confirm" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required/>
      <label htmlFor="signup-role">Role</label><select id="signup-role" value={role} onChange={e=>setRole(e.target.value)}><option>Candidate</option><option>HR</option><option>Admin</option></select>
      {signupError&&<p className="form-error" role="alert">{signupError}</p>}
      <button className="primary full" type="submit">Create account</button>
      <div className="auth-links"><span>Already have an account?</span><button type="button" onClick={()=>{setSignupError('');setView('login')}}>Sign in</button></div>
    </form></main>
  )
  if (view !== 'login') return (
    <main className="auth-page"><form className="auth-card" onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget)
      if(view==='forgot'){
        setRecoveryEmail(String(data.get('email')).trim())
        setResetError('')
        setView('reset')
      } else if(data.get('password')!==data.get('confirmPassword')){
        setResetError('Passwords do not match.')
      } else {
        setResetError('')
        setView('sent')
      }
    }}>
      <div className="brand-mark">T</div>
      <h1>{view==='forgot'?'Forgot password?':view==='reset'?'Create a new password':'Password reset complete'}</h1>
      <p>{view==='forgot'?'Enter your email to continue with the demo reset flow.':view==='reset'?`Choose a new password for ${recoveryEmail}.`:'Your demo password reset is complete. You can return to sign in.'}</p>
      {view==='sent' ? <button type="button" className="primary full" onClick={()=>setView('login')}>Back to login</button> :
      view==='forgot' ? <><label htmlFor="recovery-email">Email</label><input id="recovery-email" name="email" type="email" defaultValue="sophia@talenthub.com" required/><button className="primary full" type="submit">Continue</button><button type="button" className="text-button" onClick={()=>setView('login')}>Back to login</button></> :
      <><label htmlFor="reset-password">New password</label><input id="reset-password" name="password" type="password" autoComplete="new-password" minLength={8} required/><label htmlFor="reset-confirm">Confirm new password</label><input id="reset-confirm" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required/>{resetError&&<p className="form-error" role="alert">{resetError}</p>}<button className="primary full" type="submit">Reset password</button><button type="button" className="text-button" onClick={()=>{setResetError('');setView('forgot')}}>Use a different email</button></>}
    </form></main>
  )
  return <main className="auth-page"><button type="button" className="public-back" onClick={()=>onNavigate('welcome')}>← Back to welcome</button><form className="auth-card" onSubmit={e=>{e.preventDefault();onLogin(role)}}><div className="brand-mark">T</div><h1>Welcome back</h1><p>Sign in to your TalentHub account</p><label>Email</label><input type="email" defaultValue="sophia@talenthub.com" required/><label>Password</label><input type="password" defaultValue="password" required/><label>Role</label><select value={role} onChange={e=>setRole(e.target.value)}><option>Candidate</option><option>HR</option><option>Admin</option></select><button className="primary full" type="submit">Sign in</button><div className="auth-links"><button type="button" onClick={()=>setView('forgot')}>Forgot password?</button><button type="button" onClick={()=>onLogin(role)}>Continue as guest</button></div><div className="signup-prompt">New to TalentHub? <button type="button" onClick={()=>setView('signup')}>Create an account</button></div></form></main>
}

function Metric({ label, value, change, tone }) {
  return <article className="metric"><div><span>{label}</span><strong>{value}</strong></div><div className="metric-arrow" style={{background:tone+'18',color:tone}}>↗</div><small><b>{change}</b> from last month</small></article>
}

function Shell({ role, page, setPage, onLogout, user, children }) {
  const [menu,setMenu]=useState(false)
  const config = role==='Admin' ? [
    ['dashboard','Dashboard'],['users','Users'],['departments','Departments'],['skills','Skills'],['categories','Categories'],['jobs','Jobs'],['reports','Reports'],['settings','Settings']
  ] : role==='HR' ? [
    ['dashboard','Dashboard'],['jobs','Jobs'],['candidates','Candidates'],['interviews','Interviews'],['offers','Offers'],['reports','Reports']
  ] : [
    ['dashboard','Dashboard'],['search','Find Jobs'],['applications','Applications'],['saved','Saved Jobs'],['notifications','Notifications'],['profile','Profile'],['settings','Settings']
  ]
  const title=config.find(x=>x[0]===page)?.[1]||'Dashboard'
  return <div className="app-shell">
    <aside className={`sidebar ${menu?'open':''}`}><div className="brand"><div className="brand-mark small">T</div><strong>TalentHub</strong></div><nav>{config.map(([key,label])=><button key={key} className={page===key?'active':''} onClick={()=>{setPage(key);setMenu(false)}}><Icon name={key}/>{label}</button>)}</nav><button className="logout" onClick={onLogout}>↪ Log out</button></aside>
    {menu && <button className="backdrop" aria-label="Close menu" onClick={()=>setMenu(false)} />}
    <section className="workspace"><header><div className="header-title"><button className="menu-button" onClick={()=>setMenu(v=>!v)}>☰</button><div><small>Talent Portal / {role}</small><strong>{title}</strong></div></div><button className="notify">●</button><div className="avatar">{user?.name?.split(/\s+/).slice(0,2).map(part=>part[0]).join('').toUpperCase()||(role==='Candidate'?'SC':role==='Admin'?'OM':'JW')}</div></header><main className="content">{children}</main></section>
  </div>
}

function Page({ title, subtitle, action, children }) {
  return <><div className="page-head"><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{action&&<button className="primary" onClick={action.onClick}>{action.label}</button>}</div>{children}</>
}

function Dashboard({ role, user, applications=[], savedJobIds=[], onFindJobs }) {
  if(role==='Candidate') return <Page title={`Welcome back, ${user?.name?.trim().split(/\s+/)[0]||'Sophia'}`} subtitle="Keep building momentum in your job search."><div className="metrics"><Metric label="Applications" value={applications.length} change="Updated" tone="#126b5b"/><Metric label="In interview" value={applications.filter(application=>application.stage==='Interview').length} change="Updated" tone="#6b7fd7"/><Metric label="Saved jobs" value={savedJobIds.length} change="Updated" tone="#b78345"/><Metric label="Profile views" value="64" change="+18%" tone="#b45d78"/></div><div className="dashboard-grid"><article className="panel"><h2>Recommended for you</h2>{jobs.slice(0,3).map(j=><div className="job-row" key={j.id}><div><strong>{j.title}</strong><small>{j.location} · {j.type}</small></div><button className="text-button" onClick={onFindJobs}>Browse jobs</button></div>)}</article><article className="panel"><h2>Profile strength</h2><strong className="profile-score">82%</strong><div className="progress"><span style={{width:'82%'}}/></div><p>Add a portfolio link to reach 100%.</p></article></div></Page>
  const admin=role==='Admin'
  return <Page title={admin?'Good morning, Olivia':'Good morning, James'} subtitle={admin?'Here is what is happening across TalentHub.':'Here is your recruitment overview.'}><div className="metrics"><Metric label={admin?'Total Users':'Open Jobs'} value={admin?'1,284':'24'} change="+12%" tone="#126b5b"/><Metric label={admin?'Active Jobs':'Candidates'} value={admin?'86':'436'} change="+8%" tone="#6b7fd7"/><Metric label={admin?'Candidates':'Interviews'} value={admin?'3,492':'18'} change="+16%" tone="#b78345"/><Metric label={admin?'Interviews':'Offers'} value={admin?'184':'7'} change="+5%" tone="#b45d78"/></div><div className="dashboard-grid"><article className="panel"><h2>Hiring activity</h2><div className="bars">{[42,58,51,74,66,88].map((v,i)=><div key={i}><span style={{height:`${v}%`}}/><small>{['Jan','Feb','Mar','Apr','May','Jun'][i]}</small></div>)}</div></article><article className="panel"><h2>Candidate pipeline</h2><div className="donut"><span>100%</span></div><div className="legend"><span>Applied</span><span>Screening</span><span>Interview</span><span>Offer</span></div></article></div><article className="panel activity"><h2>Recent activity</h2>{[['Application received','Emma applied for Senior Product Designer','12 min'],['Interview scheduled','Liam Johnson - Frontend Engineer','38 min'],['Offer accepted','Ava Rodriguez accepted the People Ops offer','2 hr']].map(a=><div className="activity-row" key={a[0]}><div><strong>{a[0]}</strong><small>{a[1]}</small></div><time>{a[2]}</time></div>)}</article></Page>
}

function DataTable({ title, subtitle, rows, columns, action='Add new', onAction }) {
  const [q,setQ]=useState('')
  const [sort,setSort]=useState('')
  const [statusFilter,setStatusFilter]=useState('')
  const [page,setPage]=useState(1)
  const pageSize=3
  const statusKey=columns.some(c=>['status','stage'].includes(c.toLowerCase())) ? (columns.some(c=>c.toLowerCase()==='status')?'status':'stage') : ''
  const statusOptions=[...new Set(rows.map(r=>r[statusKey]).filter(Boolean))]
  const filtered=useMemo(()=>rows
    .filter(r=>Object.values(r).join(' ').toLowerCase().includes(q.toLowerCase()))
    .filter(r=>!statusFilter||r[statusKey]===statusFilter)
    .sort((a,b)=>{
      if(!sort) return 0
      const left=a[sort]??''
      const right=b[sort]??''
      return typeof left==='number'&&typeof right==='number' ? left-right : String(left).localeCompare(String(right))
    }),[rows,q,sort,statusFilter,statusKey])
  const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize))
  const currentPage=Math.min(page,pageCount)
  const visibleRows=filtered.slice((currentPage-1)*pageSize,currentPage*pageSize)
  return <Page title={title} subtitle={subtitle} action={{label:action,onClick:onAction||(()=>alert(`${action} opened`))}}><section className="panel table-panel"><div className="table-tools"><label className="search-field"><span>⌕</span><input value={q} onChange={e=>{setQ(e.target.value);setPage(1)}} placeholder="Search..."/></label><div className="table-filters">{statusKey&&<select aria-label="Filter by status" value={statusFilter} onChange={e=>{setStatusFilter(e.target.value);setPage(1)}}><option value="">All statuses</option>{statusOptions.map(v=><option key={v} value={v}>{v}</option>)}</select>}<select aria-label="Sort table" value={sort} onChange={e=>{setSort(e.target.value);setPage(1)}}><option value="">Sort by</option>{columns.map(c=>{const k=c.toLowerCase().replace(/ /g,'');return <option key={k} value={k}>{c}</option>})}</select></div></div><div className="table-scroll"><table><thead><tr>{columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{visibleRows.length ? visibleRows.map((r,i)=><tr key={r.id||i}>{columns.map(c=>{const k=c.toLowerCase().replace(/ /g,'');let v=r[k]??'-';if(k==='status'||k==='stage')v=<span className={`status ${String(v).toLowerCase()}`}>{v}</span>;return <td key={c}>{v}</td>})}</tr>) : <tr><td className="empty-row" colSpan={columns.length}>No records found. Try adjusting your search or filters.</td></tr>}</tbody></table></div><div className="table-foot"><span>Showing {filtered.length ? (currentPage-1)*pageSize+1 : 0}–{Math.min(currentPage*pageSize,filtered.length)} of {filtered.length}</span><div><button disabled={currentPage<=1} onClick={()=>setPage(currentPage-1)}>Previous</button>{Array.from({length:pageCount},(_,i)=><button key={i+1} className={currentPage===i+1?'page-active':''} onClick={()=>setPage(i+1)}>{i+1}</button>)}<button disabled={currentPage>=pageCount} onClick={()=>setPage(currentPage+1)}>Next</button></div></div></section></Page>
}

function JobsPage({ candidate=false, savedOnly=false, savedJobIds=[], appliedJobIds=[], onToggleSave=()=>{}, onApply=()=>{}, onFindJobs=()=>{} }) {
  const [q,setQ]=useState('')
  const [selected,setSelected]=useState(null)
  const filtered=jobs.filter(j=>j.title.toLowerCase().includes(q.toLowerCase())&&(!savedOnly||savedJobIds.includes(j.id)))
  if(selected) {
    const alreadyApplied=appliedJobIds.includes(selected.id)
    const isSaved=savedJobIds.includes(selected.id)
    return <Page title={selected.title} subtitle={`${selected.department} · ${selected.location}`} action={{label:'Back',onClick:()=>setSelected(null)}}><article className="panel job-detail"><div className="job-detail-head"><div><span className="status open">{selected.type}</span><h2>{selected.title}</h2><p>◉ {selected.location} · $ {selected.salary}</p></div><div className="job-detail-actions">{candidate&&<><button className="secondary" onClick={()=>onToggleSave(selected.id)}>{isSaved?'Remove saved job':'Save job'}</button><button className="primary" disabled={alreadyApplied} onClick={()=>onApply(selected)}>{alreadyApplied?'Application submitted':'Apply now'}</button></>}</div></div><hr/><h3>About the role</h3><p>Lead meaningful projects and partner with cross-functional teams to deliver a polished, high-quality experience for customers and employees.</p><h3>What you'll do</h3><p>Own projects from discovery through launch, collaborate closely with product and engineering, and measure outcomes continuously.</p></article></Page>
  }
  return <Page title={savedOnly?'Saved Jobs':candidate?'Find Jobs':'Open Positions'} subtitle={savedOnly?'Your bookmarked opportunities.':candidate?'Discover opportunities that match your goals.':'Explore and manage current opportunities.'} action={savedOnly?{label:'Find jobs',onClick:onFindJobs}:!candidate?{label:'+ Create job',onClick:()=>alert('Create job opened')}:null}><div className="job-search"><span>⌕</span><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search positions" /></div>{filtered.length ? <div className="job-grid">{filtered.map(j=><article className="job-card" key={j.id}><div className="job-card-top"><div className="job-icon">▣</div><span className={`status ${j.status.toLowerCase()}`}>{j.status}</span></div><h2>{j.title}</h2><p>{j.department} · {j.location}</p><div className="job-meta"><span>$ {j.salary}</span><span>♙ {j.applicants}</span></div><hr/><div className="job-card-bottom"><small>Posted {j.posted}</small><div className="job-card-actions">{candidate&&<button className="text-button" onClick={()=>onToggleSave(j.id)}>{savedJobIds.includes(j.id)?'Saved':'Save job'}</button>}<button className="text-button" onClick={()=>setSelected(j)}>View details</button></div></div></article>)}</div> : <div className="panel empty-jobs">{savedOnly?'You have no saved jobs yet. Save a job to find it here.':'No jobs match your search. Try another title or keyword.'}</div>}</Page>
}

function SettingsPage({ role, user }) {
  const defaultName=role==='Candidate'?'Sophia Chen':role==='Admin'?'Olivia Martin':'James Wilson'
  const [firstName='',lastName='']= (user?.name||defaultName).split(/\s+/,2)
  return <Page title="Settings" subtitle="Manage your account preferences."><section className="panel settings-panel"><h2>Personal information</h2><div className="form-grid"><label>First name<input defaultValue={firstName}/></label><label>Last name<input defaultValue={lastName}/></label><label>Email<input defaultValue={user?.email||(role==='Candidate'?'sophia@talenthub.com':role==='Admin'?'olivia@talenthub.com':'james@talenthub.com')}/></label><label>Phone<input defaultValue="+1 (555) 014-7821"/></label></div><hr/><h2>Preferences</h2><select className="full-select"><option>Email notifications</option><option>Push notifications</option><option>No notifications</option></select><button className="primary" onClick={()=>alert('Settings saved')}>Save changes</button></section></Page>
}

function PublicHeader({ page, onNavigate }) {
  return <header className="public-header"><button className="public-brand" onClick={()=>onNavigate('welcome')}><span>T</span><strong>TalentHub</strong></button><nav aria-label="Main navigation"><button className={page==='welcome'?'active':''} onClick={()=>onNavigate('welcome')}>Welcome</button><button className={page==='home'?'active':''} onClick={()=>onNavigate('home')}>Home</button></nav><button className="primary" onClick={()=>onNavigate('login')}>Sign in</button></header>
}

function WelcomePage({ onNavigate }) {
  return <main className="public-page welcome-page"><PublicHeader page="welcome" onNavigate={onNavigate}/><section className="welcome-hero"><div className="welcome-copy"><span className="eyebrow">A better way to build careers</span><h1>Where talented people meet meaningful work.</h1><p>Discover roles, manage applications, and connect with hiring teams from one thoughtfully designed portal.</p><div className="welcome-actions"><button className="primary" onClick={()=>onNavigate('home')}>Explore TalentHub</button><button className="secondary" onClick={()=>onNavigate('login')}>Sign in</button></div></div><div className="welcome-visual" aria-label="TalentHub hiring overview"><div className="visual-card visual-main"><span>Matching talent</span><strong>94%</strong><div className="progress"><span style={{width:'94%'}} /></div></div><div className="visual-card visual-job"><span>Featured role</span><strong>Product Designer</strong><small>New York · Full-time</small></div><div className="visual-card visual-people"><span>Community</span><strong>12k+ people</strong></div></div></section><section className="welcome-features"><article><strong>01</strong><h2>Find your fit</h2><p>Search roles and save opportunities that match your goals.</p></article><article><strong>02</strong><h2>Stay in motion</h2><p>Follow applications and interviews in one clear dashboard.</p></article><article><strong>03</strong><h2>Hire with clarity</h2><p>Give recruiters and administrators the tools to move faster.</p></article></section></main>
}

function HomePage({ onNavigate }) {
  return <main className="public-page home-page"><PublicHeader page="home" onNavigate={onNavigate}/><section className="home-hero"><div><span className="eyebrow">TalentHub Home</span><h1>Find work worth getting excited about.</h1><p>Browse open positions, view details, and take the next step in your career.</p></div></section><section className="home-content"><div className="home-heading"><div><span className="eyebrow">Open roles</span><h2>Featured opportunities</h2></div><button className="secondary" onClick={()=>onNavigate('login')}>View all jobs</button></div><div className="home-job-grid">{jobs.map(job=><article className="home-job-card" key={job.id}><div className="home-job-top"><span className={`status ${job.status.toLowerCase()}`}>{job.status}</span><button aria-label={`Save ${job.title}`}>☆</button></div><h3>{job.title}</h3><p>{job.department} · {job.location}</p><div className="home-job-meta"><span>{job.type}</span><strong>{job.salary}</strong></div><button className="text-button" onClick={()=>onNavigate('login')}>View role →</button></article>)}</div></section></main>
}

export default function App() {
  const [role,setRole]=useState(()=>{
    const storedRole=sessionStorage.getItem('role')
    return ['Candidate','HR','Admin'].includes(storedRole) ? storedRole : null
  })
  const [user,setUser]=useState(()=>{
    try {
      const storedUser=JSON.parse(sessionStorage.getItem('talenthub.user')||'null')
      return storedUser&&typeof storedUser.name==='string' ? storedUser : null
    } catch {
      return null
    }
  })
  const [page,setPage]=useState('dashboard')
  const [publicPage,setPublicPage]=useState(()=>{
    const hash=window.location.hash.replace('#','')
    return ['welcome','home','login'].includes(hash) ? hash : 'welcome'
  })
  const navigatePublic=nextPage=>{
    window.location.hash=nextPage
    setPublicPage(nextPage)
  }
  const [savedJobIds,setSavedJobIds]=useState([])
  const [applications,setApplications]=useState([
  ])
  const login=(selectedRole,account)=>{
    const defaultUsers={Candidate:{name:'Sophia Chen',email:'sophia@talenthub.com'},HR:{name:'James Wilson',email:'james@talenthub.com'},Admin:{name:'Olivia Martin',email:'olivia@talenthub.com'}}
    const profile=account||defaultUsers[selectedRole]
    sessionStorage.setItem('role',selectedRole)
    sessionStorage.setItem('talenthub.user',JSON.stringify(profile))
    window.location.hash='dashboard'
    setPublicPage('dashboard')
    setPage('dashboard')
    setUser(profile)
    setSavedJobIds([])
    setApplications(selectedRole==='Candidate'&&!account?[
      {id:'sample-1',jobId:101,role:'Senior Product Designer',company:'Talent Hub',applied:'Nov 12',stage:'Interview',status:'Active'},
      {id:'sample-2',jobId:102,role:'Frontend Engineer',company:'Talent Hub',applied:'Nov 08',stage:'Screening',status:'Active'},
    ]:[])
    setRole(selectedRole)
  }
  const toggleSavedJob=id=>setSavedJobIds(current=>current.includes(id)?current.filter(savedId=>savedId!==id):[...current,id])
  const applyForJob=job=>setApplications(current=>current.some(application=>application.jobId===job.id)?current:[...current,{id:`application-${job.id}`,jobId:job.id,role:job.title,company:'Talent Hub',applied:new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric'}).format(new Date()),stage:'Applied',status:'Active'}])
  if(publicPage==='welcome') return <WelcomePage onNavigate={navigatePublic}/>
  if(publicPage==='home') return <HomePage onNavigate={navigatePublic}/>
  if(!role) return <Login onLogin={login} onNavigate={navigatePublic}/>
  const common={ role,page,setPage,user,onLogout:()=>{sessionStorage.removeItem('role');sessionStorage.removeItem('talenthub.user');setPage('dashboard');setRole(null);setUser(null);setSavedJobIds([]);setApplications([]);navigatePublic('welcome')}, children:null }
  let content
  if(page==='dashboard') content=<Dashboard role={role} user={user} applications={applications} savedJobIds={savedJobIds} onFindJobs={()=>setPage('search')}/>
  else if(role==='Admin'&&page==='users') content=<DataTable title="Users" subtitle="Manage accounts and access." rows={users} columns={['Name','Email','Role','Department','Status']} action="+ Add user"/>
  else if(role==='Admin'&&page==='departments') content=<DataTable title="Departments" subtitle="Organize teams across the company." rows={[{id:1,name:'Engineering',head:'Marcus Lee',employees:86,status:'Active'},{id:2,name:'People',head:'Olivia Martin',employees:18,status:'Active'},{id:3,name:'Design',head:'Nina Patel',employees:24,status:'Active'}]} columns={['Name','Head','Employees','Status']}/>
  else if(role==='Admin'&&page==='skills') content=<DataTable title="Skills" subtitle="Maintain the company skills library." rows={[{id:1,name:'React',category:'Engineering',jobs:18,status:'Active'},{id:2,name:'Figma',category:'Design',jobs:12,status:'Active'}]} columns={['Name','Category','Jobs','Status']}/>
  else if(role==='Admin'&&page==='categories') content=<DataTable title="Job Categories" subtitle="Configure role categories." rows={[{id:1,name:'Engineering',jobs:32,status:'Active'},{id:2,name:'Design',jobs:14,status:'Active'}]} columns={['Name','Jobs','Status']}/>
  else if(role==='Admin'&&page==='reports') content=<Page title="Reports" subtitle="Hiring and workforce insights."><div className="metrics"><Metric label="Average time to hire" value="18 days" change="-3 days" tone="#126b5b"/><Metric label="Offer acceptance" value="91%" change="+4%" tone="#6b7fd7"/></div></Page>
  else if(role==='HR'&&page==='candidates') content=<DataTable title="Candidates" subtitle="Review and manage applicants." rows={candidates} columns={['Name','Role','Email','Stage','Score','Location']} action="+ Add candidate"/>
  else if(role==='HR'&&page==='interviews') content=<DataTable title="Interviews" subtitle="Upcoming interview schedule." rows={[{id:1,name:'Emma Thompson',role:'Senior Product Designer',date:'Nov 21, 10:00 AM',type:'Portfolio review',status:'Confirmed'},{id:2,name:'Liam Johnson',role:'Frontend Engineer',date:'Nov 22, 2:30 PM',type:'Technical',status:'Confirmed'}]} columns={['Name','Role','Date','Type','Status']} action="+ Schedule"/>
  else if(role==='HR'&&page==='offers') content=<DataTable title="Offers" subtitle="Track offer letters and decisions." rows={[{id:1,name:'Ava Rodriguez',role:'People Operations Manager',compensation:'$108,000',status:'Accepted'},{id:2,name:'Emma Thompson',role:'Senior Product Designer',compensation:'$138,000',status:'Pending'}]} columns={['Name','Role','Compensation','Status']} action="+ Create offer"/>
  else if(role==='HR'&&page==='reports') content=<Page title="Recruiting Reports" subtitle="Measure recruiting performance."><div className="metrics"><Metric label="Applicants" value="436" change="+21%" tone="#126b5b"/><Metric label="Interviews" value="128" change="+12%" tone="#6b7fd7"/><Metric label="Hires" value="32" change="+8%" tone="#b78345"/></div></Page>
  else if(page==='jobs'||page==='search') content=<JobsPage candidate={role==='Candidate'} savedJobIds={savedJobIds} appliedJobIds={applications.map(application=>application.jobId)} onToggleSave={toggleSavedJob} onApply={applyForJob} onFindJobs={()=>setPage('search')}/>
  else if(role==='Candidate'&&page==='applications') content=<DataTable title="My Applications" subtitle="Track your application status." rows={applications} columns={['Role','Company','Applied','Stage','Status']} action="Find jobs" onAction={()=>setPage('search')}/>
  else if(role==='Candidate'&&page==='saved') content=<JobsPage candidate savedOnly savedJobIds={savedJobIds} appliedJobIds={applications.map(application=>application.jobId)} onToggleSave={toggleSavedJob} onApply={applyForJob} onFindJobs={()=>setPage('search')}/>
  else if(role==='Candidate'&&page==='notifications') content=<Page title="Notifications" subtitle="Updates on your applications."><section className="panel notifications">{[['Application received','Emma applied for Senior Product Designer'],['Interview scheduled','Your interview is confirmed'],['Offer update','An offer is ready for review']].map(a=><div key={a[0]}><strong>{a[0]}</strong><p>{a[1]}</p></div>)}</section></Page>
  else if(page==='profile'||page==='settings'||role==='Admin'&&page==='settings') content=<SettingsPage role={role} user={user}/>
  else content=<Dashboard role={role}/>
  common.children=content
  return <Shell {...common}/>
}
