window.lucide?.createIcons();
if(window.AOS && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.querySelectorAll('.cards article,.lower>div').forEach(item=>item.dataset.aos='fade-up');
  AOS.init({once:true,duration:450,offset:25});
}
const form=document.querySelector('form');
const statusBox=document.querySelector('#status');
const submitButton=form.querySelector('button');
const endpoint=window.JET_APPS_SCRIPT_URL;
if(!endpoint){
  submitButton.disabled=true;
  statusBox.textContent='As inscrições estarão disponíveis em breve.';
}
let previous='', requestId='';
form.addEventListener('input',e=>e.target.setCustomValidity?.(''));
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!endpoint || submitButton.disabled)return;
  const nome=form.nome.value.trim().replace(/\s+/g,' ');
  const telefone=form.telefone.value.replace(/\D/g,'');
  if(!/^\p{L}[^\d<>]*\s+\p{L}[^\d<>]*$/u.test(nome)){
    form.nome.setCustomValidity('Digite seu nome e sobrenome.');form.nome.reportValidity();return;
  }
  if(!/^\d{10,11}$/.test(telefone) || /[^\d\s()-]/.test(form.telefone.value)){
    form.telefone.setCustomValidity('Informe o DDD e o telefone com 10 ou 11 dígitos.');form.telefone.reportValidity();return;
  }
  const key=JSON.stringify([nome,telefone]);
  if(key!==previous){previous=key;requestId=crypto.randomUUID();}
  submitButton.disabled=true;
  statusBox.textContent='Enviando sua inscrição…';
  try{
    const response=await fetch(endpoint,{method:'POST',body:new URLSearchParams({nome,telefone,id:requestId}),credentials:'omit',signal:AbortSignal.timeout(30000)});
    const result=await response.json();
    if(!response.ok || result.ok!==true)throw Error();
    statusBox.textContent='Inscrição confirmada! Seus dados foram registrados para o JET.';
    form.reset();previous='';
  }catch{
    statusBox.textContent='Não foi possível confirmar o envio. Confira sua conexão e tente novamente.';
  }finally{submitButton.disabled=false;}
});
