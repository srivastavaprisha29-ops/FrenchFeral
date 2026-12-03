import {lessons} from "./content.mjs";
import {advancedUnits} from "./advanced.mjs";
import {scenarios} from "./immersion.mjs";
export function pathway(data){
 const results=data.extended?.results??{};
 const levels=[1,2,3].map(n=>{const pool=lessons.filter(l=>l.level===n);return {level:n,passed:pool.filter(l=>data.mastery?.[l.id]===2).length,total:pool.length,required:Math.ceil(pool.length*.8)};});
 const placement=results["placement.diagnostic"]?.score;
 const recommended=[25,50,75,100].includes(placement)?placement/25:1;
 let earned=1;for(const l of levels){if(l.passed<l.required)break;earned=l.level+1;}
 const advancedPassed=advancedUnits.filter(u=>results["reading."+u.id]?.score===100).length;
 const b2Scenes=scenarios.filter(s=>s.level==="B2");
 const immersionPassed=b2Scenes.filter(s=>results["immersion."+s.id]?.score>=75).length;
 return {levels,recommended,earned,active:Math.max(earned,recommended),advancedPassed,advancedTotal:advancedUnits.length,immersionPassed,immersionTotal:b2Scenes.length,b2PracticeComplete:advancedPassed===advancedUnits.length&&immersionPassed===b2Scenes.length};
}
