/* Run from project root with macOS JavaScriptCore:
jsc tests/mock.js data.js disease-data.js clinic-data.js clinic.js app.js tests/check.js
The mock only tests JavaScript logic, not the real browser layout. */
const assert=(condition,message)=>{if(!condition)throw Error(message)};
const near=(a,b)=>Math.abs(a-b)<1e-8;
assert(DRUGS.length===18,"Expected 18 drugs");
assert(DISEASES.length===54,"Expected 54 diseases");
const unique=new Set();
for(const d of DRUGS){
 assert(!unique.has(d.id),"Duplicate drug ID: "+d.id);unique.add(d.id);
 assert(d.doses.length>0&&d.path.length===3,"Incomplete drug: "+d.id);
 for(const r of d.doses){assert(r.min>0&&r.max>=r.min&&SOURCES[r.source]&&["Dog","Cat"].includes(r.species),"Invalid regimen: "+d.id)}
 for(const s of d.sources)assert(SOURCES[s],"Missing source: "+s);
 assert(drugDetail(d).includes(d.name),"Missing drug detail output: "+d.id);
}
for(const d of DISEASES){
 for(const s of d.sources)assert(SOURCES[s],"Missing disease source: "+s);
 for(const id of d.drugs)assert(getDrug(id),"Missing related drug: "+id);
 assert(diseaseDetail(d).includes("Treatment principles"),"Missing treatment section: "+d.id)
}
assert(near(computeDose(12,"kg",1,"liquid",10).quantity,1.2),"Liquid calculation");
assert(near(computeDose(10,"kg",2.5,"tablet",10).quantity,2.5),"Tablet calculation");
assert(near(computeDose(22.0462262185,"lb",1,"none",0).mg,10),"Pounds conversion");
assert(computeDose(1,"kg",2,"none",0).quantity===null,"Mass-only mode");
for(const params of [[0,"kg",1,"none",0],[1,"kg",-1,"none",0],[1,"kg",1,"liquid",0],[Infinity,"kg",1,"none",0]]){let failed=false;try{computeDose(...params)}catch{failed=true}assert(failed,"Rejected invalid numeric input")}
assert(compare(["omeprazole","maropitant"]).includes("Why these are not interchangeable"),"Compare pathway content");
assert(queryMatch(getDrug("maropitant"),"cerenia"),"Brand search");
assert(queryMatch(getDisease("parvo"),"puppies"),"Disease search");
assert(home().includes("Dose calculator"),"Home rendering");
assert(sourcePage().includes("Reference library"),"Sources rendering");
print("PASS: "+DRUGS.length+" drugs, "+DISEASES.length+" diseases, source links, related references, dose arithmetic, conversions, negative-input rejection, search and page markup.");
/* Clinic formulary tests */
assert(CLINIC.length===31,"Expected 31 clinic references, got "+CLINIC.length);
const clinicIds=new Set();
let verifiedCount=0;
for(const d of CLINIC){
 assert(!clinicIds.has(d.id),"Duplicate clinic ID "+d.id);clinicIds.add(d.id);
 assert(d.notes&&d.review&&d.mechanism&&d.ingredient,"Missing clinic content "+d.id);
 for(const id of d.sourceIds){assert(id.startsWith("msd:")?SOURCES[id.slice(4)]:CLINIC_SOURCES[id],"Missing clinic source "+id)}
 if(d.related)assert(getDrug(d.related),"Missing generic reference "+d.id);
 const detail=clinicDetail(d);assert(detail.includes("Original clinic note")&&detail.includes("Reference review & corrections"),"Clinic detail emitted");
 if(d.regimens.length)verifiedCount++;
 else assert(detail.includes("Calculator locked"),"Review-only entry calculator must be locked "+d.id);
 for(const r of d.regimens){assert(r.min>0&&r.max>=r.min&&r.strength>0,"Invalid verified clinic reference "+d.id);const a=clinicCompute(r,10,r.min,r.strength,true);assert(near(a.quantity,10*r.min/r.strength),"Clinic calculation error "+d.id)}
}
assert(verifiedCount===7,"Unexpected number of product calculator entries: "+verifiedCount);
assert(clinicSearch(getClinic("prevomax"),"превомакс"),"Cyrillic search");
assert(clinicSearch(getClinic("prevomax"),"maropitant"),"Generic search");
assert(clinicSearch(getClinic("prevomax"),"Prevomax"),"Latin search");
assert(near(clinicCompute(getClinic("synulox").regimens[0],10,8.75,175,true).quantity,.5),"Synulox 10kg label math");
assert(near(clinicCompute(getClinic("prevomax").regimens[0],10,1,10,true).quantity,1),"Prevomax 10kg reference math");
assert(near(clinicCompute(getClinic("meloxidolor").regimens[0],10,.2,5,true).quantity,.4),"Meloxidolor initial injection math");
for(const params of [[10,17.5,175,true],[10,8.75,150,true],[10,8.75,175,false],[0,8.75,175,true]]){let failed=false;try{clinicCompute(getClinic("synulox").regimens[0],...params)}catch{failed=true}assert(failed,"Unsafe clinic arithmetic must be rejected")}
assert(!getClinic("repose").regimens.length&&!getClinic("cocktail").regimens.length,"Euthanasia & anesthesia mixture must not have calculator");
assert(clinicPage().includes("Clinic medicines"),"Clinic listing markup");
print("PASS: "+CLINIC.length+" clinic references, "+verifiedCount+" product-specific calculator entries, verified-concentration gate, confirmed-dose gate and Bulgarian/Latin search.");
const diseaseIds=new Set()
for(const d of DISEASES){
 assert(!diseaseIds.has(d.id),"Duplicate guide "+d.id);diseaseIds.add(d.id)
 for(const id of d.clinic||[])assert(getClinic(id),"Missing clinic drug "+id+" in "+d.id);
 if(d.section!=="general"){
  assert(d.transmission&&d.publicHealth&&d.riskLabel&&d.sources.length,"Incomplete infectious guide "+d.id)
  assert(diseaseDetail(d).includes("Transmission")&&diseaseDetail(d).includes("Public-health"),"Missing transmission or public health block "+d.id)
 }
}
assert(catalogData("parasites").length===27,"27 parasite guides");
assert(catalogData("infections").length===23,"23 infection guides");
assert(filterResults("parasites",{...freshFilter(),species:"Cat"}).every(d=>d.species.includes("Cat")),"Feline filter");
assert(filterResults("infections",{...freshFilter(),risk:"Zoonotic concern"}).some(d=>d.id==="leptospirosis"),"Zoonotic filter");
assert(queryMatch(getDisease("toxocara"),"Toxocara canis"),"Parasite scientific name search");
assert(diseaseSearchResults("FPV").some(d=>d.id==="panleukopenia"),"Abbreviation search");
assert(home().includes("#parasites")&&home().includes("#infections"),"Home guide links");
assert(renderCatalog("parasites").includes("Parasites")&&renderCatalog("infections").includes("Infectious diseases"),"New catalog views");
print("PASS: "+catalogData("parasites").length+" parasite and "+catalogData("infections").length+" infection guides, guide uniqueness, linked references, species/risk filters, and catalog navigation.");
