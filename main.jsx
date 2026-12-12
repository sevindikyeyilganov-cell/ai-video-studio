import React, {useState} from 'react';
import {createRoot} from 'react-dom/client';
import './style.css';

function App(){
  const [prompt,setPrompt]=useState('');
  const [style,setStyle]=useState('Cinematic');
  const [ratio,setRatio]=useState('16:9');
  const [duration,setDuration]=useState('5');
  const [status,setStatus]=useState('');
  const [video,setVideo]=useState('');
  const [busy,setBusy]=useState(false);

  async function generate(){
    if(!prompt.trim()) return setStatus('Avval video uchun tavsif yozing.');
    setBusy(true); setVideo(''); setStatus('Video yaratish so‘rovi yuborilmoqda…');
    try{
      const r=await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/predictions`,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({prompt,style,aspect_ratio:ratio,duration:Number(duration)})
      });
      const data=await r.json();
      if(!r.ok) throw new Error(data.error || 'So‘rov bajarilmadi');
      let id=data.id, result=data;
      for(let i=0;i<90;i++){
        await new Promise(res=>setTimeout(res,4000));
        const check=await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/predictions/${id}`);
        result=await check.json();
        setStatus(`Holat: ${result.status || 'processing'}`);
        if(result.status==='succeeded'){
          const out=result.output;
          setVideo(Array.isArray(out)?out[0]:out); break;
        }
        if(result.status==='failed' || result.status==='canceled') throw new Error(result.error || 'Video yaratilmadi');
      }
      if(!video && result.status!=='succeeded') setStatus('Jarayon uzoq davom etmoqda. Keyinroq qayta tekshiring.');
    }catch(e){setStatus(e.message)}
    finally{setBusy(false)}
  }
  return <main>
    <header><div className="logo">✦</div><div><b>AI VIDEO STUDIO</b><small>G‘oyangizni videoga aylantiring</small></div><span className="pill">BETA</span></header>
    <section className="hero"><p className="eyebrow">SUN’IY INTELLEKT BILAN IJOD</p><h1>Videoni <span>tasavvur qiling.</span><br/>Biz yaratamiz.</h1><p className="sub">Matn orqali qisqa AI videolar yarating. G‘oyangizni yozing va boshlang.</p></section>
    <section className="panel">
      <label>Video tavsifi</label><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Masalan: Quyosh botayotgan paytda tog‘lar orasidan uchib o‘tayotgan futuristik avtomobil..." rows="5"/>
      <div className="controls">
        <div><label>Uslub</label><select value={style} onChange={e=>setStyle(e.target.value)}>{['Cinematic','Realistic','Anime','3D Animation','Fantasy','Documentary'].map(x=><option>{x}</option>)}</select></div>
        <div><label>Format</label><select value={ratio} onChange={e=>setRatio(e.target.value)}><option>16:9</option><option>9:16</option><option>1:1</option></select></div>
        <div><label>Davomiylik</label><select value={duration} onChange={e=>setDuration(e.target.value)}><option value="5">5 soniya</option><option value="10">10 soniya</option></select></div>
      </div>
      <button onClick={generate} disabled={busy}>{busy?'Yaratilmoqda…':'✦  Video yaratish'}</button>
      {status && <p className="status">{status}</p>}
      {video && <video src={video} controls playsInline />}
    </section>
    <footer>AI Video Studio <span>•</span> Demo versiya</footer>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>);
