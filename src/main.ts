// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 greepar
import { definePlugin } from '@clovernt/sdk';
import { BrowserWindow, screen } from 'electron';
import { readFileSync } from 'node:fs';
const playerWindows=new Set<BrowserWindow>();
export default definePlugin({
  onLoad(ctx) {
    ctx.bridge.handle('open-player', async (q: {chatType:number;peerUid:string;msgId:string;elementId:string;guildId?:string;peerUin?:string;root?:{msgId:string;peerUid:string;chatType:number;guildId?:string};visit?:Record<string,unknown>;file?:{fileName:string;fileUuid:string;fileBizId?:number;fileSha?:string}}) => {
      if (!q || !Number.isInteger(q.chatType) || !q.peerUid || !q.msgId || !q.elementId) throw new Error('视频消息信息不完整');
      let url:string;
      if(q.root&&!q.file){
        url=await ctx.nt.richMedia.getVideoPlayUrl({chatType:q.root.chatType,peerUid:q.root.peerUid,guildId:q.root.guildId||''},q.root.msgId,q.elementId);
      }else if(q.visit){
        const r=await ctx.nt.callWrapperService('getRichMediaService','getVideoPlayUrlInVisit',[q.visit]) as any;
        const urls=r?.urlResult;
        url=[...(urls?.domainUrl||[]),...(urls?.v4IpUrl||[]),...(urls?.v6IpUrl||[])].find((entry:any)=>/^https?:\/\//i.test(entry?.url))?.url;
        if(!url)throw new Error(`QQ 无法取得此聊天记录视频的地址（${r?.result ?? 'unknown'}: ${r?.errMsg || '地址不可用'}），请尝试 QQ 原生播放确认资源是否仍有效`);
      }else if(q.file){
        if(!/\.(mp4|mov|m4v|webm|ogv|ogg|mkv|avi)$/i.test(q.file.fileName)||!q.file.fileUuid)throw new Error('不是可播放的视频附件');
        if(q.chatType===2)url=await ctx.nt.file.getGroupFileUrl(q.peerUid,q.file.fileUuid,q.file.fileBizId || 0);
        else {if(!q.peerUin)throw new Error('缺少好友号码');url=await ctx.nt.file.getPrivateFileUrl(q.peerUin,q.file.fileUuid,q.file.fileSha || '');}
      }else url=await ctx.nt.richMedia.getVideoPlayUrl({chatType:q.chatType,peerUid:q.peerUid,guildId:q.guildId || ''},q.msgId,q.elementId);
      if (!/^https?:\/\//i.test(url)) throw new Error('没有可用的在线视频地址');
      const script=readFileSync(new URL('./player-window.js',import.meta.url),'utf8');
      const win=new BrowserWindow({width:960,height:740,minWidth:480,minHeight:320,title:'视频',backgroundColor:'#111111',titleBarStyle:process.platform==='darwin'?'hiddenInset':'default',...(process.platform==='darwin'?{trafficLightPosition:{x:12,y:12}}:{}),show:false,autoHideMenuBar:true,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true}});
      playerWindows.add(win);win.on('closed',()=>playerWindows.delete(win));
      win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
      win.webContents.on('will-navigate',e=>e.preventDefault());
      win.once('ready-to-show',()=>{if(!win.isDestroyed())win.show();});
      const html=`<!doctype html><html><head><meta charset="utf-8"><meta name="color-scheme" content="dark"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; media-src https: http:; style-src 'unsafe-inline'; script-src 'unsafe-inline';"><title>视频</title></head><body><div style="position:fixed;left:0;top:0;right:0;height:36px;background:#111111;-webkit-app-region:drag;z-index:2147483647"></div><script>window.__titleInset=${process.platform==='darwin'?36:0};window.__videoUrl=${JSON.stringify(url).replace(/</g,'\\u003c')};${script.replace(/<\/script/gi,'<\\/script')}</script></body></html>`;
      try {await win.loadURL('data:text/html;charset=utf-8,'+encodeURIComponent(html));}catch(err){win.destroy();throw err;}
      void win.webContents.executeJavaScript(`new Promise(resolve=>{const v=document.querySelector('video');if(v.videoWidth)return resolve({w:v.videoWidth,h:v.videoHeight});const timer=setTimeout(()=>resolve(null),8000);v.addEventListener('loadedmetadata',()=>{clearTimeout(timer);resolve({w:v.videoWidth,h:v.videoHeight});},{once:true});})`).then(dim=>{
        if(!dim?.w||!dim?.h||win.isDestroyed())return;
        const area=screen.getDisplayMatching(win.getBounds()).workAreaSize;
        const inset=process.platform==='darwin'?36:0;
        const width=Math.min(area.width*0.78,(area.height*0.82-inset)*dim.w/dim.h);
        win.setMinimumSize(Math.min(480,Math.round(width)),Math.min(320,Math.round(width*dim.h/dim.w+inset)));
        win.setContentSize(Math.round(width),Math.round(width*dim.h/dim.w+inset));
        win.center();
      }).catch(()=>{});
      return {ok:true};
    }, {exposure:'renderer'});
  },
  onUnload(){for(const win of playerWindows)if(!win.isDestroyed())win.destroy();playerWindows.clear();}
});
