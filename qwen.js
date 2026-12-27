
/* Standalone optional generation worker. No API key is used. */
let pipe,Streamer;
self.onmessage=async({data})=>{
 try {
   if(!pipe){
     const {pipeline,env,TextStreamer}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.3');
     Streamer=TextStreamer;env.allowLocalModels=false;
     env.backends.onnx.wasm.numThreads=1;
     pipe=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{
       dtype:'q8',device:'wasm',progress_callback:p=>{
         if(p.status==='progress'&&p.total>15000000)self.postMessage({status:`模型载入中 · ${Math.floor(p.progress)}%`});
       }
     });
   }
   self.postMessage({status:'正在本机生成解读，较慢的设备需要几分钟…'});
   const messages=[{role:'system',content:'你是一位温和的中文生活教练，给出简单、具体、切合问题的日常建议，不预测未来，不提供医疗、投资或法律判断。'},
     {role:'user',content:data.request}];
   const offTopic=/玩家|牌局|游戏币|牌型|胜率|卡牌|筹码|虚拟货币|金币|扑克牌|用户的问题是|作为一个AI|您的问题是|用户希望|以下是|用户想要|\b(?:user|assistant|system)\b/i;
   let running='';
   const stream=Streamer?new Streamer(pipe.tokenizer,{
     skip_prompt:true,skip_special_tokens:true,
     callback_function:snippet=>{
       running+=snippet;
       if(running.trim().length>=10&&!offTopic.test(running))self.postMessage({status:running.trim()+' ▍'});
     }
   }):undefined;
   const out=await pipe(messages,{max_new_tokens:104,do_sample:false,repetition_penalty:1.11,streamer:stream});
   const response=out[0]?.generated_text;
   const text=Array.isArray(response)?response.at(-1)?.content:response;
   if(!text?.trim())throw new Error('no text');
   if(offTopic.test(text)||!/[一-龥]{3}/.test(text)){self.postMessage({unrelated:true});return}
   let final=text.trim(),end=Math.max(...['。','！','？'].map(s=>final.lastIndexOf(s)));
   if(end>12&&end<final.length-2)final=final.slice(0,end+1);
   self.postMessage({text:final});
 } catch{self.postMessage({error:true})}
};

