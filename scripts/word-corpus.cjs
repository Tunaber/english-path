/* Course text only: exclude identifiers, metadata and implementation details. */
const {lessons,questions}=require('../course.js');
const practice=require('../practice.js').questions;
const skip=new Set(['id','lessonId','block','type','level','questionIds','icon','color']);
function texts(value,out=[]){
  if(typeof value==='string')out.push(value);
  else if(Array.isArray(value))value.forEach(v=>texts(v,out));
  else if(value&&typeof value==='object')for(const [key,v] of Object.entries(value))if(!skip.has(key))texts(v,out);
  return out;
}
const counts={};
for(const text of texts([lessons,questions,practice]))for(const m of text.matchAll(/[\p{L}\p{N}_]+(?:['’][\p{L}\p{N}_]+)*(?:-[\p{L}\p{N}_]+)*/gu)){
  if(!/^[A-Za-z]+(?:['’][A-Za-z]+)*(?:-[A-Za-z]+)*$/.test(m[0]))continue;
  const word=m[0].toLowerCase().replace(/’/g,"'");counts[word]=(counts[word]||0)+1;
}
module.exports=counts;
if(require.main===module)console.log(JSON.stringify(counts,null,2));
