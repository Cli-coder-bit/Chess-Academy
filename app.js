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

// Coach challenge dialogue: user-provided phrases, grouped by match event.
const coachDialogues = {
  magnus: {
    name: "Magnus Carlsen 👑",
    opening: "Ciao! Pronto a sfidarmi?",
    check: "Sjekke!",
    win: "Dopo ci riuscirai.",
    loss: "Wow! Sembra che tu sei forte, anche se ho 2200 Elo!"
  },
  alex: {
    name: "Alex Laser Eyes 👁️",
    opening: "And then he sacrifices... THE ROOOOOOK",
    check: "Can he sack the queen?",
    queenSacrifice: "OH OH OH HE SACKED THE QUEEN AH AH",
    win: "ET IS AN ALIEN AND HE'S FREAKING CRAZY",
    loss: "AND NOW IM TRASH"
  },
  kit: {
    name: "Kit 🐱",
    opening: "Salve. Parrebbe che i nostri destini si siano intrecciati",
    check: "Scacco! Riuscirai a difenderti?",
    win: "MIAAAAAAAAAAAO!",
    loss: "Miaw! Sei troppo forte"
  },
  marco: {
    name: "Marco 🎩",
    opening: "Ciao. Ti stavo aspettando",
    check: "Scacco!",
    win: "Mai Arrendersi Facilmente",
    loss: "Forse dovrò chiedere aiuto a Bobby Fisher"
  },
  unga: {
    name: "Unga Bunga Tonga Bonga 🦴",
    opening: "H₃rḗǵs h₁éḱwōs-kʷe kátum gʰnénti",
    check: "UGA UGA UGA!",
    win: "EH EH UGA UGA UGA",
    loss: "UGA UGA"
  }
};
const challengePanel = $("#coach-challenge");
const challengeTitle = $("#challenge-title");
const challengeLine = $("#challenge-line");
const queenSacrificeButton = $("#queen-sacrifice-event");
let activeCoach = null;
const eventLabels = {
  check: "Scacco al re",
  win: "Vittoria del coach",
  loss: "Sconfitta del coach",
  "queen-sacrifice": "Sacrificio della regina"
};
function showCoachLine(event) {
  if (!activeCoach || !challengePanel) return;
  const coach = coachDialogues[activeCoach];
  const field = event === "queen-sacrifice" ? "queenSacrifice" : event;
  const phrase = coach[field];
  challengeLine.textContent = phrase || "Frase non ancora impostata per questo coach.";
  challengeLine.dataset.event = event;
}
$$("[data-challenge-coach]").forEach(button => button.addEventListener("click", () => {
  activeCoach = button.dataset.challengeCoach;
  const coach = coachDialogues[activeCoach];
  challengePanel.hidden = false;
  challengeTitle.textContent = "Sfida " + coach.name;
  queenSacrificeButton.hidden = activeCoach !== "alex";
  showCoachLine("opening");
  challengePanel.scrollIntoView({behavior:"smooth",block:"nearest"});
}));
$$("[data-coach-event]").forEach(button => button.addEventListener("click", () => {
  showCoachLine(button.dataset.coachEvent);
}));
