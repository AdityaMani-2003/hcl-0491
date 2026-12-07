import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const employee = '/v1/user/api', payroll = '/api/payroll';
const now = new Date();
const date = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
const number = (key, label, min = 1, max, value, step = 1) => ({key, label, min, max, value, step, type:'number'});
const id = (key = 'empId') => number(key, 'Employee ID');
const period = [number('month','Month',1,12,now.getMonth()+1),number('year','Year',2000,2100,now.getFullYear())];
const days = number('totalWorkingDays','Working days',1,31,22);
const text = (key,label,type='text',value) => ({key,label,type,value});
const names = ['Overview','Employees','Attendance','Compensation','Payroll'];
const marks = ['◈','◎','◷','₹','▤'];

const tasks = {
  Employees:[
    {title:'Find an employee', detail:'Look up a single personnel record by its employee ID.', action:'Find employee', fields:[id()], load:d=>request(employee+'/findbyid/'+d.empId)},
    {title:'Register an employee', detail:'Create a new personnel record in the attendance service.', action:'Create employee', fields:[id(),text('empName','Full name'),text('designation','Job title'),text('stack','Technology stack'),text('email','Work email','email'),text('password','Initial password','password')], load:d=>request(employee+'/addemp','POST',d)},
  ],
  Attendance:[
    {title:'Monthly attendance', detail:'Retrieve a monthly summary for one employee.', action:'View attendance', fields:[id(),...period], load:({empId,...d})=>request(employee+'/attendance/employee/'+empId+'/monthly?'+qs(d))},
    {title:'Record a workday', detail:'Log start and end times for an employee.', action:'Save workday', fields:[id(),text('attendancedate','Attendance date','date',date),text('inTime','Check-in','datetime-local',date+'T09:00'),text('outTime','Check-out','datetime-local',date+'T18:00'),text('comment','Comment','text','Present')], load:d=>{
      if(d.outTime<=d.inTime) throw new Error('Check-out must be after check-in.');
      const seconds=t=>t.length===16?t+':00':t;
      return request(employee+'/attendance/markattendance','POST',{employee:{empId:d.empId},attendancedate:d.attendancedate,inTime:seconds(d.inTime),outTime:seconds(d.outTime),comment:d.comment});
    }},
  ],
  Compensation:[
    {title:'Look up a salary structure', detail:'Review the amounts saved for an employee.', action:'View salary structure', fields:[id('employeeId')], load:d=>request(payroll+'/structure/'+d.employeeId)},
    {title:'Set up compensation', detail:'Enter monthly earnings and fixed deductions in INR.', action:'Save salary structure', fields:[id('employeeId'),...['basicSalary','hra','otherAllowance','pf','esi'].map((k,i)=>number(k,['Basic salary (INR)','HRA (INR)','Other allowance (INR)','PF (INR)','ESI (INR)'][i],0,undefined,i?0:undefined,.01))], load:d=>request(payroll+'/structure','POST',d)},
  ],
  Payroll:[
    {title:'Calculate from attendance', detail:'Use recorded attendance to calculate payroll for a month.', action:'Calculate payroll', fields:[id(),...period,days], load:d=>request(payroll+'/calculate-from-attendance?'+qs(d),'POST')},
    {title:'Calculate manually', detail:'Use an explicit count of present days.', action:'Calculate manually', fields:[id('employeeId'),...period,days,number('presentDays','Present days',0,31,0)], load:d=>{
      if(d.presentDays>d.totalWorkingDays) throw new Error('Present days cannot exceed working days.');
      return request(payroll+'/calculate?'+qs(d),'POST');
    }},
    {title:'Payroll history', detail:'Retrieve previous payroll records for one employee.', action:'View payroll history', fields:[id('employeeId')], load:d=>request(payroll+'/history/'+d.employeeId)},
  ],
};
const qs = d => new URLSearchParams(d);
const sensitive = /password|secret|token|trace|stacktrace/i;
const sanitize = value => Array.isArray(value) ? value.map(sanitize) : value && typeof value==='object' ? Object.fromEntries(Object.entries(value).filter(([k])=>!sensitive.test(k)).map(([k,v])=>[k,sanitize(v)])) : value;
async function request(url, method='GET', body) {
  const r=await fetch(url,{method,headers:{Accept:'application/json',...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(12000)});
  if(!r.ok) throw new Error(({400:'The service rejected the input. Check the details and try again.',401:'Sign in to continue.',403:'Your account does not have access.',404:'No matching record or endpoint was found.',409:'A conflicting record already exists.'})[r.status] || 'The service returned HTTP '+r.status+'.');
  const raw=await r.text();
  if(!raw) return null;
  if((r.headers.get('content-type') || '').includes('text/html')) throw new Error('The API is not reachable through the gateway.');
  try{return sanitize(JSON.parse(raw));}catch{return 'Request completed.';}
}
const titleCase=k=>k.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^./,c=>c.toUpperCase());
function Value({name,value}){
  if(value===null) return <span className="dim">—</span>;
  if(typeof value==='object') return <Data value={value}/>;
  const isMoney = /basicSalary|hra|allowance|^pf$|^esi$|grossSalary|netSalary|deduction/i.test(name);
  return <>{isMoney&&typeof value==='number'?money.format(value):String(value)}</>;
}
function Data({value}){
  if(Array.isArray(value)){
    if(!value.length)return <p className="dim">No records found.</p>;
    if(!value.every(v=>v && typeof v==='object' && !Array.isArray(v))) return <ul>{value.map((v,i)=><li key={i}><Value name="" value={v}/></li>)}</ul>;
    const keys=[...new Set(value.flatMap(Object.keys))];
    return <div className="scroll" tabIndex={0} aria-label="Records"><table><thead><tr>{keys.map(k=><th key={k}>{titleCase(k)}</th>)}</tr></thead><tbody>{value.map((row,i)=><tr key={i}>{keys.map(k=><td key={k}><Value name={k} value={row[k]??null}/></td>)}</tr>)}</tbody></table></div>;
  }
  if(value && typeof value==='object') return <dl>{Object.entries(value).map(([k,v])=><div key={k}><dt>{titleCase(k)}</dt><dd><Value name={k} value={v}/></dd></div>)}</dl>;
  return <p>{value ?? 'Request completed.'}</p>;
}
function Operation({task}){
  const [out,setOut]=useState({status:'idle'});
  async function submit(e){
    e.preventDefault();
    const form=e.currentTarget, data=new FormData(form);
    const d=Object.fromEntries(task.fields.map(f=>[f.key,f.type==='number'?Number(data.get(f.key)):String(data.get(f.key)).trim()]));
    if('password' in d) d.password=String(data.get('password'));
    setOut({status:'loading'});
    try {const value=await task.load(d);setOut({status:'done',value});if(form.elements.password)form.elements.password.value='';}
    catch(error){setOut({status:'error',message:error.name==='TimeoutError'||error instanceof TypeError?'Could not reach the service. Try again.':error.message});}
  }
  return <section className="card"><header><h2>{task.title}</h2><p>{task.detail}</p></header>
    <form onSubmit={submit}><fieldset disabled={out.status==='loading'}><div className="fields">{task.fields.map(f=><label key={f.key}>{f.label}<input required name={f.key} type={f.type} min={f.min} max={f.max} step={f.step} defaultValue={f.value} autoComplete={f.type==='password'?'new-password':undefined}/></label>)}</div>
    <button className="primary">{out.status==='loading'?'Working…':task.action}<span aria-hidden="true">↗</span></button></fieldset></form>
    <div aria-live="polite">{out.status==='error'&&<p className="feedback error" role="alert">{out.message}</p>}{out.status==='done'&&<div className="feedback"><strong>Result</strong><Data value={out.value}/></div>}</div>
  </section>;
}
function App(){
  const [page,setPage]=useState('Overview');
  const [connection,setConnection]=useState('Not checked');
  async function check(){
    setConnection('Checking…');
    try{await request(employee+'/');setConnection('Attendance endpoint reachable');}
    catch{setConnection('Could not verify the attendance endpoint');}
  }
  return <><a className="skip" href="#workspace">Skip to content</a>
    <aside><div className="brand"><span className="monogram" aria-hidden="true">S</span><div>Staffline<small>HR operations</small></div></div>
    <nav aria-label="Workspace sections">{names.map((name,i)=><button key={name} onClick={()=>setPage(name)} aria-current={name===page?'page':undefined}><span aria-hidden="true">{marks[i]}</span>{name}</button>)}</nav>
    <p className="sidebar-note">TRAINING WORKSPACE</p></aside>
    <main id="workspace"><div className="topline"><span>Workspace / {page}</span><span className="badge">HR workspace</span></div>
    {page==='Overview'?<><header className="hero"><span className="overline">PEOPLE OPERATIONS</span><h1>From attendance<br/>to payday.</h1><p>Manage employee records, log workdays, and process monthly payroll.</p><button className="primary" onClick={()=>setPage('Employees')}>Open employee workspace <span aria-hidden="true">↗</span></button></header>
    <div className="quick">{names.slice(1).map((name,i)=><button key={name} onClick={()=>setPage(name)}><span className="section-mark" aria-hidden="true">{marks[i+1]}</span><span>{name}</span><span aria-hidden="true">↗</span></button>)}</div>
    <section className="card connection"><div><h2>Service connection</h2><p aria-live="polite">{connection}</p></div><button className="secondary" disabled={connection==='Checking…'} onClick={check}>Check connection</button></section></>:<>
      <header className="page-heading"><span className="overline">PEOPLE OPERATIONS</span><h1>{page}</h1></header>
      <div key={page} className="operations">{tasks[page].map(task=><Operation task={task} key={task.title}/>)}</div>
    </>}
    <footer>Staffline / Human resources workspace</footer></main></>;
}
createRoot(document.getElementById('root')).render(<App/>);
