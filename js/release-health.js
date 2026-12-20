(function(global){
  'use strict';
  const PAGE_BOOT_STARTED_AT=Date.now();
  const VERSION_RE=/^\d+\.\d+\.\d+$/;
  const HASH_RE=/^[0-9a-f]{64}$/i;
  function cleanVersion(value){const v=String(value||'').trim();return VERSION_RE.test(v)?v:'';}
  function extractEntryVersion(html){const m=String(html||'').match(/<meta\s+name=["']ft-app-version["']\s+content=["']([^"']+)["']/i);return cleanVersion(m&&m[1]);}
  function validateMetadata(info,protocolVersion){
    if(!info||Number(info.protocolVersion)!==Number(protocolVersion)||!Array.isArray(info.shell)||!info.shell.length||info.shell.length>100||typeof info.entry!=='string')throw new Error('unsupported update metadata');
    const version=cleanVersion(info.version);if(!version)throw new Error('invalid version');
    if(info.integrityAlgorithm!=='SHA-256'||info.htmlNormalization!=='github-pages-v1')throw new Error('unsupported release integrity metadata');
    const optionalShell=info.optionalShell===undefined?[]:info.optionalShell;
    const optionalHashes=info.optionalHashes===undefined?{}:info.optionalHashes;
    if(!Array.isArray(optionalShell)||optionalShell.length>20||!optionalHashes||typeof optionalHashes!=='object'||Array.isArray(optionalHashes))throw new Error('invalid optional release assets');
    if(new Set(info.shell).size!==info.shell.length||!info.shell.includes(info.entry)||new Set(optionalShell).size!==optionalShell.length||optionalShell.some(path=>info.shell.includes(path)))throw new Error('invalid release shell');
    if(!info.hashes||typeof info.hashes!=='object'||Array.isArray(info.hashes)||Object.keys(info.hashes).length!==info.shell.length||Object.keys(optionalHashes).length!==optionalShell.length)throw new Error('incomplete release metadata');
    for(const path of info.shell){if(typeof info.hashes[path]!=='string'||!HASH_RE.test(info.hashes[path]))throw new Error('invalid release hash');}
    for(const path of optionalShell){if(typeof optionalHashes[path]!=='string'||!HASH_RE.test(optionalHashes[path]))throw new Error('invalid optional release hash');}
    return {...info,version,optionalShell,optionalHashes};
  }
  function consistency(metadataVersion,entryVersion){
    const metadata=cleanVersion(metadataVersion),entry=cleanVersion(entryVersion);
    if(!metadata||!entry)return {ok:false,reason:'missing-version',metadataVersion:metadata||null,entryVersion:entry||null};
    if(metadata!==entry)return {ok:false,reason:'version-mismatch',metadataVersion:metadata,entryVersion:entry};
    return {ok:true,reason:'ok',metadataVersion:metadata,entryVersion:entry};
  }
  async function fetchLiveEntryVersion(entry='./index.html',timeoutMs=7000){
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs);
    try{
      const url=new URL(entry,location.href);url.searchParams.set('__ft_probe',String(Date.now()));
      const response=await fetch(url.href,{cache:'no-store',signal:controller.signal,headers:{'X-Fasting-Tracker-Probe':'1'}});
      if(!response.ok)throw new Error('entry probe failed');
      const version=extractEntryVersion(await response.text());if(!version)throw new Error('entry version missing');
      return version;
    }finally{clearTimeout(timer);}
  }
  function confirmReleaseAfterStartupIntegrity(){
    const meta=document.querySelector('meta[name="ft-app-version"]');
    const version=cleanVersion(meta&&meta.content);
    if(!version||!('serviceWorker' in navigator))return;
    let attempts=0;
    const timer=setInterval(()=>{
      attempts++;
      let appMeta=null;
      try{appMeta=JSON.parse(localStorage.getItem('fastingTracker.appMeta')||'null');}catch{}
      const good=appMeta&&appMeta.lastKnownGood;
      if(good&&good.version===version&&good.reason==='startup-integrity'&&Date.parse(good.at)>=PAGE_BOOT_STARTED_AT){
        clearInterval(timer);
        navigator.serviceWorker.ready.then(reg=>{
          const worker=navigator.serviceWorker.controller||reg.active;
          if(!worker)return;
          const channel=new MessageChannel();
          channel.port1.onmessage=()=>{try{channel.port1.close();}catch{}};
          worker.postMessage({type:'CONFIRM_RELEASE',version,protocolVersion:1},[channel.port2]);
        }).catch(()=>{});
      }else if(attempts>=600){
        clearInterval(timer);
      }
    },500);
  }
  if(document.readyState==='complete')confirmReleaseAfterStartupIntegrity();
  else window.addEventListener('load',confirmReleaseAfterStartupIntegrity,{once:true});

  global.FTReleaseHealth=Object.freeze({cleanVersion,extractEntryVersion,validateMetadata,consistency,fetchLiveEntryVersion});
})(window);
