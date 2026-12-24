const MODEL = process.env.GEMINI_MODEL || "gemini-helium";
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";
const SYSTEM_INSTRUCTION = `You are NextGen AI, a friendly educational career-guidance assistant for school students in India. Help students explore Science, Commerce, Arts/Humanities and vocational options without deciding for them. Ask about interests, favourite subjects, strengths and learning preferences. Give practical, balanced next steps and encourage discussion with parents, teachers or a qualified career counsellor. Never guarantee admission, jobs, salaries or outcomes. Do not pressure students toward one stream. Keep replies clear, age-appropriate and concise. Reply in the student's preferred language when possible. Do not request sensitive personal information.`;

export default async (request) => {
 const headers = {"Content-Type":"application/json","Cache-Control":"no-store","Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"POST, OPTIONS"};
 if(request.method==="OPTIONS") return new Response(null,{status:204,headers});
 if(request.method!=="POST") return new Response(JSON.stringify({error:"Use POST to send a chat message."}),{status:405,headers});
 const apiKey=process.env.GEMINI_API_KEY;
 if(!apiKey) return new Response(JSON.stringify({error:"Gemini is not configured. Add GEMINI_API_KEY in Netlify environment variables."}),{status:503,headers});
 try {
  const body=await request.json();
  const message=String(body?.message||"").trim().slice(0,4000);
  if(!message) return new Response(JSON.stringify({error:"Please enter a message."}),{status:400,headers});
  const contents=[];
  for(const item of (Array.isArray(body?.history)?body.history.slice(-8):[])){
   const role=item?.role==="assistant"?"model":"user";
   const text=String(item?.content||"").trim().slice(0,4000);
   if(text) contents.push({role,parts:[{text}]});
  }
  const language=String(body?.language||"en").slice(0,12);
  const context=body?.quizContext?"\nQuiz context: "+JSON.stringify(body.quizContext).slice(0,1200):"";
  contents.push({role:"user",parts:[{text:"Preferred language code: "+language+"."+context+"\nStudent message: "+message}]});
  const url=API_BASE+encodeURIComponent(MODEL)+":generateContent?key="+encodeURIComponent(apiKey);
  const upstream=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({systemInstruction:{parts:[{text:SYSTEM_INSTRUCTION}]},contents,generationConfig:{temperature:0.7,maxOutputTokens:700,topP:0.9}})});
  const result=await upstream.json().catch(()=>({}));
  if(!upstream.ok){
   const detail=result?.error?.message||"Gemini request failed ("+upstream.status+").";
   const safe=(upstream.status===401||upstream.status===403)?"Gemini API access was rejected. Check the API key and permissions in Netlify.":upstream.status===404?'Gemini model "'+MODEL+'" was not found or is unavailable for this API. Check GEMINI_MODEL.':String(detail).slice(0,500);
   return new Response(JSON.stringify({error:safe}),{status:502,headers});
  }
  const reply=(result?.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("\n").trim();
  if(!reply) return new Response(JSON.stringify({error:"Gemini returned an empty response. Please try again."}),{status:502,headers});
  return new Response(JSON.stringify({reply}),{status:200,headers});
 } catch { return new Response(JSON.stringify({error:"The chatbot could not process that message. Please try again."}),{status:500,headers}); }
};
