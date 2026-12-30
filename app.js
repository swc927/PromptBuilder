/* Prompt Builder by SWC */
const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

const state = {
  tab: "text",
  keywords: new Set()
};

function initTabs(){
  $$(".tab").forEach(btn => {
    btn.addEventListener("click", () => {
      $$(".tab").forEach(b => { b.classList.remove("active"); b.setAttribute("aria-selected", "false") });
      btn.classList.add("active"); btn.setAttribute("aria-selected", "true");
      state.tab = btn.dataset.tab;
      updateConditionalFields();
    });
  });
}
function updateConditionalFields(){
  $$(".conditional").forEach(f => {
    if(f.dataset.for === state.tab){ f.classList.add("active") } else { f.classList.remove("active") }
  });
}

function chipTemplate(text){
  const el = document.createElement("span");
  el.className = "chip";
  el.textContent = text;
  const x = document.createElement("button");
  x.type = "button";
  x.setAttribute("aria-label","remove keyword");
  x.textContent = "×";
  x.addEventListener("click", () => {
    state.keywords.delete(text);
    el.remove();
  });
  el.appendChild(x);
  return el;
}

function initKeywords(){
  const wrap = $("#keywords");
  const input = $("#keywordInput");
  input.addEventListener("keydown", e => {
    if(e.key === "Enter"){
      e.preventDefault();
      const v = input.value.trim();
      if(!v) return;
      if(!state.keywords.has(v)){
        state.keywords.add(v);
        wrap.appendChild(chipTemplate(v));
      }
      input.value = "";
    }
  });
}

function getCommon(k, fallback=""){
  const v = $(k);
  return v && v.value.trim() ? v.value.trim() : fallback;
}

function assembleTextPrompt(){
  const goal = getCommon("#intent","");
  const audience = getCommon("#audience","");
  const tone = getCommon("#tone","");
  const format = getCommon("#format","");
  const length = getCommon("#length","");
  const constraints = getCommon("#constraints","");
  const examples = getCommon("#examples","");
  const model = getCommon("#model","");
  const system = getCommon("#system","");
  const keywords = [...state.keywords].join(", ");

  return [
    system ? `System: ${system}` : "",
    model ? `Target model: ${model}` : "",
    goal ? `Task: ${goal}` : "",
    audience ? `Audience: ${audience}` : "",
    tone ? `Tone: ${tone}` : "",
    format ? `Format: ${format}` : "",
    length ? `Length: ${length}` : "",
    keywords ? `Keywords: ${keywords}` : "",
    constraints ? `Constraints: ${constraints}` : "",
    examples ? `References or examples: ${examples}` : "",
    "Steps:",
    "1. Ask clarifying questions only if information is missing.",
    "2. Produce the output in the exact requested format.",
    "3. At the end, list two smart follow up options the user can try."
  ].filter(Boolean).join("\n");
}

function assembleImagePrompt(){
  const core = assembleTextPrompt();
  const imgStyle = getCommon("#imgStyle","");
  const imgAspect = getCommon("#imgAspect","");
  const imgCamera = getCommon("#imgCamera","");
  const imgNegative = getCommon("#imgNegative","");

  const extras = [
    imgStyle ? `Style: ${imgStyle}` : "",
    imgAspect ? `Aspect ratio: ${imgAspect}` : "",
    imgCamera ? `Camera or lens: ${imgCamera}` : "",
    imgNegative ? `Avoid: ${imgNegative}` : ""
  ].filter(Boolean).join("\n");

  return [core, extras, "Return a single prompt string, no commentary."].filter(Boolean).join("\n");
}

function assembleVideoPrompt(){
  const core = assembleTextPrompt();
  const d = getCommon("#vidDuration","");
  const f = getCommon("#vidFormat","");
  const shots = getCommon("#vidShots","");
  const audio = getCommon("#vidAudio","");

  const extras = [
    d ? `Duration: ${d}` : "",
    f ? `Format: ${f}` : "",
    shots ? `Key shots: ${shots}` : "",
    audio ? `Audio: ${audio}` : ""
  ].filter(Boolean).join("\n");

  return [core, extras, "Return a concise scene list followed by a director note."].filter(Boolean).join("\n");
}

function generate(){
  const mode = state.tab;
  const template = $("#templateSelect").value;

  let out = "";
  if(template === "auto"){
    if(mode === "text") out = assembleTextPrompt();
    if(mode === "image") out = assembleImagePrompt();
    if(mode === "video") out = assembleVideoPrompt();
  } else if(template === "text"){
    out = assembleTextPrompt();
  } else if(template === "image"){
    out = assembleImagePrompt();
  } else if(template === "video"){
    out = assembleVideoPrompt();
  }
  $("#output").value = out;
}

function initActions(){
  $("#generateBtn").addEventListener("click", generate);
  $("#resetBtn").addEventListener("click", () => {
    $("#builderForm").reset();
    state.keywords = new Set();
    $("#keywords").innerHTML = "";
    $("#output").value = "";
  });
  $("#copyBtn").addEventListener("click", async () => {
    const text = $("#output").value;
    if(!text) return;
    await navigator.clipboard.writeText(text);
    flash("#copyBtn","Copied");
  });
  $("#downloadBtn").addEventListener("click", () => {
    const blob = new Blob([$("#output").value || ""], {type:"text/plain"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "prompt.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $("#exportSettings").addEventListener("click", e => {
    e.preventDefault();
    const payload = {
      intent: getCommon("#intent",""),
      audience: getCommon("#audience",""),
      tone: getCommon("#tone",""),
      format: getCommon("#format",""),
      length: getCommon("#length",""),
      constraints: getCommon("#constraints",""),
      examples: getCommon("#examples",""),
      keywords: [...state.keywords],
      imgStyle: getCommon("#imgStyle",""),
      imgAspect: getCommon("#imgAspect",""),
      imgCamera: getCommon("#imgCamera",""),
      imgNegative: getCommon("#imgNegative",""),
      vidDuration: getCommon("#vidDuration",""),
      vidFormat: getCommon("#vidFormat",""),
      vidShots: getCommon("#vidShots",""),
      vidAudio: getCommon("#vidAudio",""),
      model: getCommon("#model",""),
      system: getCommon("#system",""),
      tab: state.tab
    };
    const blob = new Blob([JSON.stringify(payload,null,2)], {type:"application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "prompt-builder-settings.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $("#importSettings").addEventListener("click", e => {
    e.preventDefault();
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "application/json";
    input.onchange = () => {
      const file = input.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try{
          const data = JSON.parse(reader.result);
          setIf("#intent", data.intent);
          setIf("#audience", data.audience);
          setIf("#tone", data.tone);
          setIf("#format", data.format);
          setIf("#length", data.length);
          setIf("#constraints", data.constraints);
          setIf("#examples", data.examples);
          // keywords
          state.keywords = new Set(data.keywords || []);
          const wrap = $("#keywords"); wrap.innerHTML = "";
          [...state.keywords].forEach(k => wrap.appendChild(chipTemplate(k)));
          // image
          setIf("#imgStyle", data.imgStyle);
          setIf("#imgAspect", data.imgAspect);
          setIf("#imgCamera", data.imgCamera);
          setIf("#imgNegative", data.imgNegative);
          // video
          setIf("#vidDuration", data.vidDuration);
          setIf("#vidFormat", data.vidFormat);
          setIf("#vidShots", data.vidShots);
          setIf("#vidAudio", data.vidAudio);
          // common
          setIf("#model", data.model);
          setIf("#system", data.system);
          // tab
          const tabBtn = document.querySelector(`.tab[data-tab="${data.tab}"]`);
          if(tabBtn) tabBtn.click();
        }catch(err){
          alert("Invalid settings file");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}

function setIf(sel, val){
  const el = $(sel);
  if(el && typeof val !== "undefined") el.value = val;
}

function flash(sel, text){
  const el = $(sel);
  const prev = el.textContent;
  el.textContent = text;
  el.disabled = true;
  setTimeout(() => { el.textContent = prev; el.disabled = false; }, 900);
}

// Init
initTabs();
initKeywords();
initActions();
updateConditionalFields();

;(() => {
  const box = document.getElementById('output');
  const size = document.createElement('output');
  box.after(size);
  const refresh = () => {
    const count = box.value.match(/\S+/g)?.length || 0;
    size.textContent = count + ' words · ' + Array.from(box.value).length + ' characters';
  };
  box.addEventListener('input', refresh);
  document.addEventListener('click', () => setTimeout(refresh, 0));
  refresh();
})();
