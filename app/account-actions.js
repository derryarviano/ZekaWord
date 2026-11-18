// Public account actions share the app's same-origin, HttpOnly-cookie API.
const form=document.querySelector('form'),status=document.querySelector('[role=status]');
const request=async(path,data)=>{const response=await fetch('/api/'+path,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const body=await response.json();if(!response.ok)throw Error(body.error||'Please try again / Silakan coba lagi');return body};
let verificationToken=new URLSearchParams(location.hash.slice(1)).get('token');
if(verificationToken)history.replaceState(null,'',location.pathname);
form.addEventListener('submit',async event=>{event.preventDefault();const submit=form.querySelector('button[type=submit]');submit.disabled=true;try{
 const fields=new FormData(form);
 if(document.body.dataset.action==='verify'){
  if(!verificationToken)throw Error('Open the verification link from your email. / Buka tautan verifikasi dari email.');
  await request('email/verification/confirm',{token:verificationToken});verificationToken=null;
  status.textContent='Email verified. Return to WOPH to review the child-data notice before creating a cloud profile. / Email terverifikasi. Kembali ke WOPH untuk meninjau pemberitahuan data anak sebelum membuat profil cloud.';form.hidden=true;
 }else{
  const password=fields.get('password');
  await request('login',{email:fields.get('email'),password});
  await request('account/delete',{password});
  status.textContent='Account and associated server data deleted. Local data on other devices may remain; remove it on those devices too. / Akun dan data server terkait dihapus. Hapus juga data lokal yang masih ada di perangkat lain.';
  form.reset();form.hidden=true;
 }
 }catch(error){status.textContent=error.message}finally{submit.disabled=false}});
