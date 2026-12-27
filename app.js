const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const toast = (message) => { const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(window.__toastTimer); window.__toastTimer=setTimeout(()=>el.classList.remove("show"),2600); };

function showView(name){
  $$(".view").forEach(v=>v.classList.toggle("active",v.id===name));
  $$(".tab").forEach(t=>t.classList.toggle("active",t.dataset.view===name));
  window.scrollTo({top:0,behavior:"smooth"});
}
$$(".tab").forEach(btn=>btn.addEventListener("click",()=>showView(btn.dataset.view)));
$$("[data-view-jump]").forEach(btn=>btn.addEventListener("click",()=>showView(btn.dataset.viewJump)));
$$("[data-message]").forEach(btn=>btn.addEventListener("click",()=>toast(btn.dataset.message)));

const STORAGE_KEY="chess_academy_profile_v1";
let profile={name:"Giocatore",badge:"Matto da Regina",nation:""};
try{profile={...profile,...JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")};}catch{}
function saveProfile(){localStorage.setItem(STORAGE_KEY,JSON.stringify(profile));}
function renderProfile(){
  $("#profile-name-display").textContent=profile.name||"Giocatore";
  $("#profile-badge-display").textContent=profile.badge||"Nessuno";
  $("#player-name").value=profile.name==="Giocatore"?"":profile.name;
  $$(".badge-card").forEach(card=>card.classList.toggle("selected",card.dataset.badge===profile.badge));
  $$(".nation").forEach(card=>card.classList.toggle("selected",card.dataset.nation===profile.nation));
  $("#nation-selected").textContent=profile.nation?"Nazione selezionata: "+profile.nation:"Nessuna nazione selezionata.";
}
$("#player-name").addEventListener("input",e=>{profile.name=e.target.value.trim()||"Giocatore";saveProfile();$("#profile-name-display").textContent=profile.name;});
$$(".badge-card").forEach(card=>card.addEventListener("click",()=>{profile.badge=card.dataset.badge;saveProfile();renderProfile();toast("Badge del profilo aggiornato!");}));
$$(".nation").forEach(card=>card.addEventListener("click",()=>{
  if(card.dataset.info==="true"){window.open("https://www.chess.com/article/view/on-the-invasion-of-ukraine","_blank","noopener,noreferrer");return;}
  profile.nation=card.dataset.nation;saveProfile();renderProfile();
  if(card.dataset.noBadge==="true")toast("Voce selezionata: non assegna il badge nazionale.");
  else toast("Nazione aggiornata!");
}));
$("#nation-search").addEventListener("input",e=>{
  const q=e.target.value.toLocaleLowerCase("it");
  $$(".nation").forEach(n=>n.hidden=!n.dataset.nation.toLocaleLowerCase("it").includes(q));
});
renderProfile();

// Screen sharing is deliberately opt-in and local-only in this prototype.
let activeStream=null;
const shareButton=$("#share-screen"), stopButton=$("#stop-screen"), preview=$("#screen-preview"), status=$("#screen-status");
function stopShare(){
  if(activeStream){activeStream.getTracks().forEach(track=>track.stop());activeStream=null;}
  preview.srcObject=null;preview.hidden=true;shareButton.disabled=false;stopButton.disabled=true;
  status.textContent="Schermo non condiviso.";
}
shareButton.addEventListener("click",async()=>{
  if(!navigator.mediaDevices?.getDisplayMedia){status.textContent="Questo browser o dispositivo non supporta la condivisione dello schermo.";toast("Condivisione schermo non supportata.");return;}
  try{
    activeStream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:15},audio:false});
    preview.srcObject=activeStream;preview.hidden=false;shareButton.disabled=true;stopButton.disabled=false;
    status.textContent="Condivisione attiva: anteprima visibile solo in questa pagina.";
    activeStream.getVideoTracks()[0]?.addEventListener("ended",stopShare,{once:true});
  }catch(error){
    status.textContent=error?.name==="NotAllowedError"?"Condivisione annullata: nessun accesso allo schermo.":"Impossibile avviare la condivisione in questo browser.";
  }
});
stopButton.addEventListener("click",stopShare);
window.addEventListener("pagehide",stopShare);