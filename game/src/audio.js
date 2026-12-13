let ctx=null,muted=false;
export function toggleMute(){muted=!muted;return muted;}
export function beep(f=660,d=.12,type='sine',g=.05){
 if(muted)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();
 const o=ctx.createOscillator(),v=ctx.createGain();o.type=type;o.frequency.value=f;
 v.gain.setValueAtTime(g,ctx.currentTime);v.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+d);
 o.connect(v).connect(ctx.destination);o.start();o.stop(ctx.currentTime+d);}catch{}
}
export const sfx={cast:()=>beep(420,.18,'sine',.04),splash:()=>beep(210,.2,'triangle',.06),
 bite:()=>{beep(880,.1);setTimeout(()=>beep(1180,.14),90);},catch:()=>{[523,659,784,1046].forEach((f,i)=>setTimeout(()=>beep(f,.16),i*90));},
 snap:()=>beep(140,.3,'sawtooth',.05),buy:()=>{beep(784,.1);setTimeout(()=>beep(1046,.14),80);}};
