
const VERSION = "0.1.0";
const DEFAULT_IMAGE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 420"><defs><linearGradient id="g"><stop stop-color="#f8fafc"/><stop offset="1" stop-color="#cbd5e1"/></linearGradient></defs><rect x="18" y="8" width="284" height="404" rx="24" fill="url(#g)" stroke="#94a3b8" stroke-width="4"/><rect x="38" y="28" width="244" height="76" rx="10" fill="#e2e8f0"/><rect x="52" y="43" width="100" height="46" rx="5" fill="#111827"/><text x="102" y="74" font-family="monospace" font-size="22" fill="#67e8f9" text-anchor="middle">00:45</text><circle cx="235" cy="66" r="22" fill="#f8fafc" stroke="#64748b" stroke-width="4"/><circle cx="160" cy="260" r="118" fill="#94a3b8" stroke="#64748b" stroke-width="8"/><circle cx="160" cy="260" r="98" fill="#1e293b"/><path d="M85 225 Q160 165 235 225 Q210 310 160 325 Q110 310 85 225" fill="#64748b" opacity=".35"/></svg>');

class PSTWasherDryerCard extends HTMLElement {
  constructor() { super(); this.attachShadow({mode:"open"}); this._config = {}; }
  setConfig(config) { if (!config) throw new Error("Invalid configuration"); this._config = {title:"Laundry",variant:"washer",entities:{},...config}; this._render(); }
  set hass(hass) { this._hass = hass; this._render(); }
  getCardSize() { return 4; }
  _value(key) {
    const id = this._config.entities?.[key], s = id && this._hass?.states?.[id];
    return !s || ["unknown","unavailable"].includes(s.state) ? "—" : s.state;
  }
  _esc(v) { return String(v ?? "—").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  _running() { return /run|wash|rinse|spin|dry|ซัก|อบ|ทำงาน/i.test(this._value("run_state")+" "+this._value("state")); }
  _render() {
    if (!this.shadowRoot) return;
    const c=this._config, e=c.entities||{}, state=this._value("run_state")!=="—"?this._value("run_state"):this._value("state"), running=this._running();
    const fields=[["Remaining","remaining_time"],["Cycle","cycle"],["Temperature","temperature"],["Spin speed","spin_speed"],["Door","door_status"],["Lock","door_lock"]];
    const metrics=fields.filter(x=>e[x[1]]).map(([label,key])=>`<div class="metric"><span>${label}</span><strong>${this._esc(this._value(key))}</strong></div>`).join("");
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;color:var(--primary-text-color);font-family:Arial,sans-serif}*{box-sizing:border-box}
      .card{background:var(--ha-card-background,var(--card-background-color));border-radius:var(--ha-card-border-radius,16px);box-shadow:var(--ha-card-box-shadow,0 2px 8px #0002);overflow:hidden;border:1px solid var(--divider-color)}
      .head{display:flex;justify-content:space-between;align-items:center;padding:16px 18px 8px}.title{font-size:17px;font-weight:650}
      .badge{font-size:12px;padding:5px 10px;border-radius:20px;background:${running?"var(--success-color,#2e9d62)":"var(--secondary-background-color,#e5e7eb)"};color:${running?"#fff":"var(--primary-text-color)"}}
      .main{display:grid;grid-template-columns:minmax(110px,42%) 1fr;gap:10px;align-items:center;padding:8px 16px 16px}
      .machine{width:100%;height:210px;object-fit:contain;display:block}.display{font-size:clamp(22px,5vw,34px);font-weight:700;overflow-wrap:anywhere}
      .caption{font-size:12px;color:var(--secondary-text-color);margin-top:7px}.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-top:1px solid var(--divider-color)}
      .metric{padding:12px 10px;min-width:0;border-right:1px solid var(--divider-color);border-bottom:1px solid var(--divider-color)}
      .metric:nth-child(3n){border-right:0}.metric span{display:block;font-size:11px;color:var(--secondary-text-color);margin-bottom:5px}
      .metric strong{font-size:13px;overflow-wrap:anywhere}.empty{padding:0 18px 14px;color:var(--secondary-text-color);font-size:12px}
      @media(max-width:420px){.main{grid-template-columns:38% 1fr;padding:5px 10px 12px}.machine{height:165px}.metric{padding:9px 7px}}
    </style><ha-card class="card"><div class="head"><div class="title">${this._esc(c.title||"Laundry")}</div><div class="badge">${running?"Running":this._esc(state)}</div></div>
    <div class="main"><img class="machine" src="${this._esc(c.image||DEFAULT_IMAGE)}" alt="Laundry appliance"><div><div class="display">${this._esc(this._value("remaining_time"))}</div><div class="caption">${this._esc(this._value("cycle"))}</div><div class="caption">${this._esc(state)}</div></div></div>
    ${metrics?`<div class="metrics">${metrics}</div>`:`<div class="empty">Configure entities in the card editor to show appliance details.</div>`}</ha-card>`;
  }
  static getConfigElement(){return document.createElement("pst-washer-dryer-card-editor");}
  static getStubConfig(){return {title:"Washer",variant:"washer",entities:{}};}
}
class PSTWasherDryerCardEditor extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this._config={};}
  setConfig(c){this._config={title:"Laundry",variant:"washer",entities:{},...c};this._render();}
  set hass(h){this._hass=h;this._render();}
  _fire(){this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:true,composed:true}));}
  _render(){
    if(!this.shadowRoot||!this._hass)return;
    const fields=[["state","Machine state"],["run_state","Run state"],["remaining_time","Remaining time"],["cycle","Current cycle"],["temperature","Temperature"],["spin_speed","Spin speed"],["door_status","Door status"],["door_lock","Door lock"],["power","Power"]];
    this.shadowRoot.innerHTML=`<style>:host{display:block;color:var(--primary-text-color)}.wrap{display:grid;gap:14px}label{display:block;font-size:13px;font-weight:600;margin:0 0 6px}input[type=text],select{width:100%;min-height:40px;padding:8px 10px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.upload{border:1px dashed var(--divider-color);border-radius:10px;padding:12px}img{max-width:150px;max-height:160px;object-fit:contain;display:block;margin:8px 0}button{border:0;border-radius:8px;padding:8px 12px;background:var(--primary-color);color:white;cursor:pointer;margin:4px 6px 0 0}small{color:var(--secondary-text-color)}@media(max-width:500px){.grid{grid-template-columns:1fr}}</style>
    <div class="wrap"><div><label>Card title</label><input id="title" type="text"></div><div class="grid"><div><label>Appliance type</label><select id="variant"><option value="washer">Washer</option><option value="dryer">Dryer</option><option value="washer_dryer">Washer / Dryer combo</option></select></div><div><label>Entity mapping</label><small>Select entities below. No YAML required.</small></div></div><h3>Entity mapping</h3><div id="entities" class="wrap"></div><h3>Machine appearance</h3><div class="upload"><label for="image">Upload machine image</label><input id="image" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml"><small>Stored in this card's dashboard configuration. PNG, JPEG, WebP or SVG; max 1.5 MB.</small><img id="preview" alt="Image preview" hidden><button id="reset" type="button">Reset image</button></div></div>`;
    const title=this.shadowRoot.querySelector("#title");title.value=this._config.title||"";title.addEventListener("change",()=>{this._config.title=title.value;this._fire();});
    const variant=this.shadowRoot.querySelector("#variant");variant.value=this._config.variant||"washer";variant.addEventListener("change",()=>{this._config.variant=variant.value;this._fire();});
    const host=this.shadowRoot.querySelector("#entities");host.innerHTML="";
    for(const [key,label] of fields){const wrap=document.createElement("div"),lab=document.createElement("label"),picker=document.createElement("ha-entity-picker");lab.textContent=label;picker.hass=this._hass;picker.allowCustomEntity=true;picker.value=this._config.entities?.[key]||"";picker.addEventListener("value-changed",ev=>{this._config.entities={...(this._config.entities||{})};if(ev.detail.value)this._config.entities[key]=ev.detail.value;else delete this._config.entities[key];this._fire();});wrap.append(lab,picker);host.append(wrap);}
    const preview=this.shadowRoot.querySelector("#preview");if(this._config.image){preview.src=this._config.image;preview.hidden=false;}
    this.shadowRoot.querySelector("#image").addEventListener("change",async ev=>{const f=ev.target.files?.[0];if(!f)return;if(f.size>1.5*1024*1024){alert("Choose an image smaller than 1.5 MB.");ev.target.value="";return;}if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)){alert("Unsupported image format.");return;}const data=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(f);});this._config.image=data;preview.src=data;preview.hidden=false;this._fire();});
    this.shadowRoot.querySelector("#reset").addEventListener("click",()=>{delete this._config.image;preview.removeAttribute("src");preview.hidden=true;this._fire();});
  }
}
if(!customElements.get("pst-washer-dryer-card"))customElements.define("pst-washer-dryer-card",PSTWasherDryerCard);
if(!customElements.get("pst-washer-dryer-card-editor"))customElements.define("pst-washer-dryer-card-editor",PSTWasherDryerCardEditor);
window.customCards=window.customCards||[];window.customCards.push({type:"pst-washer-dryer-card",name:"PST Washer Dryer Card",description:"Universal laundry card with visual entity mapping and image upload.",preview:true});
console.info(`PST Washer Dryer Card ${VERSION} loaded`);
