'use strict';
const matchEngine=(()=>{
const {questions,quickWeights,ABC}=typeof module!=='undefined'?require('./questions.js'):window.quizContent;
const related=[
 ['AH','BH','BG','CD','DEG','EF','FG'],['AB','CD','FG','GH','CE'],
 ['BD','BE','CG','EF','AH','AD'],['AB','AD','BC','CE','EF','FH','GH'],
 ['AH','BE','CF','CG','DF','DG'],['AB','CD','BE'],['AB','BC','CD','DE','EF'],
 ['AB','AE','CD','BE','AF'],['AD','BC','CF','BE'],['AB','BF','CD','DG','EF','BH','AH','EH'],
 ['AB','AC','BE','DF','CF'],['AE','BC','BF','DE'],
 ['AF','BC','BF','DE'],['AB','BC','CE','CD'],['AB','AC','DE','EF'],
 ['AB','AF','BF','CD','CE','DE'],['AC','AD','BF','CE'],['AB','CE','DG','EF']
];
function computeFit(c,i,v){
 const tags=c.traits[i];
 if(i===18)return tags.includes(v)?0:100;
 if(tags[0]===v)return 100;
 if(tags.includes(v))return 89;
 return related[i].some(g=>g.includes(v)&&[...tags].some(t=>g.includes(t)))?44:10;
}
const cache=new WeakMap();
function optionFit(c,i,v){
 let scores=cache.get(c);
 if(!scores){scores=Array.from({length:19},()=>Object.create(null));cache.set(c,scores)}
 return scores[i][v]??(scores[i][v]=computeFit(c,i,v))
}
function fit(c,i,pick){
 if(!pick)return 0;
 if(pick.length===1)return optionFit(c,i,pick);
 if(i===18)return [...pick].some(v=>c.traits[i].includes(v))?0:100;
 const a=optionFit(c,i,pick[0]),b=optionFit(c,i,pick[1]);
 if(i===6)return Math.max(a,b);
 if(a>=89&&b>=89)return 100;
 return Math.round((a+b)/2);
}
function weight(i,a){
 if(a.length===5)return quickWeights[i];
 const group=questions[i].group;
 return questions[i].weight*(group&&a[19]&&a[19].includes(group)?1.7:1);
}
function active(a){return a.map((v,i)=>i).filter(i=>a[i]&&i<19)}
function analyze(c,a){
 return active(a).map(i=>({i,q:questions[i],value:a[i],weight:weight(i,a),fit:fit(c,i,a[i]),direct:[...a[i]].filter(x=>optionFit(c,i,x)>=89).join('')}))
}
function shortlist(cities,a){
 const items=active(a).map(i=>[i,a[i],Math.round(10*weight(i,a))]);
 if(!items.length)return [];
 let scores=[];
 for(const c of cities){
  let points=0,hits=0;
  for(const [i,v,w] of items){
   const f=fit(c,i,v);
   points+=w*f;
   if(f===100)hits++;
  }
  scores.push({c,points,hits})
 }
 // Ties use the number of fully met answers, then the fixed catalogue order.
 scores.sort((x,y)=>y.points-x.points||y.hits-x.hits||x.c.id-y.c.id);
 return scores.slice(0,4)
}
function sample(c,n){
 const a=c.traits.slice(0,5).map(t=>t[0]);
 if(n===5)return a;
 for(let i=5;i<18;i++)a.push(c.traits[i].slice(0,1));
 a.push([...ABC].find(x=>!c.traits[18].includes(x))||'','A');
 return a
}
return {optionFit,fit,weight,active,analyze,shortlist,sample};
})();
if(typeof module!=='undefined')module.exports=matchEngine;
