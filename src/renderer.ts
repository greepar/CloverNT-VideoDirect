// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 greepar
import { bridge } from 'clover:renderer';

export default function init() {
  const rpc = bridge.plugin('VideoDirect');
  let disposed = false;
  const opening = new Set<string>();
  const lastClick = new Map<string,number>();
  const buttons = new Set<HTMLButtonElement>();
  const isVideoFile=(e:any)=>!!e?.fileElement && /\.(mp4|mov|m4v|webm|ogv|ogg|mkv|avi)$/i.test(e.fileElement.fileName || '');
  function record(el: Element): any {
    for (let node: any = el; node; node = node.parentElement) {
      for (let c = node.__vueParentComponent; c; c = c.parent) {
        const msg = c.props?.msgRecord;
        if (msg?.msgId && msg.elements?.some((e:any)=>e.videoElement || isVideoFile(e))) return msg;
      }
    }
  }
  async function play(el: Element) {
    const msg=record(el);if(!msg)return;
    const key=String(msg.msgId);
    if(opening.has(key)||Date.now()-(lastClick.get(key)||0)<700)return;
    opening.add(key);lastClick.set(key,Date.now());
    const b=el.querySelector<HTMLButtonElement>('[data-video-direct]');

    if(b){b.disabled=true;b.textContent='正在打开…';}
    try{
      let elementId='';
      for(let c=(el as any).__vueParentComponent;c;c=c.parent){const e=c.props?.msgElement;if(e?.videoElement || isVideoFile(e)){elementId=e.elementId;break;}}
      elementId ||= el.getAttribute('element-id') || msg.elements.find((e:any)=>e.videoElement || isVideoFile(e))?.elementId;
      let root;
      for(let c=(el as any).__vueParentComponent;c;c=c.parent){const r=c.props?.rootMsg;if(r?.msgId&&r?.peerUid){root={msgId:String(r.msgId),peerUid:String(r.peerUid),chatType:Number(r.chatType),guildId:String(r.guildId||'')};break;}}
      const selected=msg.elements.find((e:any)=>e.elementId===elementId);
      const visit=location.hash.startsWith('#/forward/')&&selected?.videoElement?JSON.parse(JSON.stringify({downloadType:2,thumbSize:0,msgId:msg.msgId,msgRandom:msg.msgRandom,msgSeq:msg.msgSeq,msgTime:msg.msgTime,chatType:msg.chatType,senderUid:msg.senderUid,peerUid:msg.peerUid,guildId:msg.guildId,elem:selected,useHttps:true,triggerType:0})):undefined;
      const rawFile=msg.elements.find((e:any)=>e.elementId===elementId)?.fileElement;
      const file=rawFile?{fileName:String(rawFile.fileName||''),fileUuid:String(rawFile.fileUuid||''),fileBizId:Number(rawFile.fileBizId)||0,fileSha:String(rawFile.fileSha||'')}:undefined;
      await rpc.call('open-player',{chatType:msg.chatType,peerUid:msg.peerUid,guildId:msg.guildId,peerUin:msg.peerUin,msgId:msg.msgId,elementId,file,visit,root});
    }catch(err){if(b){b.title=String(err);b.textContent='播放失败（悬停查看原因）';}console.error('[VideoDirect]',err);}
    finally{opening.delete(key);if(b){b.disabled=false;if(b.textContent==='正在打开…')b.textContent='▶ 直链播放';}}
  }
  const click=(e:MouseEvent)=>{
    const b=(e.target as Element)?.closest?.('[data-video-direct]');
    if(!b)return;
    e.preventDefault();e.stopImmediatePropagation();
    const el=b.closest('.video-element,.file-element');if(el)void play(el);
  };
  const scan=()=>{
    for(const b of buttons)if(!b.isConnected)buttons.delete(b);
    document.querySelectorAll<HTMLElement>('.video-element,.file-element').forEach(el=>{
      if(el.querySelector('[data-video-direct]'))return;
      if(el.matches('.file-element')){const msg=record(el);const id=el.getAttribute('element-id');if(!msg?.elements?.some((e:any)=>isVideoFile(e)&&(!id||e.elementId===id)))return;}
      const b=document.createElement('button');b.dataset.videoDirect='1';b.textContent='▶ 直链播放';b.title='在线播放，无需先下载完整视频';
      b.style.cssText='position:absolute;left:8px;bottom:8px;z-index:20;border:1px solid #ffffff55;border-radius:14px;background:#000b;color:white;padding:6px 12px;font-size:12px;cursor:pointer;';
      if(el.matches('.file-element')){b.style.left='auto';b.style.right='8px';b.style.background='rgba(0,0,0,.32)';b.style.borderColor='rgba(255,255,255,.22)';b.style.backdropFilter='blur(6px)';}
      b.onpointerdown=e=>{e.preventDefault();e.stopImmediatePropagation();void play(el);};
      b.onclick=e=>{e.preventDefault();e.stopImmediatePropagation();void play(el);};
      el.append(b);buttons.add(b);
    });
  };
  let pending=false;
  const observer=new MutationObserver(()=>{if(!pending){pending=true;queueMicrotask(()=>{pending=false;if(!disposed)scan();});}});
  observer.observe(document.body,{childList:true,subtree:true});
  window.addEventListener('pointerdown',click,true);window.addEventListener('click',click,true);scan();
  return ()=>{disposed=true;observer.disconnect();window.removeEventListener('pointerdown',click,true);window.removeEventListener('click',click,true);buttons.forEach(b=>b.remove());buttons.clear();};
}
