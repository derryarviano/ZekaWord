const frame=document.querySelector('#device'),wrap=document.querySelector('#frame-wrap');let width=390,height=844;
function fit(){const scale=Math.min((innerWidth-32)/width,(innerHeight-78)/height,1);frame.style.width=width+'px';frame.style.height=height+'px';frame.style.transform=`scale(${scale})`;wrap.style.width=width*scale+'px';wrap.style.height=height*scale+'px'}
document.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{[width,height]=b.dataset.size.split(',').map(Number);fit()});addEventListener('resize',fit);fit();
addEventListener('message',e=>{if(e.origin===location.origin&&e.data?.type==='woph-review')document.body.dataset.audit=JSON.stringify(e.data)});
