export function parseUnits(raw:string,expected:number){
  if(!Number.isInteger(expected)||expected<1||expected>5000)throw Error("Use 1–5,000 units per building.");
  if(raw.length>180000)throw Error("Use a smaller one-column CSV.");
  const rows=raw.replace(/^\uFEFF/,"").split(/\r\n?|\n/).map(line=>line.trim().replace(/^"([^"]*)"$/,"$1").trim()).filter(Boolean);
  if(/^(unit|suite|unit[ _-]?(number|no|#)|suite[ _-]?number)$/i.test(rows[0]||""))rows.shift();
  const seen=new Set<string>();
  for(const [i,row] of rows.entries()){
    if(!/^[a-zA-Z0-9][a-zA-Z0-9.-]{0,23}$/.test(row))throw Error("Check entry "+(i+1)+". Use one unit per line, with letters, numbers, dots or hyphens only.");
    if(seen.has(row.toUpperCase()))throw Error("Duplicate unit "+row+". Each unit must appear once.");
    seen.add(row.toUpperCase());
  }
  if(rows.length!==expected)throw Error(rows.length+" of "+expected+" units. Match the building total before continuing.");
  return rows;
}
export function consecutive(first:string,count:number){
  if(!/^\d{1,8}$/.test(first)||count<1||count>5000)return "";
  return Array.from({length:count},(_,i)=>String(Number(first)+i).padStart(first.length,"0")).join("\n");
}
