// SPDX-License-Identifier: MIT
// Window-relative tab switcher for Sine.
"use strict";
(() => {
  const MOD_PREF="zen.windowTabSwitcher.enabled";
  const STOCK_PREF="browser.ctrlTab.sortByRecentlyUsed";
  const A11Y_PREF="browser.ctrlTab.disallowForScreenReaders";
  const OWNER=Symbol.for("timamz.zenWindowTabSwitcher.stop");
  const enabled=()=>Services.prefs.getBoolPref(MOD_PREF,true)&&Services.prefs.getBoolPref(STOCK_PREF,true)&&!Services.prefs.getBoolPref(A11Y_PREF,false);
  function install(win) {
    if (!enabled()) return;
    if (win.location.href !== "chrome://browser/content/browser.xhtml") return;
    const c=win.ctrlTab, g=win.gBrowser, d=win.document;
    if (!c || !g || d.getElementById("zws-overlay") ||
      typeof c._openPanel!=="function" || typeof c.advanceFocus!=="function" || typeof win.tabPreviews?.get!=="function") return;
    const originals=Object.fromEntries(["_openPanel","advanceFocus","close","isOpen"].map(name=>[name,Object.getOwnPropertyDescriptor(c,name)]));
    if(!originals.isOpen?.configurable || !originals.isOpen?.get ||
       !["_openPanel","advanceFocus","close"].every(k=>originals[k]?.configurable && originals[k]?.writable)) return;
    const ns="http://www.w3.org/1999/xhtml";
    const mk=(tag,cls)=>{const x=d.createElementNS(ns,tag);if(cls)x.className=cls;return x;};
    const style=mk("style");
    style.textContent=`
      #zws-overlay {position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;
        padding:clamp(10px,2.4vw,25px);box-sizing:border-box;background:#10142177;
        color-scheme:light dark;color:light-dark(#192336,#f1f3fa);font: menu;}
      #zws-overlay[hidden] {display:none!important}
      #zws-panel {width:min(100%,var(--zws-width,920px));max-height:100%; overflow:auto;box-sizing:border-box;
        padding:clamp(12px,1.8vw,22px);border:1px solid light-dark(#c2c9db,#68718b);border-radius:20px;
        background:light-dark(#f5f7fc,#232838);box-shadow:0 12px 42px #05071888;}
      #zws-grid {display:grid;grid-template-columns:repeat(var(--zws-cols,4),minmax(0,1fr));gap:10px;}
      .zws-card {appearance:none;display:grid;grid-template-rows:minmax(30px,var(--zws-thumb,100px)) 30px;
        min-width:0;padding:0;overflow:hidden;border:2px solid transparent;border-radius:11px;text-align:start;
        color:inherit;background:light-dark(#e2e8f4,#343b51);font:inherit;cursor:pointer}
      .zws-card[aria-selected="true"] {border-color:light-dark(#315cbd,#a8baff);
        background:light-dark(#d5e0ff,#485b94);box-shadow:0 0 0 2px light-dark(#99aee533,#b3c2ff30);}
      .zws-art {display:grid;place-items:center;overflow:hidden;background:light-dark(#e2e8f4,#30364b);font-size:30px}
      .zws-art img,.zws-art canvas {width:100%;height:100%;object-fit:cover;object-position:top;min-width:0;min-height:0}
      .zws-caption {display:block;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:7px 8px;line-height:16px;}
    `;
    const overlay=mk("div");overlay.id="zws-overlay";overlay.hidden=true;
    const panel=mk("section");panel.id="zws-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-label","Recent tabs");
    const grid=mk("div");grid.id="zws-grid";grid.setAttribute("role","listbox");grid.setAttribute("aria-label","Recent tabs");
    panel.append(grid);overlay.append(panel);d.documentElement.append(style,overlay);
    const handlers=new win.AbortController();
    const opts={signal:handlers.signal};
    let focusBefore=null, raf=0;
    const nativeOpen=c._openPanel, nativeAdvance=c.advanceFocus, nativeClose=c.close;
    const nativeIsOpen=Object.getOwnPropertyDescriptor(c,"isOpen");
    const isOpen=Object.assign({},nativeIsOpen,{get(){return !overlay.hidden || nativeIsOpen.get.call(this);}});
    Object.defineProperty(c,"isOpen",isOpen);
    let shown=[];
    function mark() {
      const current=c.selected;
      for(const entry of shown) entry.btn.setAttribute("aria-selected",String(entry.preview===current));
      const picked=shown.find(e=>e.preview===current);
      if(picked) grid.setAttribute("aria-activedescendant",picked.btn.id);
      else grid.removeAttribute("aria-activedescendant");
    }
    function render() {
      const previews=c.previews.filter(p=>!p.hidden && p._tab);
      let cols=Math.min(previews.length, win.innerWidth>=960?4:win.innerWidth>=580?3:win.innerWidth>=340?2:1);
      const rows=Math.ceil(previews.length/Math.max(1,cols));
      const thumb=Math.max(32,Math.min(126,Math.floor((win.innerHeight-90)/Math.max(1,rows))-40));
      overlay.style.setProperty("--zws-cols",String(Math.max(1,cols)));
      overlay.style.setProperty("--zws-width",String(Math.max(180,cols*222+40))+"px");
      overlay.style.setProperty("--zws-thumb",thumb+"px");
      grid.replaceChildren();
      shown=previews.map((preview,i)=>{
        const tab=preview._tab, btn=mk("button","zws-card"), art=mk("span","zws-art"), label=mk("span","zws-caption");
        btn.type="button";btn.id="zws-card-"+i;btn.tabIndex=-1;btn.setAttribute("role","option");
        btn.title=tab.label;label.textContent=tab.label;art.textContent=(tab.label||"•").slice(0,1).toUpperCase();
        btn.append(art,label);grid.append(btn);
        btn.addEventListener("mousedown",e=>e.preventDefault());
        btn.addEventListener("click",()=>c.close(tab));
        btn.addEventListener("contextmenu",e=>{if(e.ctrlKey){e.preventDefault();c.close(tab);}});
        win.tabPreviews.get(tab).then(im=>{
          if(!im || !btn.isConnected)return;
          if(im.localName==="canvas"){
            const view=mk("canvas");view.width=im.width;view.height=im.height;
            if(view.width&&view.height){view.getContext("2d").drawImage(im,0,0);art.replaceChildren(view);}
          }else if(im.localName==="img"){
            const view=mk("img");view.alt="";view.src=im.src;art.replaceChildren(view);
          }
        }).catch(()=>{});
        return {btn,preview};
      });
      mark();
    }
    c._openPanel=function(){
      if(win.innerWidth<180 || win.innerHeight<150 || !this.tabPreviewCount){return nativeOpen.call(this);}
      focusBefore=d.commandDispatcher?.focusedElement || null;
      overlay.hidden=false;
      try {
        if(this.selected===this.showAllButton) nativeAdvance.call(this,true);
        render();
      } catch(error) {
        overlay.hidden=true;grid.replaceChildren();shown=[];focusBefore=null;
        console.error("[window-tab-switcher]",error);
        return nativeOpen.call(this);
      }
    };
    c.advanceFocus=function(forward){
      nativeAdvance.call(this,forward);
      if(!overlay.hidden && this.selected===this.showAllButton) nativeAdvance.call(this,forward);
      if(!overlay.hidden) mark();
    };
    c.close=function(tab){
      if(overlay.hidden) return nativeClose.call(this,tab);
      overlay.hidden=true;
      grid.replaceChildren();shown=[];
      if(raf) {win.cancelAnimationFrame(raf);raf=0;}
      this.suspendGUI();
      d.removeEventListener("keyup",this,{mozSystemGroup:true});
      if(focusBefore?.isConnected) focusBefore.focus({preventScroll:true});
      focusBefore=null;
      if(tab?.isConnected && !tab.closing){
        if(g.TabMetrics?.userTriggeredContext) g.setSelectedTab(tab,g.TabMetrics.userTriggeredContext(g.TabMetrics.METRIC_SOURCE.CTRL_TAB));
        else g.selectedTab=tab;
      }
    };
    overlay.addEventListener("mousedown",e=>{if(e.target===overlay){e.preventDefault();c.close();}});
    win.addEventListener("keydown",e=>{
      if(!overlay.hidden&&e.key==="Escape"){e.preventDefault();e.stopPropagation();c.close();}
    },{...opts,capture:true});
    win.addEventListener("resize",()=>{if(!overlay.hidden)c.close();},opts);
    win.addEventListener("deactivate",()=>{if(!overlay.hidden)c.close();},opts);
    for(const ev of ["TabClose","TabAttrModified","TabShow","TabHide"]){
      g.tabContainer.addEventListener(ev,()=>{if(!overlay.hidden&&!raf)raf=win.requestAnimationFrame(()=>{raf=0;if(!overlay.hidden)render();});},opts);
    }
    const ours={open:c._openPanel,advance:c.advanceFocus,close:c.close};
    return () => {
      if(!overlay.hidden && c.close===ours.close)c.close();
      handlers.abort();
      if(raf)win.cancelAnimationFrame(raf);
      if(c._openPanel===ours.open)Object.defineProperty(c,"_openPanel",originals._openPanel);
      if(c.advanceFocus===ours.advance)Object.defineProperty(c,"advanceFocus",originals.advanceFocus);
      if(c.close===ours.close)Object.defineProperty(c,"close",originals.close);
      if(Object.getOwnPropertyDescriptor(c,"isOpen")?.get===isOpen.get)
        Object.defineProperty(c,"isOpen",nativeIsOpen);
      overlay.remove();
      style.remove();
    };
  }
  const win=window.wrappedJSObject || window;
  if(win.location.href!=="chrome://browser/content/browser.xhtml") return;
  const topic="browser-delayed-startup-finished";
  win[OWNER]?.();
  let dispose, waiting=false, stopped=false, ready=false;
  const prefs=[MOD_PREF,STOCK_PREF,A11Y_PREF];
  const sync=()=>{
    if(!ready||stopped)return;
    if(enabled()) {if(!dispose) dispose=install(win);}
    else if(dispose){dispose();dispose=null;}
  };
  const onReady=subject=>{
    if(subject!==win || stopped) return;
    if(waiting) { Services.obs.removeObserver(onReady,topic); waiting=false; }
    ready=true; sync();
  };
  for(const name of prefs) Services.prefs.addObserver(name,sync);
  if(win.gBrowserInit?.delayedStartupFinished) onReady(win);
  else { waiting=true; Services.obs.addObserver(onReady,topic); }
  const stop=()=>{
    if(stopped)return;
    stopped=true;
    if(waiting){Services.obs.removeObserver(onReady,topic); waiting=false;}
    for(const name of prefs) Services.prefs.removeObserver(name,sync);
    dispose?.();
    if(win[OWNER]===stop)delete win[OWNER];
    win.removeEventListener("unload",stop);
  };
  win[OWNER]=stop;
  win.addEventListener("unload",stop,{once:true});
  if(typeof win.addUnloadListener==="function") win.addUnloadListener(stop);
})();
