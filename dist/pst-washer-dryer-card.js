/* PST Washer Dryer Card v0.3.3
 * Visual asset pack derived from phrz/lg-washer-dryer-card.
 * Upstream MIT notice is included as UPSTREAM-MIT-LICENSE.txt.
 */
const VERSION = "0.3.3";
const asset = (path) => new URL(`./assets/${path}`, import.meta.url).href;
const BG = {
  washer: "backgrounds/hass-washer-card-bg.png",
  washer_alt: "backgrounds/hass-washer-alt-card-bg.png",
  washer_steel: "backgrounds/hass-washer-card-bg-steel.png",
  frontload_steel: "backgrounds/hass-fl-washer-steel-card-bg.png",
  frontload_silver: "backgrounds/hass-fl-washer-silver-steel-card-bg.png",
  combo: "backgrounds/hass-combo-card-bg.png",
  dryer: "backgrounds/hass-dryer-card-bg.png",
  dryer_alt: "backgrounds/hass-dryer-alt-card-bg.png",
  dryer_steel: "backgrounds/hass-dryer-card-bg-steel.png",
  frontload_dryer: "backgrounds/hass-fl-dryer-steel-card-bg.png",
  mini_washer: "backgrounds/hass-mini-washer-card-bg.png"
};
const DEFAULTS = {
  title: "Washer",
  variant: "washer",
  background: "frontload_silver",
  entities: {},
  mapping: {
    sensing: "Detecting", wash: "Washing", rinse: "Rinsing", spin: "Spinning",
    dry: "Drying", cool: "Cooling", remote_start: "on", door_lock: "on"
  },
  options: { show_details: false, lock_when_running: true, display_prefix: "18:88", unavailable_text: "----", font_size: 100 }
};
// @font-face inside a shadow root is ignored by browsers, so register the font on the document
if(window.FontFace){const font=new FontFace("pst-segment7",`url("${asset("fonts/7segment.woff")}")`);document.fonts.add(font);font.load().catch(()=>{});}
const NO_DATA = ["unavailable","unknown"];
const fontScale = v => Math.min(200,Math.max(50,Number(v)||100));
const norm = v => String(v ?? "").trim().toLowerCase();
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ICONS = {
  sensing:["sensing.png","sensing-on.png"], wash:["wash.png","wash-on.png"],
  rinse:["rinse.png","rinse-on.png"], spin:["spin.png","spin-on.png"],
  dry:["dry.png","dry-on.png"], cool:["cool.png","cool-on.png"],
  wifi:["wifi.png","wifi-on.png"], lock:["lock.png","lock-on.png"]
};
class PSTWasherDryerCard extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this._config={...DEFAULTS,entities:{},mapping:{...DEFAULTS.mapping},options:{...DEFAULTS.options}};}
  setConfig(c){
    if(!c)throw new Error("Invalid PST Washer Dryer Card configuration");
    this._config={...DEFAULTS,...c,entities:{...DEFAULTS.entities,...(c.entities||{})},
      mapping:{...DEFAULTS.mapping,...(c.mapping||{})},options:{...DEFAULTS.options,...(c.options||{})}};
    this._render();
  }
  set hass(h){this._hass=h;this._render();}
  getCardSize(){return this._config.options?.show_details?4:3;}
  _entity(k){const id=this._config.entities?.[k];return id&&this._hass?.states?.[id]||null;}
  _state(k){return this._entity(k)?.state??"";}
  _attribute(k,a){return this._entity(k)?.attributes?.[a]??"";}
  _matches(k,value){const wanted=this._config.mapping?.[k];return Array.isArray(wanted)?wanted.some(x=>norm(x)===norm(value)):norm(wanted)===norm(value);}
  _running(){
    const v=norm(this._state("run_state")||this._state("state"));
    return !!v&&!["-","—","off","idle","standby","complete","completed","finished","unknown","unavailable"].includes(v);
  }
  _usable(k){const v=this._state(k);return NO_DATA.includes(norm(v))?"":v;}
  _unavailable(){
    const k=this._config.entities?.run_state?"run_state":"machine";
    const id=this._config.entities?.[k];
    return !!id&&!!this._hass&&(!this._entity(k)||NO_DATA.includes(norm(this._state(k))));
  }
  _remaining(){
    const direct=this._usable("remaining_time");if(direct)return direct;
    const attr=this._attribute("machine","remain_time");return attr?String(attr).slice(0,5):"";
  }
  _img(name,on=false){const pair=ICONS[name];return asset(`lg-icons/${pair[on?1:0]}`);}
  _phaseOn(name){return this._matches(name,this._state("run_state"));}
  _phase(name,top,left,width){
    const on=this._phaseOn(name);
    return `<img class="icon phase ${on?"active":""}" src="${this._img(name,on)}" style="top:${top}%;left:${left}%;width:${width}%" alt="${name}">`;
  }
  _render(){
    if(!this.shadowRoot)return;
    const c={...DEFAULTS,...(this._config||{}),
      entities:{...DEFAULTS.entities,...(this._config?.entities||{})},
      mapping:{...DEFAULTS.mapping,...(this._config?.mapping||{})},
      options:{...DEFAULTS.options,...(this._config?.options||{})}};
    this._config=c;
    const variant=c.variant||"washer",isCombo=variant==="washer_dryer";
    const phases=variant==="dryer"?[["dry",33,69],["cool",33,87]]:isCombo?
      [["sensing",33,33],["wash",33,51],["rinse",33,69],["spin",33,87],["dry",73,59],["cool",73,67]]:
      [["sensing",33,33],["wash",33,51],["rinse",33,69],["spin",33,87]];
    const icons=phases.map(([n,t,l])=>this._phase(n,t,l,variant==="dryer"?20:(n==="dry"||n==="cool"?10:20))).join("");
    const remote=this._matches("remote_start",this._state("remote_start"));
    const lock=this._matches("door_lock",this._state("door_lock"))||(c.options.lock_when_running&&this._running());
    const offline=this._unavailable();
    const time=offline?"":this._remaining();
    const prefix=c.options.display_prefix??"18:88";
    const bg=asset(BG[c.background]||BG.frontload_silver);
    const customImg=c.image?`<div class="custom-machine"><img src="${esc(c.image)}" alt="Custom appliance"></div>`:"";
    const details=c.options.show_details?this._details():"";
    const displayText=offline?String(c.options.unavailable_text??"----"):(this._usable("display_state")||(this._running()?"On":"Off"));
    this.shadowRoot.innerHTML=`
    <style>
      :host{display:block;--pst-pink:#f32768;--pst-green:#8df427}
      ha-card{overflow:hidden;background:transparent;box-shadow:none}
      .scene{position:relative;width:100%;aspect-ratio:2.4/1;background:#222 url("${bg}") center/100% 100% no-repeat;border-radius:clamp(18px,4vw,40px);overflow:hidden;container-type:inline-size}
      .icon{position:absolute;height:auto;transform:translate(-50%,-50%);image-rendering:crisp-edges;object-fit:contain}
      .phase{pointer-events:none}
      .wifi{top:73%;left:32%;width:10%}
      .wifi.active{filter:brightness(0) saturate(100%) invert(28%) sepia(94%) saturate(3984%) hue-rotate(320deg) brightness(99%) contrast(103%)}
      .lock{top:73%;left:45%;width:10%}
      .lock.active{filter:brightness(1.2)}
      .display{position:absolute;top:74%;left:95%;transform:translate(-100%,-50%);display:grid;justify-items:end;align-items:center;
        font-family:pst-segment7,"Courier New",monospace;font-size:calc(10cqw * ${fontScale(c.options.font_size)/100});line-height:1;white-space:nowrap}
      .ghost,.live{grid-area:1/1}.live{z-index:1}.ghost{color:#555;opacity:.9}.live{color:var(--pst-green)}
      .custom-machine{position:absolute;left:1.3%;top:11%;width:21%;height:78%;display:flex;align-items:center;justify-content:center;background:#222}
      .custom-machine img{max-width:100%;max-height:100%;object-fit:contain}
      .details{background:var(--card-background-color);padding:10px 14px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
      .detail{min-width:0}.detail small{display:block;color:var(--secondary-text-color)}.detail b{overflow-wrap:anywhere}
      @media(max-width:520px){.details{grid-template-columns:repeat(2,minmax(0,1fr))}}
    </style>
    <ha-card>
      <div class="scene" role="img" aria-label="${esc(c.title||"Washer Dryer")}">
        ${customImg}${icons}
        <img class="icon wifi ${remote?"active":""}" src="${this._img("wifi",remote)}" alt="Remote start">
        <img class="icon lock ${lock?"active":""}" src="${this._img("lock",lock)}" alt="Door lock">
        <div class="display"><span class="ghost">${esc(prefix)}</span><span class="live">${esc(time||displayText)}</span></div>
      </div>${details}
    </ha-card>`;
  }
  _details(){
    const rows=[["Current cycle","cycle"],["Water temperature","temperature"],["Spin speed","spin_speed"],["Dry level","dry_level"],["Current state","run_state"],["Door status","door_status"]];
    return `<div class="details">${rows.filter(([,k])=>this._config.entities?.[k]).map(([label,k])=>
      `<div class="detail"><small>${label}</small><b>${esc(this._state(k)||"—")}</b></div>`).join("")}</div>`;
  }
  static getConfigElement(){return document.createElement("pst-washer-dryer-card-editor");}
  static getStubConfig(){return {...DEFAULTS};}
}
class PSTWasherDryerCardEditor extends HTMLElement{
  constructor(){super();this.attachShadow({mode:"open"});this._config={...DEFAULTS,entities:{},mapping:{...DEFAULTS.mapping},options:{...DEFAULTS.options}};}
  setConfig(c){this._config={...DEFAULTS,...(c||{}),entities:{...DEFAULTS.entities,...(c?.entities||{})},mapping:{...DEFAULTS.mapping,...(c?.mapping||{})},options:{...DEFAULTS.options,...(c?.options||{})}};this._render();}
  set hass(h){
    this._hass=h;
    if(this._built)this.shadowRoot.querySelectorAll("ha-entity-picker").forEach(p=>p.hass=h);
    else this._render();
  }
  async _loadPickers(){
    if(customElements.get("ha-entity-picker")||!window.loadCardHelpers)return;
    const helpers=await window.loadCardHelpers();
    const card=await helpers.createCardElement({type:"entities",entities:[]});
    await card.constructor.getConfigElement();
  }
  _fire(){this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:true,composed:true}));}
  _set(group,key,value){this._config={...this._config,[group]:{...(this._config[group]||{}),[key]:value}};this._fire();}
  _render(){
    if(!this.shadowRoot||!this._hass)return;
    this._built=true;this._loadPickers();
    this._config={...DEFAULTS,...(this._config||{}),
      entities:{...DEFAULTS.entities,...(this._config?.entities||{})},
      mapping:{...DEFAULTS.mapping,...(this._config?.mapping||{})},
      options:{...DEFAULTS.options,...(this._config?.options||{})}};
    const entityFields=[["machine","Main appliance (for attributes)"],["run_state","Run / phase state"],["remaining_time","Remaining time"],["display_state","Green display state"],["remote_start","Remote Start"],["door_lock","Door lock"],["cycle","Current cycle"],["temperature","Water temperature"],["spin_speed","Spin speed"],["dry_level","Dry level"],["door_status","Door status"]];
    const mappings=[["sensing","Sensing"],["wash","Wash"],["rinse","Rinse"],["spin","Spin"],["dry","Dry"],["cool","Cool"],["remote_start","Remote Start active"],["door_lock","Door locked"]];
    const backgroundOptions=Object.entries({washer:"Washer (top load)",washer_alt:"Washer alternate",washer_steel:"Washer steel",frontload_steel:"Front-load steel",frontload_silver:"Front-load silver (default)",combo:"Washer / dryer combo",dryer:"Dryer",dryer_alt:"Dryer alternate",dryer_steel:"Dryer steel",frontload_dryer:"Front-load dryer",mini_washer:"Mini washer"});
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;color:var(--primary-text-color)}*{box-sizing:border-box}.wrap{display:grid;gap:12px}
      .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.field{min-width:0}
      label{display:block;font-size:13px;font-weight:600;margin-bottom:6px}
      input[type=text],select{width:100%;min-height:40px;padding:8px 10px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit}
      h3{font-size:15px;margin:8px 0 0}.hint,small{color:var(--secondary-text-color);font-size:12px}
      .upload{border:1px dashed var(--divider-color);border-radius:10px;padding:12px}
      img{max-width:180px;max-height:130px;object-fit:contain;display:block;margin:8px 0}
      button{border:0;border-radius:8px;padding:8px 12px;background:var(--primary-color);color:white;cursor:pointer;margin:8px 6px 0 0}
      .check{display:flex;align-items:center;gap:8px;font-size:13px}@media(max-width:520px){.grid{grid-template-columns:1fr}}
    </style><div class="wrap">
      <h3>Appliance appearance</h3>
      <div class="grid"><div class="field"><label>Card layout</label><select id="variant"><option value="washer">Washer</option><option value="dryer">Dryer</option><option value="washer_dryer">Washer / Dryer combo</option></select></div>
      <div class="field"><label>Default background / appliance image</label><select id="background">${backgroundOptions.map(([v,l])=>`<option value="${v}">${l}</option>`).join("")}</select></div></div>
      <div class="upload"><label>Custom appliance image (optional)</label><input id="image" type="file" accept="image/png,image/jpeg,image/webp">
      <small>PNG, JPEG or WebP up to 1.5 MB. Stored in the Lovelace card configuration.</small><img id="preview" hidden><button id="reset" type="button">Use selected background image</button></div>
      <h3>Entity mapping</h3><div class="hint">Select entities directly. The card reads their current states and attributes from Home Assistant.</div><div id="entities" class="wrap"></div>
      <h3>State mapping</h3><div class="hint">Enter the exact state text emitted by your integration. Matching is case-insensitive.</div><div id="mappings" class="grid"></div>
      <h3>Display options</h3>
      <div class="field"><label>Display background text</label><input id="prefix" type="text" placeholder="18:88"></div>
      <div class="field"><label>Text shown when unavailable</label><input id="unavailable" type="text" placeholder="----"><small>English letters, numbers and - only (7-segment font)</small></div>
      <div class="field"><label>Display font size: <span id="fontvalue"></span>%</label><input id="fontsize" type="range" min="50" max="200" step="5" style="width:100%"></div>
      <label class="check"><input id="details" type="checkbox"> Show appliance details below the display</label>
      <label class="check"><input id="lockrunning" type="checkbox"> Show lock icon while the appliance is running</label>
    </div>`;
    const q=s=>this.shadowRoot.querySelector(s);
    q("#variant").value=this._config.variant||"washer";q("#background").value=this._config.background||"frontload_silver";
    q("#variant").addEventListener("change",e=>{this._config={...this._config,variant:e.target.value};this._fire();});
    q("#background").addEventListener("change",e=>{this._config={...this._config,background:e.target.value};this._fire();});
    const entities=q("#entities");
    entityFields.forEach(([key,label])=>{const box=document.createElement("div"),lab=document.createElement("label"),picker=document.createElement("ha-entity-picker");
      box.className="field";lab.textContent=label;picker.hass=this._hass;picker.allowCustomEntity=true;picker.value=this._config.entities?.[key]||"";
      picker.addEventListener("value-changed",e=>this._set("entities",key,e.detail.value||""));box.append(lab,picker);entities.append(box);});
    const maps=q("#mappings");
    mappings.forEach(([key,label])=>{const box=document.createElement("div"),lab=document.createElement("label"),input=document.createElement("input");
      box.className="field";lab.textContent=label;input.type="text";input.value=this._config.mapping?.[key]??"";
      input.addEventListener("change",e=>this._set("mapping",key,e.target.value.trim()));box.append(lab,input);maps.append(box);});
    q("#prefix").value=this._config.options.display_prefix??"18:88";
    q("#prefix").addEventListener("change",e=>this._set("options","display_prefix",e.target.value));
    q("#unavailable").value=this._config.options.unavailable_text??"----";
    q("#unavailable").addEventListener("change",e=>this._set("options","unavailable_text",e.target.value));
    q("#fontsize").value=fontScale(this._config.options.font_size);q("#fontvalue").textContent=q("#fontsize").value;
    q("#fontsize").addEventListener("input",e=>{q("#fontvalue").textContent=e.target.value;});
    q("#fontsize").addEventListener("change",e=>this._set("options","font_size",Number(e.target.value)));
    q("#details").checked=!!this._config.options.show_details;q("#details").addEventListener("change",e=>this._set("options","show_details",e.target.checked));
    q("#lockrunning").checked=!!this._config.options.lock_when_running;q("#lockrunning").addEventListener("change",e=>this._set("options","lock_when_running",e.target.checked));
    const preview=q("#preview");if(this._config.image){preview.src=this._config.image;preview.hidden=false;}
    q("#image").addEventListener("change",async e=>{const f=e.target.files?.[0];if(!f)return;
      if(f.size>1.5*1024*1024){alert("Image must be smaller than 1.5 MB.");return;}
      const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f);});
      this._config={...this._config,image:data};preview.src=data;preview.hidden=false;this._fire();});
    q("#reset").addEventListener("click",()=>{const{image,...rest}=this._config;this._config=rest;preview.removeAttribute("src");preview.hidden=true;this._fire();});
  }
}
if(!customElements.get("pst-washer-dryer-card"))customElements.define("pst-washer-dryer-card",PSTWasherDryerCard);
if(!customElements.get("pst-washer-dryer-card-editor"))customElements.define("pst-washer-dryer-card-editor",PSTWasherDryerCardEditor);
window.customCards=window.customCards||[];
window.customCards.push({type:"pst-washer-dryer-card",name:"PST Washer Dryer Card",description:"Universal washer/dryer card using original upstream visual assets.",preview:true});
console.info(`PST Washer Dryer Card ${VERSION} loaded`);
