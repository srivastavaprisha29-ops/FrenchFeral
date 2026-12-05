export const listeningPhrases=Object.freeze([
 {id:"cafe",fr:"Je voudrais un café, s'il vous plaît.",en:"I would like a coffee, please."},
 {id:"metro",fr:"Où est la station de métro ?",en:"Where is the metro station?"},
 {id:"campus",fr:"À quelle heure commence le cours ?",en:"What time does class start?"},
 {id:"library",fr:"Je cherche un livre sur l'histoire de Paris.",en:"I am looking for a book about the history of Paris."},
 {id:"directions",fr:"Est-ce que vous pouvez m'aider ?",en:"Can you help me?"}
]);
export function tokens(value){return String(value).normalize("NFC").toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];}
export function transcriptMatch(expected,actual){
 const a=tokens(expected),b=tokens(actual);
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(row[j]+1,next[j-1]+1,row[j-1]+Number(a[i-1]!==b[j-1]));row=next;}
 const edits=row[b.length];return {edits,exact:edits===0&&a.length>0,similarity:a.length?Math.max(0,Math.round(100*(1-edits/a.length))):0};
}
export function recognitionConstructor(win){return win.SpeechRecognition||win.webkitSpeechRecognition||null;}
