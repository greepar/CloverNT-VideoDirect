// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 greepar
document.documentElement.style.setProperty('--vd-inset', `${(window as any).__titleInset ?? 28}px`);
let closePlayer: (()=>void)|undefined;
  const style = document.createElement('style');
  style.textContent = `
.vd-mask{position:fixed;inset:0;z-index:2147483647;background:var(--overlay_mask_standard,#0006);backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;font-family:inherit}
.vd-panel{width:min(840px,90vw);overflow:hidden;border-radius:12px;background:var(--bg_top_light,#fff);color:var(--text_primary,#171717);border:1px solid var(--border_primary,#0001);box-shadow:0 20px 80px #0004;animation:vd-in .16s ease-out}
.vd-head{height:54px;display:flex;align-items:center;gap:10px;padding:0 18px;font-size:14px;font-weight:500}
.vd-badge{font-size:11px;font-weight:400;color:var(--brand_standard,#0099ff);background:var(--brand_bg,#0099ff12);border-radius:4px;padding:2px 6px}
.vd-head .vd-close{margin-left:auto}
.vd-panel button{border:0;font:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;background:transparent;color:inherit;border-radius:6px;height:30px;padding:0 8px;flex-shrink:0}
.vd-panel button:hover{background:var(--overlay_hover,#0000000d)}
.vd-panel button:focus-visible,.vd-panel input:focus-visible{outline:2px solid var(--brand_standard,#0099ff);outline-offset:2px}
.vd-panel button svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.vd-stage{background:#090909;display:flex;align-items:center;justify-content:center;min-height:180px}
.vd-stage video{display:block;width:100%;max-height:65vh;object-fit:contain}
.vd-foot{padding:12px 18px 10px}
.vd-controls{display:flex;align-items:center;gap:10px;height:32px}
.vd-time{font-size:12px;font-variant-numeric:tabular-nums;color:var(--text_secondary,#777);white-space:nowrap}
.vd-spacer{flex:1}
.vd-panel input[type=range]{accent-color:var(--brand_standard,#0099ff);cursor:pointer;height:3px;margin:0}
.vd-panel input[type=range]{-webkit-appearance:none;appearance:none;background:var(--fill_standard_secondary,#e9e9eb);border-radius:3px}
.vd-panel input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:10px;height:10px;border-radius:50%;background:var(--brand_standard,#0099ff);border:0}
.vd-seek{display:block;width:100%;margin-bottom:9px!important}
.vd-volume{width:64px}
.vd-status{min-height:16px;font-size:11px;color:var(--text_secondary,#888);display:flex;align-items:center;gap:8px;margin-top:5px}
.vd-status span{flex:1}
.vd-status button{font-size:12px;color:var(--brand_standard,#0099ff);height:24px}
.vd-panel [hidden]{display:none!important}
.vd-panel:fullscreen{width:100%;height:100%;border:0;border-radius:0;display:flex;flex-direction:column}
.vd-panel:fullscreen .vd-stage{flex:1;min-height:0}
.vd-panel:fullscreen video{max-height:calc(100vh - 160px);height:100%}
@keyframes vd-in{from{opacity:0;transform:translateY(6px) scale(.99)}to{opacity:1;transform:none}}
`;
  style.textContent += '\nhtml,body{margin:0;width:100%;height:100%;overflow:hidden;background:#111;color-scheme:dark;font-family:-apple-system,BlinkMacSystemFont,sans-serif}\n.vd-mask{background:#111;backdrop-filter:none}\n.vd-panel,.vd-panel:fullscreen{width:100%;height:100%;border:0;border-radius:0;box-shadow:none;animation:none;position:relative;background:#111;color:#fff;display:block}\n.vd-head{display:none}\n.vd-stage{position:absolute;inset:var(--vd-inset) 0 0;min-height:0}\n.vd-stage video,.vd-panel:fullscreen video{width:100%;height:100%;max-height:100%;object-fit:contain}\n.vd-panel:fullscreen .vd-stage{inset:0}.vd-panel:fullscreen .vd-foot{bottom:0}\n.vd-foot{position:absolute;bottom:18px;left:50%;transform:translateX(-50%);width:min(450px,calc(100% - 56px));padding:12px 16px 9px;background:#151515df;backdrop-filter:blur(16px);border:1px solid #ffffff15;border-radius:9px;transition:opacity .18s ease-out,transform .22s cubic-bezier(.2,.7,.2,1)}\n.vd-controls{height:28px;gap:8px}.vd-time{color:#ddd;font-size:11px}.vd-panel button{color:#eee;height:26px;padding:0 5px}.vd-panel button:hover{background:#ffffff18}\n.vd-panel input[type=range]{background:#ffffff50;height:3px}.vd-panel input[type=range]::-webkit-slider-thumb{background:#fff;width:8px;height:8px}\n.vd-seek{margin-bottom:7px!important}.vd-volume{width:48px}.vd-status{color:#ccc;margin:0;min-height:0}.vd-status span:empty{display:none}.vd-status:has(span:empty):has(button[hidden]){display:none}\n.vd-panel.vd-idle{cursor:default}.vd-idle .vd-foot{opacity:0;pointer-events:none;transform:translate(-50%,8px)}\n';
  document.head.append(style);
  function player() {
    closePlayer?.();
    const previousFocus=document.activeElement as HTMLElement | null;
    const backdrop=document.createElement('div');backdrop.className='vd-mask';
    const panel=document.createElement('div');panel.className='vd-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','视频播放');panel.tabIndex=-1;
    const icon=(path:string)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
    const makeButton=(title:string,path:string)=>{const b=document.createElement('button');b.title=title;b.setAttribute('aria-label',title);b.innerHTML=icon(path);return b;};
    const header=document.createElement('div');header.className='vd-head';
    const title=document.createElement('span');title.textContent='视频';
    const badge=document.createElement('span');badge.className='vd-badge';badge.textContent='在线播放';
    const exit=makeButton('关闭（Esc）','<path d="m7 7 10 10M17 7 7 17"/>');exit.className='vd-close';
    header.append(title,badge,exit);
    const stage=document.createElement('div');stage.className='vd-stage';
    const video=document.createElement('video');video.playsInline=true;video.preload='metadata';stage.append(video);
    const foot=document.createElement('div');foot.className='vd-foot';
    const seek=document.createElement('input');seek.type='range';seek.className='vd-seek';seek.min='0';seek.max='100';seek.step='0.1';seek.value='0';seek.disabled=true;seek.setAttribute('aria-label','播放进度');
    const controls=document.createElement('div');controls.className='vd-controls';
    const playPath='<path d="m9 5 11 7-11 7Z"/>';
    const pausePath='<path d="M9 5v14M16 5v14"/>';
    const toggle=makeButton('播放 / 暂停',playPath);
    const time=document.createElement('span');time.className='vd-time';time.textContent='00:00 / 00:00';
    const spacer=document.createElement('span');spacer.className='vd-spacer';
    const mute=makeButton('静音','<path d="M11 5 6 9H3v6h3l5 4ZM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>');
    const volume=document.createElement('input');volume.type='range';volume.className='vd-volume';volume.min='0';volume.max='1';volume.step='0.05';volume.value='1';volume.setAttribute('aria-label','音量');
    const fullscreen=makeButton('全屏','<path d="M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5"/>');
    controls.append(toggle,time,spacer,mute,volume,fullscreen);
    const statusRow=document.createElement('div');statusRow.className='vd-status';
    const status=document.createElement('span');status.textContent='正在加载视频…';status.setAttribute('role','status');
    const retry=document.createElement('button');retry.textContent='重新加载';retry.hidden=true;statusRow.append(status,retry);
    foot.append(seek,controls,statusRow);panel.append(header,stage,foot);backdrop.append(panel);document.body.append(backdrop);panel.focus();
    const fmt=(n:number)=>{n=Number.isFinite(n)?Math.floor(n):0;return `${Math.floor(n/60).toString().padStart(2,'0')}:${(n%60).toString().padStart(2,'0')}`;};
    const sync=()=>{const d=video.duration;seek.disabled=!Number.isFinite(d)||d<=0;seek.max=String(Number.isFinite(d)?d:100);seek.value=String(video.currentTime);time.textContent=`${fmt(video.currentTime)} / ${fmt(d)}`;const state=video.paused?'paused':'playing';if(toggle.dataset.state!==state){toggle.dataset.state=state;toggle.innerHTML=icon(video.paused?playPath:pausePath);}};
    const togglePlay=()=>{if(video.paused)void video.play().catch(()=>{status.textContent='请重试播放';});else video.pause();};
    const speedHint=document.createElement('div');
    speedHint.textContent='▶▶ 2 倍速播放';speedHint.hidden=true;
    speedHint.style.cssText='position:absolute;top:56px;left:50%;transform:translateX(-50%);padding:7px 14px;border-radius:16px;background:#0009;color:#fff;font-size:13px;pointer-events:none;z-index:2';
    panel.append(speedHint);
    let pressTimer:ReturnType<typeof setTimeout>|undefined;
    let heldPointer:number|undefined;
    let boosted=false,suppressClick=false,previousRate=1;
    const releaseSpeed=()=>{
      clearTimeout(pressTimer);pressTimer=undefined;
      if(boosted){video.playbackRate=previousRate;boosted=false;}
      speedHint.hidden=true;
      if(heldPointer!==undefined&&video.hasPointerCapture(heldPointer))video.releasePointerCapture(heldPointer);
      heldPointer=undefined;
    };
    video.addEventListener('pointerdown',e=>{
      if(e.button!==0||heldPointer!==undefined)return;
      heldPointer=e.pointerId;suppressClick=false;
      video.setPointerCapture(e.pointerId);
      pressTimer=setTimeout(()=>{
        if(video.paused||video.ended)return;
        previousRate=video.playbackRate;video.playbackRate=2;boosted=true;suppressClick=true;speedHint.hidden=false;
      },300);
    });
    video.addEventListener('pointerup',releaseSpeed);
    video.addEventListener('pointercancel',()=>{suppressClick=true;releaseSpeed();});
    video.addEventListener('lostpointercapture',releaseSpeed);
    window.addEventListener('blur',releaseSpeed);
    window.addEventListener('beforeunload',releaseSpeed);
    video.addEventListener('pause',releaseSpeed);video.addEventListener('ended',releaseSpeed);
    toggle.onclick=togglePlay;
    video.onclick=()=>{if(suppressClick){suppressClick=false;return;}togglePlay();};
    video.ontimeupdate=sync;video.onloadedmetadata=sync;video.onplay=sync;video.onpause=sync;video.onended=sync;
    video.onwaiting=()=>{status.textContent='正在缓冲…';};video.onplaying=()=>{status.textContent='';};
    seek.oninput=()=>{video.currentTime=Number(seek.value);sync();};
    volume.oninput=()=>{video.volume=Number(volume.value);video.muted=false;mute.style.opacity='1';};
    mute.onclick=()=>{video.muted=!video.muted;mute.style.opacity=video.muted?'0.4':'1';mute.setAttribute('aria-label',video.muted?'取消静音':'静音');};
    fullscreen.onclick=()=>{void (document.fullscreenElement?document.exitFullscreen():panel.requestFullscreen()).catch(()=>{status.textContent='无法进入全屏';});};
    const close=()=>{releaseSpeed();if(document.fullscreenElement===panel)void document.exitFullscreen();video.pause();video.removeAttribute('src');video.load();backdrop.remove();document.removeEventListener('keydown',key,true);if(closePlayer===close)closePlayer=undefined;previousFocus?.focus();window.close();};
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape' && document.fullscreenElement){return;}if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}else if((e.key==='ArrowLeft'||e.key==='ArrowRight') && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLElement&&e.target.isContentEditable)){if(Number.isFinite(video.duration)){e.preventDefault();e.stopPropagation();video.currentTime=Math.max(0,Math.min(video.duration,video.currentTime+(e.key==='ArrowRight'?5:-5)));sync();}}else if(e.key===' ' && !(e.target instanceof HTMLInputElement)){e.preventDefault();togglePlay();}else if(e.key==='Tab'){const focusable=[...panel.querySelectorAll<HTMLElement>('button:not([hidden]),input:not([disabled])')];const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===panel)){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};
    closePlayer=close;exit.onclick=close;backdrop.onclick=e=>{if(e.target===backdrop)close();};document.addEventListener('keydown',key,true);
    // Match QQ image-viewer: compact playback row above the view tools.
    const current=document.createElement('span');current.className='vd-clock';
    const total=document.createElement('span');total.className='vd-clock';
    const topRow=document.createElement('div');topRow.className='vd-playback';
    topRow.append(toggle,current,seek,total,mute);
    topRow.append(fullscreen);
    foot.replaceChildren(topRow,statusRow);
    const clock=()=>{current.textContent=fmt(video.currentTime);total.textContent=fmt(video.duration);};
    video.addEventListener('timeupdate',clock);video.addEventListener('loadedmetadata',clock);clock();
    // The volume slider appears only while the speaker control is hovered.
    const voice=document.createElement('div');voice.className='vd-voice';mute.replaceWith(voice);voice.append(mute,volume);
    style.textContent+=`
.vd-foot{box-sizing:border-box;width:450px;max-width:calc(100% - 32px);bottom:0;padding:8px 30px 10px;background:rgba(20,20,20,.58);border:0;border-radius:8px 8px 0 0;backdrop-filter:blur(12px)}
.vd-playback{height:32px;display:flex;align-items:center;gap:8px}
.vd-foot{padding:8px 16px;border-radius:8px;bottom:12px}
.vd-playback .vd-seek{display:block;flex:1;min-width:30px;width:auto;margin:0 8px!important;height:4px}
.vd-clock{font-size:10px;line-height:12px;min-width:27px;font-variant-numeric:tabular-nums;color:#fff}
.vd-panel button{width:32px;height:32px;padding:0;border-radius:4px}
.vd-playback button svg{width:16px;height:16px}
.vd-tools{display:flex;align-items:center;justify-content:space-between;height:40px;margin-top:4px}
.vd-tools button svg{width:22px;height:22px}.vd-tools .vd-scale{width:50px;font-size:14px;font-weight:500;color:#bbb}
.vd-voice{position:relative;display:flex;width:32px;height:32px;align-items:center;justify-content:center}
.vd-voice .vd-volume{display:none;position:absolute;bottom:44px;right:-15px;width:64px;transform:rotate(-90deg);transform-origin:center;background:#777}
.vd-voice:hover .vd-volume,.vd-voice:focus-within .vd-volume{display:block}
.vd-stage{overflow:hidden}.vd-stage video{transition:transform .12s ease}
.vd-status{font-size:11px;padding-top:0}.vd-status:has(span:not(:empty)){padding-top:4px}
`;
    let hideTimer: ReturnType<typeof setTimeout>;
    const hide=()=>{clearTimeout(hideTimer);panel.classList.add('vd-idle');};
    const reveal=()=>{clearTimeout(hideTimer);panel.classList.remove('vd-idle');};
    const overVideo=(e:PointerEvent)=>{const r=stage.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;};
    stage.addEventListener('pointerenter',reveal);
    panel.addEventListener('pointermove',e=>{if(overVideo(e))reveal();else hide();});
    panel.addEventListener('pointerleave',hide);
    document.documentElement.addEventListener('pointerleave',hide);
    window.addEventListener('blur',hide);
    foot.addEventListener('focusin',reveal);
    foot.addEventListener('focusout',()=>{if(!foot.contains(document.activeElement))hide();});
    document.addEventListener('fullscreenchange',hide);
    hide();
    window.addEventListener('beforeunload',()=>clearTimeout(hideTimer));
    return {video,status,retry,alive:()=>backdrop.isConnected};
  }

const p=player();
p.video.src=(window as any).__videoUrl;
p.status.textContent='正在加载视频…';
p.video.onerror=()=>{p.status.textContent='视频加载失败，请关闭窗口后重新打开';};
p.retry.hidden=true;
void p.video.play().catch(()=>{p.status.textContent='点击播放按钮开始播放';});
