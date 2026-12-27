/* Lightweight JavaScriptCore environment, only for unit checks. */
const element = {innerHTML:"",hidden:true,value:"",textContent:"",classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},removeAttribute(){}};
const document={querySelector(){return element},querySelectorAll(){return []},addEventListener(){},activeElement:{tagName:"BODY"}};
const window={addEventListener(){},scrollTo(){}};
const location={hash:"#sources"};
const localStorage={getItem(){return null},setItem(){}};
