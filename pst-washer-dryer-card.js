/* PST Washer Dryer Card
 * Universal Lovelace card with a display inspired by the visual layout of
 * phrz/lg-washer-dryer-card. PST implementation; no original source/assets copied.
 */
const VERSION = "0.2.0";
const DEFAULT_PHASES = {
  sensing: ["detecting", "sensing"],
  wash: ["washing", "wash"],
  rinse: ["rinsing", "rinse"],
  spin: ["spinning", "spin"],
  dry: ["drying", "dry"],
  cool: ["cooling", "cool"]
};
const DEFAULTS = {
  title: "Washer",
  variant: "washer",
  entities: {},
  mapping: {
    sensing: "Detecting",
    wash: "Washing",
    rinse: "Rinsing",
    spin: "Spinning",
    dry: "Drying",
    cool: "Cooling",
    remote_start: "on",
    door_lock: "on"
  },
  options: { show_details: false, lock_when_running: true }
};

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c =>
  ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const norm = (v) => String(v ?? "").trim().toLowerCase();

class PSTWasherDryerCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
  }
  setConfig(config) {
    if (!config) throw new Error("Invalid PST Washer Dryer Card configuration");
    this._config = {
      ...DEFAULTS, ...config,
      entities: { ...DEFAULTS.entities, ...(config.entities || {}) },
      mapping: { ...DEFAULTS.mapping, ...(config.mapping || {}) },
      options: { ...DEFAULTS.options, ...(config.options || {}) }
    };
    this._render();
  }
  set hass(hass) { this._hass = hass; this._render(); }
  getCardSize() { return this._config.options?.show_details ? 4 : 3; }
  _entity(key) {
    const id = this._config.entities?.[key];
    return id && this._hass?.states?.[id] ? this._hass.states[id] : null;
  }
  _state(key) {
    const s = this._entity(key);
    return s ? s.state : "";
  }
  _attr(key, attr) {
    const s = this._entity(key);
    return s?.attributes?.[attr] ?? "";
  }
  _isMapped(key, actual) {
    const expected = this._config.mapping?.[key];
    if (Array.isArray(expected)) return expected.some(v => norm(v) === norm(actual));
    return norm(expected) === norm(actual);
  }
  _phaseActive(phase, runState) {
    const custom = this._config.mapping?.[phase];
    if (custom && norm(custom) === norm(runState)) return true;
    return (DEFAULT_PHASES[phase] || []).includes(norm(runState));
  }
  _running() {
    const run = norm(this._state("run_state"));
    const machine = norm(this._state("state"));
    const stopWords = ["", "—", "-", "off", "idle", "standby", "complete", "completed", "finished", "unknown", "unavailable"];
    if (!stopWords.includes(run)) return true;
    return !stopWords.includes(machine) && ["on", "running", "active", "washing", "drying"].includes(machine);
  }
  _remote() { return !!this._state("remote_start") && this._isMapped("remote_start", this._state("remote_start")); }
  _locked() {
    const direct = this._state("door_lock");
    const directLocked = !!direct && this._isMapped("door_lock", direct);
    return directLocked || (!!this._config.options?.lock_when_running && this._running());
  }
  _remaining() {
    const direct = this._state("remaining_time");
    if (direct) return direct;
    const s = this._entity("machine");
    const remain = s?.attributes?.remain_time;
    if (remain) return String(remain).split(":").slice(0, 2).join(":");
    return "";
  }
  _phaseLabel(run) {
    const phases = ["sensing","wash","rinse","spin","dry","cool"];
    const found = phases.find(p => this._phaseActive(p, run));
    return found ? pLabel(found) : (run || "—");
  }
  _render() {
    if (!this.shadowRoot) return;
    const c = this._config, run = this._state("run_state"), state = run || this._state("state") || "—";
    const active = Object.fromEntries(["sensing","wash","rinse","spin","dry","cool"].map(p => [p, this._phaseActive(p, run)]));
    const steps = [
      ["sensing","Sensing"],["wash","Wash"],["rinse","Rinse"],["spin","Spin"],
      ...(c.variant === "washer_dryer" || c.variant === "dryer" ? [["dry","Dry"],["cool","Cool"]] : [])
    ];
    const stepSvg = (name) => {
      const icons = {
        sensing:'<path d="M20 14h60M28 14l-8 12m52-12 8 12M50 28a20 20 0 1 0 0 40 20 20 0 0 0 0-40Zm0 20 13-9-7 15"/>',
        wash:'<path d="M15 25h70v18H15zM22 43l-5 27h66l-5-27M35 25q5 15 15 0 10 15 15 0"/>',
        rinse:'<path d="M15 25h70v18H15zM22 43l-5 27h66l-5-27M35 25q5 15 15 0 10 15 15 0"/>',
        spin:'<path d="M15 25h70v18H15zM22 43l-5 27h66l-5-27"/><path d="M55 52a13 13 0 1 0 13-13 13 13 0 0 0-13 13Z"/>',
        dry:'<path d="M15 25h70v18H15zM22 43l-5 27h66l-5-27"/><path d="M35 54q8-12 16 0t16 0"/>',
        cool:'<path d="M50 30v38M34 39l32 20M66 39 34 59M42 25l8 5 8-5M42 73l8-5 8 5"/>'
      };
      return `<svg viewBox="0 0 100 90" aria-hidden="true">${icons[name] || icons.wash}</svg>`;
    };
    const stepsHtml = steps.map(([key,label]) => `<div class="step ${active[key] ? "active" : ""}">${stepSvg(key)}<span>${label}</span></div>`).join("");
    const time = this._remaining();
    const display = time || this._state("display") || "—";
    const machineImage = c.image || DEFAULT_MACHINE;
    const details = c.options?.show_details ? this._details() : "";
    this.shadowRoot.innerHTML = `
      <style>
        :host{display:block;--pst-bg:#222;--pst-muted:#454545;--pst-lit:#f32768;--pst-green:#8df427;color:var(--primary-text-color)}
        *{box-sizing:border-box}
        .panel{position:relative;display:grid;grid-template-columns:23% 1fr;gap:1.4%;align-items:center;
          aspect-ratio:2.4 / 1;min-height:0;padding:4.4% 2.1%;background:var(--pst-bg);
          border-radius:clamp(20px,4vw,42px);overflow:hidden}
        .machine-wrap{height:100%;min-height:150px;display:flex;align-items:center;justify-content:center}
        .machine{display:block;width:100%;height:100%;max-height:310px;object-fit:contain}
        .right{min-width:0;display:grid;grid-template-rows:1fr auto;gap:12%}
        .steps{display:grid;grid-template-columns:repeat(${steps.length},minmax(0,1fr));align-items:center;gap:1%}
        .step{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;color:#424242;transition:color .2s}
        .step svg{width:min(100%,90px);height:auto;max-height:90px;fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
        .step span{font-size:clamp(12px,4.5vw,42px);font-weight:400;white-space:nowrap;letter-spacing:-.04em}
        .step.active{color:#bfc0c2}
        .step.active svg{filter:drop-shadow(0 0 2px #777)}
        .bottom{display:grid;grid-template-columns:13% 13% 1fr 18%;gap:3%;align-items:center;min-width:0}
        .status-icon{width:100%;aspect-ratio:1;display:flex;align-items:center;justify-content:center;color:#454545}
        .status-icon svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:5;stroke-linecap:round;stroke-linejoin:round}
        .status-icon.on{color:var(--pst-lit)}
        .lock.on{color:#555}
        .time{font-family:"Courier New",monospace;font-weight:700;font-size:clamp(22px,5.6vw,54px);letter-spacing:.015em;
          color:#555;white-space:nowrap;text-align:right;overflow:hidden}
        .time .lit{color:var(--pst-green);text-shadow:0 0 2px #8df427}
        .details{margin-top:8px;border-radius:0 0 16px 16px;background:var(--card-background-color);padding:10px 14px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
        .detail{min-width:0}.detail small{display:block;color:var(--secondary-text-color)}.detail b{overflow-wrap:anywhere}
        @media(max-width:520px){.panel{grid-template-columns:24% 1fr;padding:5% 2%;min-height:170px}.right{gap:8%}
          .step span{font-size:clamp(10px,3.7vw,18px)}.bottom{grid-template-columns:13% 13% 1fr 18%;gap:2%}
          .details{grid-template-columns:repeat(2,1fr)}}
      </style>
      <ha-card>
        <div class="panel">
          <div class="machine-wrap"><img class="machine" src="${esc(machineImage)}" alt="Washer or dryer"></div>
          <div class="right">
            <div class="steps">${stepsHtml}</div>
            <div class="bottom">
              <div class="status-icon wifi ${this._remote() ? "on" : ""}" title="Remote start">
                <svg viewBox="0 0 100 100"><path d="M8 34Q50-2 92 34M22 51Q50 27 78 51M37 68Q50 57 63 68"/><circle cx="50" cy="84" r="5" fill="currentColor" stroke="none"/></svg>
              </div>
              <div class="status-icon lock ${this._locked() ? "on" : ""}" title="Door locked">
                <svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43"/><path d="M18 54h25l9-10h13l7 10h10M57 54l8 10M30 30l40 40"/></svg>
              </div>
              <div class="time">${esc(display)}</div>
              <div class="time"><span class="lit">${esc(this._state("display_state") || (this._running() ? "On" : "Off"))}</span></div>
            </div>
          </div>
        </div>
        ${details}
      </ha-card>`;
  }
  _details() {
    const rows = [["Cycle","cycle"],["Temperature","temperature"],["Spin speed","spin_speed"],["Door","door_status"],["State","run_state"]];
    const html = rows.filter(([,k]) => this._config.entities?.[k]).map(([label,key]) =>
      `<div class="detail"><small>${label}</small><b>${esc(this._state(key) || "—")}</b></div>`).join("");
    return html ? `<div class="details">${html}</div>` : "";
  }
  static getConfigElement() { return document.createElement("pst-washer-dryer-card-editor"); }
  static getStubConfig() { return { ...DEFAULTS }; }
}
function pLabel(p) { return ({sensing:"Sensing",wash:"Wash",rinse:"Rinse",spin:"Spin",dry:"Dry",cool:"Cool"})[p] || p; }

const DEFAULT_MACHINE = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 360"><defs><linearGradient id="g" x2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d7d7d7"/></linearGradient><radialGradient id="d"><stop stop-color="#66717e"/><stop offset=".72" stop-color="#15191f"/><stop offset="1" stop-color="#090b0e"/></radialGradient></defs><rect x="3" y="2" width="214" height="356" rx="5" fill="url(#g)" stroke="#aaa"/><rect x="10" y="10" width="200" height="46" fill="#eee"/><circle cx="110" cy="33" r="16" fill="#ddd" stroke="#777" stroke-width="3"/><rect x="150" y="17" width="52" height="30" rx="2" fill="#17191c"/><text x="176" y="37" fill="#8df427" font-size="13" text-anchor="middle">1:35</text><circle cx="110" cy="202" r="91" fill="#343b44" stroke="#777" stroke-width="5"/><circle cx="110" cy="202" r="78" fill="url(#d)" stroke="#aeb4ba" stroke-width="3"/><ellipse cx="110" cy="202" rx="48" ry="65" fill="#64717e" opacity=".22"/><path d="M60 180q50-55 100 0M65 224q45 35 90 0" fill="none" stroke="#aab4c0" stroke-width="4" opacity=".3"/><rect x="164" y="316" width="40" height="29" rx="3" fill="#eee" stroke="#aaa"/></svg>`);

class PSTWasherDryerCardEditor extends HTMLElement {
  constructor() { super(); this.attachShadow({mode:"open"}); this._config = {}; }
  setConfig(c) {
    this._config = {
      ...DEFAULTS, ...(c || {}),
      entities:{...DEFAULTS.entities,...(c?.entities||{})},
      mapping:{...DEFAULTS.mapping,...(c?.mapping||{})},
      options:{...DEFAULTS.options,...(c?.options||{})}
    };
    this._render();
  }
  set hass(h) { this._hass = h; this._render(); }
  _fire() { this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:true,composed:true})); }
  _set(path,value) {
    const [group,key] = path.split(".");
    this._config[group] = {...(this._config[group]||{}),[key]:value};
    this._fire();
  }
  _render() {
    if (!this.shadowRoot || !this._hass) return;
    const entityFields = [
      ["machine","Main appliance entity (optional; reads attributes)"],
      ["state","Machine state"],["run_state","Run / program phase state"],
      ["remaining_time","Remaining time"],["display","Display text (optional)"],
      ["display_state","Green display state (optional)"],["remote_start","Remote Start"],
      ["door_lock","Door lock"],["cycle","Current cycle"],["temperature","Temperature"],
      ["spin_speed","Spin speed"],["door_status","Door status"]
    ];
    const mappingFields = [
      ["sensing","Sensing state"],["wash","Wash state"],["rinse","Rinse state"],
      ["spin","Spin state"],["dry","Dry state"],["cool","Cooling state"],
      ["remote_start","Remote Start active state"],["door_lock","Door locked state"]
    ];
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;color:var(--primary-text-color)}*{box-sizing:border-box}
      .wrap{display:grid;gap:14px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      label{display:block;font-size:13px;font-weight:600;margin:0 0 6px}
      input[type=text],select{width:100%;min-height:40px;padding:8px 10px;border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);color:var(--primary-text-color);font:inherit}
      .field{min-width:0}h3{font-size:15px;margin:8px 0 0}.hint,small{color:var(--secondary-text-color);font-size:12px}
      .upload{border:1px dashed var(--divider-color);border-radius:10px;padding:12px}
      img{max-width:180px;max-height:180px;object-fit:contain;display:block;margin:8px 0}
      button{border:0;border-radius:8px;padding:8px 12px;background:var(--primary-color);color:white;cursor:pointer;margin:8px 6px 0 0}
      .check{display:flex;align-items:center;gap:8px;font-size:13px}
      @media(max-width:520px){.grid{grid-template-columns:1fr}}
    </style>
    <div class="wrap">
      <div class="grid">
        <div class="field"><label>Card title</label><input id="title" type="text"></div>
        <div class="field"><label>Appliance layout</label><select id="variant"><option value="washer">Washer</option><option value="dryer">Dryer</option><option value="washer_dryer">Washer / Dryer combo</option></select></div>
      </div>
      <h3>Entity mapping</h3><div class="hint">เลือก Entity ของอุปกรณ์ได้โดยตรง การ์ดอ่าน State และ Attributes จาก Home Assistant โดยไม่ต้องสร้าง Template Sensor เพิ่ม (ถ้า integration เปิดเผยข้อมูลนั้น)</div>
      <div id="entities" class="wrap"></div>
      <h3>State mapping</h3><div class="hint">พิมพ์ State จริงที่ Entity ส่งมา เช่น Washing, wash, RUNNING หรือ on ให้ตรงกับอุปกรณ์ของคุณ</div>
      <div id="mappings" class="grid"></div>
      <h3>Machine appearance</h3>
      <div class="upload"><label for="image">Upload machine image</label><input id="image" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml">
        <small>PNG, JPEG, WebP หรือ SVG สูงสุด 1.5 MB เก็บอยู่ใน Dashboard configuration</small>
        <img id="preview" alt="Image preview" hidden><button id="reset" type="button">Reset image</button></div>
      <h3>Display options</h3>
      <label class="check"><input id="details" type="checkbox"> Show appliance details below the display</label>
      <label class="check"><input id="lockrunning" type="checkbox"> Show lock icon while the appliance is running (in addition to door-lock state)</label>
    </div>`;
    const q = s => this.shadowRoot.querySelector(s);
    q("#title").value = this._config.title || "";
    q("#title").addEventListener("change",e=>{this._config.title=e.target.value;this._fire();});
    q("#variant").value = this._config.variant || "washer";
    q("#variant").addEventListener("change",e=>{this._config.variant=e.target.value;this._fire();});
    const entities = q("#entities");
    entityFields.forEach(([key,label])=>{
      const box=document.createElement("div"),lab=document.createElement("label"),picker=document.createElement("ha-entity-picker");
      box.className="field";lab.textContent=label;picker.hass=this._hass;picker.allowCustomEntity=true;
      picker.value=this._config.entities?.[key]||"";
      picker.addEventListener("value-changed",e=>this._set("entities."+key,e.detail.value||""));
      box.append(lab,picker);entities.append(box);
    });
    const maps=q("#mappings");
    mappingFields.forEach(([key,label])=>{
      const box=document.createElement("div"),lab=document.createElement("label"),input=document.createElement("input");
      box.className="field";lab.textContent=label;input.type="text";input.value=this._config.mapping?.[key]??"";
      input.addEventListener("change",e=>this._set("mapping."+key,e.target.value.trim()));
      box.append(lab,input);maps.append(box);
    });
    q("#details").checked=!!this._config.options?.show_details;
    q("#details").addEventListener("change",e=>this._set("options.show_details",e.target.checked));
    q("#lockrunning").checked=!!this._config.options?.lock_when_running;
    q("#lockrunning").addEventListener("change",e=>this._set("options.lock_when_running",e.target.checked));
    const preview=q("#preview");
    if(this._config.image){preview.src=this._config.image;preview.hidden=false;}
    q("#image").addEventListener("change",async e=>{
      const f=e.target.files?.[0];if(!f)return;
      if(f.size>1.5*1024*1024){alert("Choose an image smaller than 1.5 MB.");e.target.value="";return;}
      if(!/^image\/(png|jpeg|webp|svg\+xml)$/.test(f.type)){alert("Unsupported image format.");return;}
      const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f);});
      this._config.image=data;preview.src=data;preview.hidden=false;this._fire();
    });
    q("#reset").addEventListener("click",()=>{delete this._config.image;preview.removeAttribute("src");preview.hidden=true;this._fire();});
  }
}
if (!customElements.get("pst-washer-dryer-card")) customElements.define("pst-washer-dryer-card",PSTWasherDryerCard);
if (!customElements.get("pst-washer-dryer-card-editor")) customElements.define("pst-washer-dryer-card-editor",PSTWasherDryerCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({type:"pst-washer-dryer-card",name:"PST Washer Dryer Card",description:"Universal washer/dryer display with editable state mapping.",preview:true});
console.info(`PST Washer Dryer Card ${VERSION} loaded`);
