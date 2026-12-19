export const features=[
  ["work_orders","Work orders"],["inbox","Team inbox"],["amenities","Amenities"],
  ["unit_turnovers","Turnovers"],["inspections","Inspections"],["parking","Parking & lockers"],
  ["vendors","Vendors"],["compliance_records","Compliance"],["insights","Insights"],
  ["triage","Call triage"],["access","Visitor log"],["finance","CAD ledger"]
];
export const bundled=(plan:string)=>{
  if(plan==="Lya Voice")return ["work_orders","triage"];
  if(plan==="Lya"||plan==="Lya Assist")return ["work_orders","inbox","triage"];
  if(plan==="Lya Pro")return ["work_orders","inbox","triage","amenities","vendors","insights"];
  if(plan==="Vilar OS")return features.map(([key])=>key);
  const n=["Core","Essential","Professional","Professional Plus","Complete","Enterprise"].indexOf(plan);
  return features.slice(0,[3,6,9,11,12,12][n]||1).map(([key])=>key);
};
export type Person={id:string;name:string;email:string;kind:"resident"|"staff";unit:string;modules:string[];status:string};
export type Directory={units:string[];modules:string[];people:Person[]};
export function residentRows(raw:string,units:string[],others:Person[]){
  const lines=raw.replace(/^\uFEFF/,"").trim().split(/\r\n?|\n/).filter(l=>l.trim());
  const known=new Set(units),emails=new Set(others.map(p=>p.email.toLowerCase()));
  if(!lines.length||lines.length>501)throw Error("Import 1–500 residents at a time.");
  function fields(line:string){
    const row:string[]=[];
    let part="",quoted=false;
    for(let i=0;i<line.length;i++){
      const c=line[i];
      if(c==='"'){
        if(quoted&&line[i+1]==='"'){part+='"';i++}
        else quoted=!quoted;
      }else if(c===","&&!quoted){row.push(part.trim());part=""}
      else part+=c;
    }
    if(quoted)throw Error("Check quotation marks. Each person needs a single line.");
    return [...row,part.trim()];
  }
  const head=fields(lines[0]).map(v=>v.toLowerCase().replace(/[ _-]/g,"").replace("unitnumber","unit").replace("fullname","name"));
  if(head.length!==3||!["unit","name","email"].every(x=>head.includes(x)))throw Error("Use the three headers Unit, Name and Email.");
  if(lines.length<2)throw Error("Add a resident below the header.");
  return lines.slice(1).map((line,i)=>{
    const values=fields(line),unit=values[head.indexOf("unit")],name=values[head.indexOf("name")],email=values[head.indexOf("email")]?.toLowerCase();
    const row="Row "+(i+2)+" · ";
    if(values.length!==3||!name||name.length>100||!email||email.length>254||!/^[a-z0-9._+-]+@[a-z0-9.-]+[.][a-z]+$/.test(email))throw Error(row+"check name and email.");
    if(!known.has(unit))throw Error(row+"unknown unit. Preserve leading zeros.");
    if(emails.has(email))throw Error(row+"duplicate email.");
    emails.add(email);
    return {unit,name,email,kind:"resident" as const,modules:["work_orders","inbox","amenities","access"]};
  });
}
