/* Original product illustrations. UI symbols come exclusively from Phosphor. */
const art=(content,cls='',label='')=>`<svg class="art ${cls}" viewBox="0 0 200 200" fill="none" stroke="var(--color-outline)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${label}">${content}</svg>`;
function wopi(cls='') {return `<img class="art character ${cls}" src="assets/wopi-professor-v1.webp" alt="Wopi, landak profesor teman belajar" width="768" height="768" draggable="false">`}
function illustration(type,cls=''){return `<img class="art ${cls}" src="assets/words/${type}-3d-v2.webp" alt="${({apple:'Apple',fish:'Fish',eyes:'Eyes',moon:'Moon'})[type]||type}" draggable="false">`}
function garden(){return `<img class="garden-art" src="assets/worlds/garden-3d-v1.webp" alt="" draggable="false">`}
