"use strict";
const clinicState={query:"",category:"All",status:"All"};
const getClinic=id=>CLINIC.find(x=>x.id===id);
const clinicSearch=(item,q)=>[item.name,item.brand,item.ingredient,item.category,item.notes,item.use,item.mechanism,item.form].join(" ").toLowerCase().includes(q.trim().toLowerCase());
function clinicSources(ids){
 return '<ul class="source-list">'+ids.map(id=>{
 const s=id.startsWith("msd:")?SOURCES[id.slice(4)]:CLINIC_SOURCES[id];
 return s?'<li><a href="'+esc(s[1])+'" target="_blank" rel="noopener noreferrer">'+esc(s[0])+' ↗</a></li>':'';
 }).join("")+'</ul>';
}
function clinicStatus(d){return d.regimens.length?"Label reference available":"Review required"}
function clinicCard(d){
 return '<article class="card catalog-card clinic-card"><div class="card-top"><span class="drug-icon">'+iconFor(d.category)+'</span><div style="flex:1;min-width:0"><h3><a href="#clinic/'+d.id+'">'+esc(d.name)+'</a></h3><div class="drug-meta">'+esc(d.brand)+'</div></div>'+favButton("clinic/"+d.id)+'</div><div class="category-line">'+badge(clinicStatus(d),d.regimens.length?"teal":"amber")+'</div><div><strong style="font-size:13px">'+esc(d.ingredient)+'</strong><p style="font-size:12px;margin-top:3px">'+esc(d.form)+'</p></div><p>'+esc(d.use)+'</p><div class="card-actions"><a class="btn '+(d.regimens.length?"primary":"")+'" href="#clinic/'+d.id+'">'+(d.regimens.length?"Reference & calculator":"Review clinic note")+' ›</a></div></article>'
}
function clinicPage(){
 return header("Clinic medicines","Your Bulgarian clinic formulary: brand names, ingredient strengths, clinical mechanisms, source-checked regimens and review flags.")+
 '<div class="alert" style="margin-bottom:20px"><span>!</span><p><strong>Clinic notes are not prescriptions.</strong> Original notes are preserved separately from label references. Incorrect, unverified, extra-label, controlled-drug and anesthesia/euthanasia entries do not generate a dose. ПК = SC; М = IM; В = IV; КЧ = dog; КТ = cat.</p></div>'+
 '<div class="filters"><input id="clinicQuery" class="filter-input" type="search" placeholder="Search Bulgarian name, brand, ingredient…" aria-label="Search clinic medicines" value="'+esc(clinicState.query)+'"><select id="clinicCat" class="filter-select" aria-label="Filter clinical category">'+opt(["All",...new Set(CLINIC.map(d=>d.category))],clinicState.category)+'</select><select id="clinicStatus" class="filter-select" aria-label="Filter reference status">'+opt(["All","Label reference available","Review required"],clinicState.status)+'</select><button id="clinicClear" class="btn">Clear</button></div><div class="filter-count" id="clinicCount"></div><div id="clinicList"></div>';
}
function renderClinicList(){
 const matches=CLINIC.filter(d=>clinicSearch(d,clinicState.query)&&(clinicState.category==="All"||d.category===clinicState.category)&&(clinicState.status==="All"||clinicStatus(d)===clinicState.status));
 $("#clinicCount").textContent=matches.length+" clinic references";
 $("#clinicList").innerHTML=matches.length?'<div class="catalog-grid">'+matches.map(clinicCard).join("")+'</div>':empty("Try another trade name or ingredient.")
}
function bindClinicPage(){
 [["clinicQuery","query","input"],["clinicCat","category","change"],["clinicStatus","status","change"]].forEach(([id,key,event])=>$("#"+id).addEventListener(event,e=>{clinicState[key]=e.target.value;renderClinicList()}));
 $("#clinicClear").onclick=()=>{Object.assign(clinicState,{query:"",category:"All",status:"All"});render()};
 renderClinicList();
}
function clinicRefRange(r){return (r.min===r.max?r.min:r.min+"–"+r.max)+" mg/kg"}
function clinicCalcMarkup(d){
 if(!d.regimens.length)return '<div class="alert"><span>!</span><p><strong>Calculator locked for this entry.</strong> Product, species, indication, dose interval or route must be independently verified first.</p></div>';
 return '<form id="clinicCalc" novalidate><div class="form-grid"><div class="field full"><label for="clinicRegimen">Source-checked regimen</label><select id="clinicRegimen">'+d.regimens.map((r,i)=>'<option value="'+i+'">'+esc(r.species+" · "+r.indication)+'</option>').join("")+'</select><div id="clinicRefDisplay" class="ref-box"></div></div><div class="field"><label for="clinicWeight">Patient weight (kg)</label><input id="clinicWeight" type="number" step="any" min="0" placeholder="Enter kg"></div><div class="field"><label for="clinicDose">Confirmed dose (mg/kg)</label><input id="clinicDose" type="number" step="any" min="0" placeholder="Verify dose"></div><div class="field full"><label for="clinicStrength">Confirm actual product strength (mg/mL)</label><input id="clinicStrength" type="number" step="any" min="0" placeholder="Enter vial label strength"><small>Use the exact active-ingredient basis shown in the reference.</small></div></div><label class="confirm"><input type="checkbox" id="clinicConfirm"><span>I verified the actual product strength, patient species/indication, route, interval and the prescribing veterinarian’s dose.</span></label><button class="btn primary block" type="submit">Calculate one dose</button><div class="error" id="clinicError" role="alert" hidden></div><div id="clinicResult" aria-live="polite"><div class="result empty"><div class="result-label">Theoretical injection volume</div><strong>— mL</strong><div class="sub">Enter verified values.</div></div></div><p class="small-note">Volume (mL) = weight × verified mg/kg ÷ concentration (mg/mL). Theoretical result only; no rounding or administration guidance.</p></form>'
}
function clinicDetail(d){
 if(!d)return empty("Clinic reference not found.");
 return '<a class="back-link" href="#clinic">‹ Clinic medicines</a>'+header(d.name,d.brand+" · "+d.ingredient,favButton("clinic/"+d.id))+
 '<div class="row" style="margin-bottom:20px">'+badge(d.category,"teal")+badge(clinicStatus(d),d.regimens.length?"teal":"amber")+'</div>'+
 '<div class="detail-grid"><div class="stack"><section class="card"><div class="detail-block"><h2>Product identification</h2><p><strong>Active ingredient:</strong> '+esc(d.ingredient)+'</p><p><strong>Formulation:</strong> '+esc(d.form)+'</p></div><div class="detail-block"><h2>Clinical application</h2><p>'+esc(d.use)+'</p></div><div class="detail-block"><h2>Pharmacological mechanism</h2><p>'+esc(d.mechanism)+'</p></div><div class="detail-block"><h2>Original clinic note</h2><div class="alert"><span>!</span><p><strong>Unverified user-supplied note — not a dosing instruction</strong><br>'+esc(d.notes)+'</p></div></div><div class="detail-block"><h2>Reference review & corrections</h2><p>'+esc(d.review)+'</p></div></section>'+
 '<section class="card"><h2>Source links</h2>'+clinicSources(d.sourceIds)+'<p class="small-note">Sources retrieved 26 December 2026. A label from another country may differ from the current Bulgarian authorization.</p></section></div>'+
 '<div class="stack"><section class="card"><div class="card-head"><div><h2>Product dose calculator</h2><p>Only source-checked label regimens can be calculated.</p></div>'+badge(d.regimens.length?"Arithmetic only":"Locked",d.regimens.length?"teal":"amber")+'</div>'+clinicCalcMarkup(d)+'</section>'+
 (d.related&&getDrug(d.related)?'<section class="card"><h2>Generic drug reference</h2>'+drugRow(getDrug(d.related))+'<p class="small-note">Generic reference may describe a different formulation or indication.</p></section>':"")+
 '<section class="card"><h2>Conversion reminder</h2><p class="small-note" style="font-size:13px">mg = kg × mg/kg<br>mg/mL = total active mg ÷ final volume (mL)<br>mL = mg ÷ mg/mL<br>1% w/v = 10 mg/mL (only when the concentration is expressed as w/v).<br>Never infer final reconstituted volume from diluent added alone.</p></section></div></div>';
}
function clinicCompute(regimen,weight,dose,strength,confirmed){
 if(!confirmed)throw Error("Verify the regimen and actual product before calculating.");
 if(!Number.isFinite(dose)||dose<regimen.min||dose>regimen.max)throw Error("Dose is outside the displayed label reference. Recheck the indication and prescription.");
 if(!Number.isFinite(strength)||Math.abs(strength-regimen.strength)>1e-8)throw Error("Strength does not match the selected product and active-ingredient basis. Verify the vial.");
 return computeDose(weight,"kg",dose,"liquid",strength);
}
function bindClinicDetail(d){
 if(!d||!d.regimens.length)return;
 const form=$("#clinicCalc"),sel=$("#clinicRegimen"),out=$("#clinicResult"),err=$("#clinicError");
 const blank=()=>'<div class="result empty"><div class="result-label">Theoretical injection volume</div><strong>— mL</strong><div class="sub">Enter verified values.</div></div>';
 function clear(){out.innerHTML=blank();err.hidden=true;$("#clinicConfirm").checked=false}
 function current(){return d.regimens[Number(sel.value)]}
 function show(){const r=current();$("#clinicRefDisplay").innerHTML='<div class="row spread"><span class="ref-value">'+clinicRefRange(r)+'</span>'+badge(r.route,"teal")+'</div><p>'+esc(r.interval)+' · '+esc(r.strength)+' mg/mL · '+esc(r.basis)+'</p>';$("#clinicDose").value="";$("#clinicStrength").value="";clear()}
 sel.onchange=show;["clinicWeight","clinicDose","clinicStrength"].forEach(id=>$("#"+id).oninput=clear);
 $("#clinicConfirm").onchange=()=>{if(!$("#clinicConfirm").checked)out.innerHTML=blank()};
 form.onsubmit=e=>{e.preventDefault();out.innerHTML=blank();try{const r=current();const result=clinicCompute(r,Number($("#clinicWeight").value),Number($("#clinicDose").value),Number($("#clinicStrength").value),$("#clinicConfirm").checked);err.hidden=true;out.innerHTML='<div class="result"><div class="result-split"><div><div class="result-label">Mass</div><strong>'+fmt(result.mg)+' mg</strong><div class="sub">'+esc(r.basis)+'</div></div><div><div class="result-label">Theoretical volume</div><strong>'+fmt(result.quantity)+' mL</strong><div class="sub">'+fmt(result.mg)+' mg ÷ '+fmt(result.strength)+' mg/mL</div></div></div><p class="sub" style="margin-top:10px">Single theoretical dose, not rounded for administration.</p></div>'}catch(ex){err.textContent=ex.message;err.hidden=false}}
 show();
}
