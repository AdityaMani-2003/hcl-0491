const employees=new Map([[101,{empId:101,empName:'Avery Demo',designation:'Software Engineer',stack:'Java',email:'avery@example.invalid'}]]);
const compensation=new Map([[101,{employeeId:101,basicSalary:45000,hra:12000,otherAllowance:3000,pf:1800,esi:0}]]);
const records=new Map(), history=new Map();
const missing=()=>{throw new Error('No demo record found. Try employee ID 101.');};
const period=(id,m,y)=>[id,m,y].join('/');
const get=(map,key)=>map.get(key)??missing();
export async function demoRequest(path,method='GET',body){
 const url=new URL(path,'https://staffline.invalid'), p=url.pathname, n=Number(p.split('/').at(-1));
 const q=key=>Number(url.searchParams.get(key));
 if(p==='/v1/user/api/')return {mode:'Local demo'};
 if(p.endsWith('/addemp')&&method==='POST'){
   if(employees.has(body.empId))throw new Error('That employee ID already exists.');
   const record={empId:body.empId,empName:body.empName,designation:body.designation,stack:body.stack,email:body.email};employees.set(record.empId,record);return record;
 }
 if(p.includes('/findbyid/'))return get(employees,n);
 if(p.endsWith('/markattendance')&&method==='POST'){
   const id=body.employee.empId;get(employees,id);
   const [year,month]=body.attendancedate.split('-').map(Number),key=period(id,month,year);
   const set=records.get(key)??new Set();
   if(set.has(body.attendancedate))throw new Error('A workday is already recorded for that date.');
   set.add(body.attendancedate);records.set(key,set);return {employeeId:id,attendanceDate:body.attendancedate,status:'Recorded in this demo'};
 }
 if(p.endsWith('/monthly')){
   const id=Number(p.split('/').at(-2));get(employees,id);
   const month=q('month'),year=q('year');return {empId:id,empName:get(employees,id).empName,designation:get(employees,id).designation,month,year,presentDays:records.get(period(id,month,year))?.size??(id===101?19:0)};
 }
 if(p.endsWith('/structure')&&method==='POST'){get(employees,body.employeeId);compensation.set(body.employeeId,body);return body;}
 if(p.includes('/structure/'))return get(compensation,n);
 if(p.includes('/history/')){get(employees,n);return history.get(n)??[];}
 if(p.endsWith('/calculate')||p.endsWith('/calculate-from-attendance')){
   const id=q('employeeId')||q('empId'), month=q('month'), year=q('year'), totalWorkingDays=q('totalWorkingDays');
   const s=get(compensation,id), list=history.get(id)??[];
   if(list.some(x=>x.month===month&&x.year===year))throw new Error('Payroll for that month was already calculated.');
   const presentDays=p.endsWith('/calculate')?q('presentDays'):(records.get(period(id,month,year))?.size??(id===101?Math.min(19,totalWorkingDays):0));
   if(!totalWorkingDays||presentDays>totalWorkingDays)throw new Error('Check the working-day and present-day counts.');
   const grossSalary=s.basicSalary+s.hra+s.otherAllowance, absentDeduction=Math.round(grossSalary*(1-presentDays/totalWorkingDays)*100)/100;
   const totalDeductions=s.pf+s.esi+absentDeduction, netSalary=Math.round((grossSalary-totalDeductions)*100)/100;
   if(netSalary<0)throw new Error('Deductions exceed gross salary.');
   const row={employeeId:id,month,year,totalWorkingDays,presentDays,absentDays:totalWorkingDays-presentDays,grossSalary,absentDeduction,pf:s.pf,esi:s.esi,totalDeductions,netSalary};
   history.set(id,[row,...list]);return row;
 }
 return missing();
}
