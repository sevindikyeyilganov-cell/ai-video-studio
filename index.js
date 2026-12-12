import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import Replicate from 'replicate';
dotenv.config();
const app=express();
app.use(express.json({limit:'1mb'}));
app.use(cors({origin:process.env.CLIENT_ORIGIN?.split(',') || true}));
const replicate=new Replicate({auth:process.env.REPLICATE_API_TOKEN});
const model=process.env.REPLICATE_MODEL || 'prunaai/p-video';

app.post('/api/predictions',async(req,res)=>{
  try{
    if(!process.env.REPLICATE_API_TOKEN) return res.status(500).json({error:'Serverda Replicate API token sozlanmagan.'});
    const {prompt,style='Cinematic',aspect_ratio='16:9',duration=5}=req.body;
    if(!prompt) return res.status(400).json({error:'Prompt kiritilishi kerak.'});
    // Confirm the selected model's current input schema on Replicate before production use.
    const prediction=await replicate.predictions.create({version:undefined, input:{prompt:`${prompt}. Style: ${style}. Aspect ratio: ${aspect_ratio}. Duration: ${duration} seconds.`}});
    res.json(prediction);
  }catch(e){res.status(500).json({error:e.message})}
});
app.get('/api/predictions/:id',async(req,res)=>{
  try{const prediction=await replicate.predictions.get(req.params.id);res.json(prediction)}
  catch(e){res.status(500).json({error:e.message})}
});
app.get('/health',(_,res)=>res.json({ok:true}));
const port=process.env.PORT||3001;
app.listen(port,()=>console.log(`AI Video Studio API listening on ${port}`));
