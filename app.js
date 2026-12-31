const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const toast = (message) => { const el=$("#toast"); el.textContent=message; el.classList.add("show"); clearTimeout(window.__toastTimer); window.__toastTimer=setTimeout(()=>el.classList.remove("show"),2600); };

function showView(name){
  $$(".view").forEach(v=>v.classList.toggle("active",v.id===name));
  $$(".tab").forEach(t=>t.classList.toggle("active",t.dataset.view===name));
  $$(".bottom-nav-item").forEach(t=>t.classList.toggle("active",t.dataset.viewJump===name));
  window.scrollTo({top:0,behavior:"smooth"});
}
$$(".tab").forEach(btn=>btn.addEventListener("click",()=>showView(btn.dataset.view)));
const homeBrand=$(".brand");
if(homeBrand)homeBrand.addEventListener("click",event=>{event.preventDefault();showView("academy");});
let clickAudioContext=null;
function playProfileClickSound(){
  try{
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass)return;
    clickAudioContext=clickAudioContext||new AudioContextClass();
    if(clickAudioContext.state==="suspended")clickAudioContext.resume();
    const now=clickAudioContext.currentTime;
    const oscillator=clickAudioContext.createOscillator();
    const gain=clickAudioContext.createGain();
    oscillator.type="sine";
    oscillator.frequency.setValueAtTime(760,now);
    gain.gain.setValueAtTime(0.035,now);
    gain.gain.exponentialRampToValueAtTime(0.001,now+0.055);
    oscillator.connect(gain);
    gain.connect(clickAudioContext.destination);
    oscillator.start(now);
    oscillator.stop(now+0.06);
  }catch(error){}
}
$("[data-view-jump]").forEach(btn=>btn.addEventListener("click",()=>{
  if(btn.classList.contains("card-profile"))playProfileClickSound();
  showView(btn.dataset.viewJump);
  if(btn.dataset.scrollTarget)setTimeout(()=>document.getElementById(btn.dataset.scrollTarget)?.scrollIntoView({behavior:"smooth",block:"start"}),0);
}));
$$("[data-message]").forEach(btn=>btn.addEventListener("click",()=>toast(btn.dataset.message)));

const STORAGE_KEY="chess_academy_profile_v1";
let profile={name:"Giocatore",nation:""};
try{profile={...profile,...JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}")};}catch{}
function saveProfile(){localStorage.setItem(STORAGE_KEY,JSON.stringify(profile));}
function renderProfile(){
  $("#profile-name-display").textContent=profile.name||"Giocatore";
  const homeName=$("#home-player-name");
  if(homeName)homeName.textContent=profile.name||"Giocatore";
  $$(".nation").forEach(card=>card.classList.toggle("selected",card.dataset.nation===profile.nation));
  $("#nation-selected").textContent=profile.nation?"Nazione selezionata: "+profile.nation:"Nessuna nazione selezionata.";
}
$$(".nation").forEach(card=>card.addEventListener("click",()=>{
  if(card.dataset.info==="true"){window.open("https://www.chess.com/article/view/on-the-invasion-of-ukraine","_blank","noopener,noreferrer");return;}
  profile.nation=card.dataset.nation;saveProfile();renderProfile();
renderAchievements();
  toast("Nazione aggiornata!");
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
let activeCoach = Object.prototype.hasOwnProperty.call(coachDialogues, profile.selectedCoach) ? profile.selectedCoach : null;
function showCoachLine(event) {
  if (!activeCoach || !challengePanel) return;
  const coach = coachDialogues[activeCoach];
  const field = event === "queen-sacrifice" ? "queenSacrifice" : event;
  const phrase = coach[field];
  challengeLine.textContent = phrase || "Frase non ancora impostata per questo coach.";
  challengeLine.dataset.event = event;
}
const coachFooterButton = $("#coach-footer-button");
function renderCoachFooter() {
  if (!coachFooterButton) return;
  coachFooterButton.replaceChildren();
  if (!activeCoach || !coachDialogues[activeCoach]) {
    const label = document.createElement("span");
    label.innerHTML = "Scegli un<br>coach!";
    coachFooterButton.append(label);
    coachFooterButton.classList.remove("has-coach");
    coachFooterButton.setAttribute("aria-label", "Scegli un coach");
    return;
  }
  const coachButton = document.querySelector('[data-challenge-coach="' + activeCoach + '"]');
  const avatar = coachButton?.closest(".coach-card")?.querySelector(".coach-avatar");
  const sourceImage = avatar?.querySelector("img");
  if (sourceImage?.getAttribute("src")) {
    const image = document.createElement("img");
    image.className = "coach-nav-avatar";
    image.alt = "";
    image.src = sourceImage.getAttribute("src");
    coachFooterButton.append(image);
  } else {
    const fallback = document.createElement("span");
    fallback.className = "coach-nav-fallback";
    fallback.textContent = avatar?.textContent.trim() || "♟";
    coachFooterButton.append(fallback);
  }
  coachFooterButton.classList.add("has-coach");
  coachFooterButton.setAttribute("aria-label", "Sfida " + coachDialogues[activeCoach].name);
}
$$("[data-challenge-coach]").forEach(button => button.addEventListener("click", () => {
  activeCoach = button.dataset.challengeCoach;
  profile.selectedCoach = activeCoach;
  saveProfile();
  $$("[data-challenge-coach]").forEach(item => {
    const selected = item.dataset.challengeCoach === activeCoach;
    item.setAttribute("aria-pressed", String(selected));
    item.closest(".coach-card")?.classList.toggle("coach-selected", selected);
    item.textContent = selected ? "Coach selezionato ✓" : "Scegli questo coach";
  });
  renderCoachFooter();
  toast(coachDialogues[activeCoach].name + " è il tuo coach! La sua foto è ora nel footer.");
}));
renderCoachFooter();
if (activeCoach) {
  $$("[data-challenge-coach]").forEach(item => {
    const selected = item.dataset.challengeCoach === activeCoach;
    item.setAttribute("aria-pressed", String(selected));
    item.closest(".coach-card")?.classList.toggle("coach-selected", selected);
    item.textContent = selected ? "Coach selezionato ✓" : "Scegli questo coach";
  });
}

// Playable chessboard: the player is White and the selected coach is Black.
const boardElement = $("#chess-board");
const statusElement = $("#chess-status");
const turnElement = $("#game-turn");
const resultElement = $("#game-result");
const movesElement = $("#move-list");
const newGameButton = $("#new-coach-game");
const undoButton = $("#undo-coach-move");
const flipButton = $("#flip-coach-board");
const boardThemeSelect = $("#board-theme");
const boardPhotoInput = $("#board-photo-upload");
const removeBoardPhotoButton = $("#remove-board-photo");
const allowedBoardThemes = ["classic","green","blue","wood","purple","pink","custom"];
function applyBoardTheme(theme){
  const safeTheme=allowedBoardThemes.includes(theme)?theme:"classic";
  if(safeTheme==="custom"&&!profile.boardImage){toast("Prima scegli una foto!");return;}
  if(boardElement){
    boardElement.dataset.theme=safeTheme;
    boardElement.style.backgroundImage=safeTheme==="custom"?'url("'+profile.boardImage+'")':"";
    boardElement.style.backgroundSize="cover";
    boardElement.style.backgroundPosition="center";
  }
  if(boardThemeSelect)boardThemeSelect.value=safeTheme;
  profile.boardTheme=safeTheme;
  saveProfile();
}
function loadBoardPhoto(){
  if(!boardPhotoInput)return;
  boardPhotoInput.addEventListener("change",()=>{
    const file=boardPhotoInput.files&&boardPhotoInput.files[0];
    if(!file)return;
    if(!file.type.startsWith("image/")){toast("Seleziona un file immagine.");return;}
    const reader=new FileReader();
    reader.onload=()=>{
      const img=new Image();
      img.onload=()=>{
        const canvas=document.createElement("canvas");
        const scale=Math.min(1,1200/Math.max(img.width,img.height));
        canvas.width=Math.max(1,Math.round(img.width*scale));
        canvas.height=Math.max(1,Math.round(img.height*scale));
        const ctx=canvas.getContext("2d");
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        profile.boardImage=canvas.toDataURL("image/jpeg",0.78);
        applyBoardTheme("custom");
        renderChessBoard();
        toast("Foto applicata alla scacchiera!");
      };
      img.onerror=()=>toast("Impossibile leggere questa immagine.");
      img.src=reader.result;
    };
    reader.onerror=()=>toast("Impossibile caricare la foto.");
    reader.readAsDataURL(file);
  });
}
if(boardThemeSelect){
  boardThemeSelect.value=allowedBoardThemes.includes(profile.boardTheme)?profile.boardTheme:"classic";
  boardThemeSelect.addEventListener("change",()=>{applyBoardTheme(boardThemeSelect.value);renderChessBoard();toast("Sfondo della scacchiera aggiornato!");});
}
loadBoardPhoto();
if(removeBoardPhotoButton)removeBoardPhotoButton.addEventListener("click",()=>{
  delete profile.boardImage;
  if(boardPhotoInput)boardPhotoInput.value="";
  applyBoardTheme("classic");
  renderChessBoard();
  toast("Foto rimossa. Tema classico ripristinato.");
});
const pieceGlyphs = {
  w: {k:"♔",q:"♕",r:"♖",b:"♗",n:"♘",p:""},
  b: {k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:""}
};
function createKnightSvg(color){
  const white=color==="w",main=white?"#ffffff":"#000000",accent=white?"#000000":"#ffffff";
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 400 400");svg.setAttribute("class","chess-knight-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g fill="${main}"><path d="M116 320H284V340C284 368 116 368 116 340Z"/><ellipse cx="200" cy="320" rx="84" ry="23"/><ellipse cx="200" cy="319" rx="79" ry="20" fill="${accent}"/><ellipse cx="200" cy="315" rx="80" ry="20"/><path d="M120 308C120 282 140 274 144 264H256C260 274 280 282 280 308C280 334 120 334 120 308Z"/><ellipse cx="200" cy="264" rx="64" ry="18"/><path d="M146 258C146 218 162 186 184 158C162 162 142 174 122 184C106 192 92 184 88 168C84 154 94 142 106 130C122 114 134 94 148 76L146 46L168 62C174 54 180 46 186 42L192 64C232 72 268 106 274 162C278 202 266 234 256 258C230 270 170 270 146 258Z"/></g><g fill="${accent}"><path d="M125 305C125 288 140 278 146 268L164 270C156 282 146 290 150 308C152 318 165 322 180 325C146 324 125 316 125 305Z"/><path d="M152 254C152 216 168 184 192 154L204 156C182 186 170 218 172 258C164 257 157 256 152 254Z"/><path d="M108 134C122 120 134 102 146 84L154 90C142 108 128 124 114 138C104 148 96 156 98 166C92 160 96 146 108 134Z"/><circle cx="144" cy="108" r="5.5"/></g><g fill="none" stroke="${accent}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M180 326C232 328 275 318 275 304C275 292 265 284 257 276"/><path d="M140 263C140 277 260 277 260 263"/><path d="M196 72C230 80 260 112 265 162C268 198 258 228 249 252C228 262 195 264 172 260"/><path d="M104 166C108 160 114 162 114 168"/><path d="M102 178C118 174 134 164 148 156"/></g><circle cx="143" cy="108" r="2.5" fill="${main}"/>';
  svg.style.width="88%";svg.style.height="88%";svg.style.pointerEvents="none";
  svg.innerHTML=svg.innerHTML.replaceAll("${main}",main).replaceAll("${accent}",accent);
  return svg;
}
function createRookSvg(color){
  const white=color==="w",main=white?"#ffffff":"#000000",accent=white?"#222222":"#ffffff";
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 400 400");svg.setAttribute("class","chess-rook-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g fill="'+main+'"><path d="M122 315H278V335C278 362 122 362 122 335Z"/><ellipse cx="200" cy="315" rx="78" ry="22"/><ellipse cx="200" cy="310" rx="74" ry="19"/><path d="M125 304C125 280 142 272 145 262H255C258 272 275 280 275 304C275 328 125 328 125 304Z"/><ellipse cx="200" cy="264" rx="61" ry="18"/><ellipse cx="200" cy="255" rx="57" ry="16"/><path d="M159 125H241C240 175 243 220 251 252C230 264 170 264 149 252C157 220 160 175 159 125Z"/><ellipse cx="200" cy="117" rx="56" ry="17"/><ellipse cx="200" cy="107" rx="56" ry="16"/><ellipse cx="200" cy="60" rx="59" ry="14"/><path d="M145 60H255L252 95H148Z"/><path d="M180 46C193 45 207 45 220 46V62H180Z"/><path d="M138 56C145 53 156 51 166 50V68C172 69 177 69 182 69V51C194 50 206 50 218 51V69C223 69 228 69 234 68V50C244 51 255 53 262 56L259 101C240 116 160 116 141 101Z"/></g><g fill="'+accent+'"><ellipse cx="200" cy="314" rx="73" ry="19"/><path d="M130 301C130 284 144 276 148 266L164 268C158 280 148 288 151 305C153 314 165 318 178 320C148 319 130 312 130 301Z"/></g><g fill="none" stroke="'+accent+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M178 321C228 323 270 314 270 300C270 288 260 280 253 273"/><path d="M143 263C143 277 257 277 257 263"/><path d="M147 254C147 267 253 267 253 254"/><path d="M163 130L178 132C179 180 177 222 173 255C164 254 157 252 153 249C160 218 163 175 163 130Z" fill="'+accent+'" stroke="none"/><path d="M236 130C235 178 238 220 246 249C228 258 195 260 173 256"/><path d="M148 116C148 130 252 130 252 116"/><path d="M148 106C148 119 252 119 252 106"/><path d="M182 58L182 48C194 47 206 47 218 48L218 58"/><path d="M143 58C149 55 156 54 163 53L163 71C170 72 177 72 185 72V54C195 53 205 53 215 54V72C223 72 230 72 237 71V53C244 54 251 55 257 58L254 98C236 112 164 112 146 98Z"/><path d="M142 56C149 53 157 52 165 51"/><path d="M235 51C243 52 251 53 258 56"/></g>';
  svg.style.width="88%";svg.style.height="88%";svg.style.pointerEvents="none";
  return svg;
}
function createQueenSvg(color){
  const white=color==="w",fill=white?"#ffffff":"#000000",stroke=white?"#000000":"#ffffff";
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 400 400");svg.setAttribute("class","chess-queen-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g fill="'+fill+'" stroke="'+stroke+'" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><path d="M85 245L48 118L128 228L124 85L174 220L200 85L226 220L276 85L272 228L352 118L315 245Z"/><circle cx="46" cy="92" r="24"/><circle cx="123" cy="60" r="24"/><circle cx="200" cy="60" r="24"/><circle cx="277" cy="60" r="24"/><circle cx="354" cy="92" r="24"/><path d="M82 242C150 220 250 220 318 242C318 258 304 268 298 282C235 266 165 266 102 282C96 268 82 258 82 242Z"/><path d="M102 282C165 266 235 266 298 282L314 316C240 298 160 298 86 316Z"/><path d="M86 316C160 298 240 298 314 316C320 326 314 336 306 340C316 346 318 360 306 368C245 376 155 376 94 368C82 360 84 346 94 340C86 336 80 326 86 316Z"/></g>';
  svg.style.width="88%";svg.style.height="88%";svg.style.pointerEvents="none";
  return svg;
}
function createKingSvg(color){
  const white=color==="w",fill=white?"#ffffff":"#000000",cut=white?"#1c222e":"#ffffff";
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 400 400");svg.setAttribute("class","chess-king-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g fill="' + fill + '"><rect x="193" y="10" width="14" height="72"/><rect x="165" y="29" width="70" height="14"/><path d="M200 76C226 76 240 105 234 146C232 158 228 172 223 185C256 140 305 116 345 118C382 120 400 155 390 195C380 232 345 262 333 288L330 370C270 396 130 396 70 370L67 288C55 262 20 232 10 195C0 155 18 120 55 118C95 116 144 140 177 185C172 172 168 158 166 146C160 105 174 76 200 76Z"/></g><g fill="none" stroke="' + cut + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M200 88C218 88 228 112 222 146C218 168 208 192 200 212C192 192 182 168 178 146C172 112 182 88 200 88Z"/><path d="M192 256C190 195 132 132 62 128C28 126 12 156 20 192C29 226 62 254 75 280"/><path d="M208 256C210 195 268 132 338 128C372 126 388 156 380 192C371 226 338 254 325 280"/><path d="M75 280C145 258 255 258 325 280"/><path d="M77 322C148 300 252 300 323 322"/><path d="M79 362C150 340 250 340 321 362"/></g>';
  svg.style.width="88%";svg.style.height="88%";svg.style.pointerEvents="none";
  return svg;
}
function createBishopSvg(color){
  const white=color==="w",fill=white?"#ffffff":"#1c222e",dark=white?"#1c222e":"#ffffff";
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 400 600");svg.setAttribute("class","chess-bishop-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g><ellipse cx="200" cy="525" rx="122" ry="38" fill="'+dark+'"/><path d="M83 522C83 502 130 488 195 488C235 488 270 496 290 508C265 524 210 534 155 534C110 534 83 529 83 522Z" fill="'+fill+'"/><ellipse cx="200" cy="495" rx="102" ry="32" fill="'+dark+'"/><path d="M103 492C103 475 145 464 195 464C230 464 260 471 276 481C255 495 210 504 160 504C125 504 103 499 103 492Z" fill="'+fill+'"/><path d="M145 245C170 310 165 390 122 476C165 492 235 492 278 476C235 390 230 310 255 245Z" fill="'+dark+'"/><path d="M164 282C172 340 162 410 126 474C142 480 158 483 175 484C205 415 222 345 216 285C212 255 160 255 164 282Z" fill="'+fill+'"/><ellipse cx="200" cy="232" rx="65" ry="22" fill="'+dark+'"/><path d="M140 230C140 220 168 213 200 213C225 213 245 218 248 225C235 236 200 242 168 242C150 242 140 236 140 230Z" fill="'+fill+'"/><ellipse cx="200" cy="212" rx="54" ry="18" fill="'+dark+'"/><path d="M150 210C150 202 172 196 200 196C220 196 238 200 240 206C228 215 200 220 172 220C158 220 150 215 150 210Z" fill="'+fill+'"/><path d="M200 72C185 105 140 130 140 172C140 205 168 224 200 224C232 224 260 205 260 172C260 148 245 128 230 115L218 148C214 156 202 152 204 142L218 98C210 88 204 80 200 72Z" fill="'+dark+'"/><path d="M198 78C184 108 145 132 145 170C145 192 166 204 190 204C220 204 242 182 238 150C236 136 231 126 227 120L218 148C214 157 198 154 200 142L204 102C201 92 199 84 198 78Z" fill="'+fill+'"/><circle cx="200" cy="58" r="17" fill="'+dark+'"/><circle cx="194" cy="52" r="5" fill="'+fill+'"/></g>';
  svg.style.width="65%";svg.style.height="100%";svg.style.pointerEvents="none";
  return svg;
}
function createPawnSvg(color){
  const white=color==="w",fill=white?"#fffaf0":"#20242c",stroke=white?"#343434":"#f2eee5";
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 400 400");svg.setAttribute("class","chess-pawn-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g fill="'+fill+'" stroke="'+stroke+'" stroke-width="4" stroke-linejoin="round"><circle cx="200" cy="88" r="52"/><rect x="148" y="144" width="104" height="16" rx="8"/><path d="M164 164H236C236 230 240 285 256 320H144C160 285 164 230 164 164Z"/><rect x="128" y="324" width="144" height="16" rx="8"/><rect x="108" y="344" width="184" height="28" rx="14"/></g>';
  svg.style.width="78%";svg.style.height="78%";svg.style.pointerEvents="none";
  return svg;
}
const pieceValues = {p:100,n:320,b:335,r:500,q:900,k:20000};
let chessGame = null;
let selectedSquare = null;
let legalTargets = [];
let boardFlipped = false;
let coachThinking = false;
let gameFinished = false;
let coachGameToken = 0;
const coachSkill = {magnus:0,alex:18,kit:75,marco:190,unga:999};

function squareName(row,col){return "abcdefgh"[col]+(8-row);}
function evaluateForBlack(){
  let score=0;
  const position=chessGame.board();
  position.forEach((rank,row)=>rank.forEach((piece,col)=>{
    if(!piece)return;
    const sign=piece.color==="b"?1:-1;
    const centerBonus=(3.5-Math.abs(3.5-col))+(3.5-Math.abs(3.5-row));
    let positional=piece.type==="p"?centerBonus*3:piece.type==="n"||piece.type==="b"?centerBonus*5:0;
    score+=sign*(pieceValues[piece.type]+positional);
  }));
  if(chessGame.in_checkmate()) score+=chessGame.turn()==="w"?100000:-100000;
  return score;
}
function chooseCoachMove(){
  const moves=chessGame.moves({verbose:true});
  if(!moves.length)return null;
  if(activeCoach==="unga") return moves[Math.floor(Math.random()*moves.length)];
  const scored=moves.map(move=>{
    chessGame.move({from:move.from,to:move.to,promotion:"q"});
    let score;
    if(chessGame.game_over()) score=evaluateForBlack();
    else {
      const replies=chessGame.moves({verbose:true});
      if(!replies.length) score=evaluateForBlack();
      else {
        let worstForBlack=Infinity;
        for(const reply of replies){
          chessGame.move({from:reply.from,to:reply.to,promotion:"q"});
          worstForBlack=Math.min(worstForBlack,evaluateForBlack());
          chessGame.undo();
        }
        score=worstForBlack;
      }
    }
    chessGame.undo();
    const noise=coachSkill[activeCoach]||0;
    score+=(Math.random()-.5)*noise*2;
    return {move,score};
  });
  scored.sort((a,b)=>b.score-a.score);
  if(activeCoach==="marco") return scored[Math.min(scored.length-1,Math.floor(Math.random()*Math.min(8,scored.length)))].move;
  if(activeCoach==="kit") return scored[Math.floor(Math.random()*Math.min(4,scored.length))].move;
  return scored[0].move;
}
function updateMoveList(){
  if(!movesElement)return;
  movesElement.innerHTML="";
  const history=chessGame.history();
  for(let i=0;i<history.length;i+=2){
    const li=document.createElement("li");
    li.textContent=(Math.floor(i/2)+1)+". "+history[i]+(history[i+1]?"   "+history[i+1]:"");
    movesElement.appendChild(li);
  }
}
function renderChessBoard(){
  if(!boardElement||!chessGame)return;
  boardElement.dataset.theme=allowedBoardThemes.includes(profile.boardTheme)?profile.boardTheme:"classic";
  boardElement.style.backgroundImage=profile.boardTheme==="custom"&&profile.boardImage?'url("'+profile.boardImage+'")':"";
  boardElement.style.backgroundSize="cover";
  boardElement.style.backgroundPosition="center";
  boardElement.innerHTML="";
  const position=chessGame.board();
  const rows=boardFlipped?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
  const cols=boardFlipped?[7,6,5,4,3,2,1,0]:[0,1,2,3,4,5,6,7];
  rows.forEach(row=>cols.forEach(col=>{
    const square=squareName(row,col);
    const piece=position[row][col];
    const button=document.createElement("button");
    button.type="button";
    button.className="chess-square "+((row+col)%2===0?"light":"dark");
    button.setAttribute("aria-label",square+(piece?" "+(piece.color==="w"?"pezzo bianco":"pezzo nero"):""));
    button.dataset.square=square;
    if(selectedSquare===square)button.classList.add("selected");
    if(legalTargets.includes(square))button.classList.add("legal-target");
    if(legalTargets.includes(square)&&piece)button.classList.add("capture-target");
    if(piece){if(piece.type==="p")button.appendChild(createPawnSvg(piece.color));else if(piece.type==="b")button.appendChild(createBishopSvg(piece.color));else if(piece.type==="k")button.appendChild(createKingSvg(piece.color));else if(piece.type==="q")button.appendChild(createQueenSvg(piece.color));else if(piece.type==="r")button.appendChild(createRookSvg(piece.color));else if(piece.type==="n")button.appendChild(createKnightSvg(piece.color));else button.textContent=pieceGlyphs[piece.color][piece.type];}
    button.disabled=coachThinking||gameFinished||chessGame.turn()!=="w";
    button.addEventListener("click",()=>handleBoardSquare(square));
    boardElement.appendChild(button);
  }));
  turnElement.textContent=gameFinished?"Partita terminata":coachThinking?"Il coach sta pensando…":chessGame.turn()==="w"?"Tocca a te — Bianchi":"Tocca al coach — Neri";
  updateMoveList();
}
function finishChessGame(){
  if(gameFinished)return;
  gameFinished=true;
  coachThinking=false;
  const coachWon=chessGame.turn()==="w"&&chessGame.in_checkmate();
  const playerWon=chessGame.turn()==="b"&&chessGame.in_checkmate();
  if(coachWon){
    statusElement.textContent="Scacco matto! "+coachDialogues[activeCoach].name+" vince.";
    resultElement.textContent="Vince il coach";
    showCoachLine("win");
  }else if(playerWon){
    statusElement.textContent="SCACCO MATTO! Hai sconfitto "+coachDialogues[activeCoach].name+"!";
    resultElement.textContent="Hai vinto!";
    showCoachLine("loss");
  }else{
    statusElement.textContent=chessGame.in_stalemate()?"Patta per stallo.":chessGame.in_draw()?"Partita patta.":"Partita terminata.";
    resultElement.textContent="Patta";
  }
  renderChessBoard();
  awardMatchAchievements(playerWon ? "win" : coachWon ? "loss" : "draw");
}
const achievementCatalog = [
  {id:"Prima Partita",icon:"🏅",title:"Prima Partita",description:"Completa la tua prima partita."},
  {id:"Prima Vittoria",icon:"🏆",title:"Prima Vittoria",description:"Vinci la tua prima partita."},
  {id:"Prima Sconfitta",icon:"🎖️",title:"Prima Sconfitta",description:"Completa la tua prima sconfitta."},
  {id:"5 Vittorie",icon:"🔥",title:"5 Vittorie",description:"Raggiungi cinque vittorie."},
  {id:"Matto con la Donna",icon:"👑",title:"Matto con la Donna",description:"Dai scacco matto con la regina."},
  {id:"Vinci contro magnus",icon:"👑",title:"Vinci contro Magnus",description:"Sconfiggi Magnus Carlsen."},
  {id:"Vinci contro alex",icon:"👁️",title:"Vinci contro Alex",description:"Sconfiggi Alex Laser Eyes."},
  {id:"Vinci contro kit",icon:"🐱",title:"Vinci contro Kit",description:"Sconfiggi Kit."},
  {id:"Vinci contro marco",icon:"🎩",title:"Vinci contro Marco",description:"Sconfiggi Marco."},
  {id:"Vinci contro unga",icon:"🦴",title:"Vinci contro Unga Bunga",description:"Sconfiggi Unga Bunga Tonga Bonga."}
];
renderAchievements();
function renderAchievements(){
  const container=$("#achievement-list");
  if(!container)return;
  const earned=Array.isArray(profile.achievements)?profile.achievements:[];
  container.innerHTML="";
  achievementCatalog.forEach(item=>{
    const unlocked=earned.includes(item.id);
    const card=document.createElement("article");
    card.className="achievement-card"+(unlocked?" unlocked":" locked");
    const icon=document.createElement("span");
    icon.className="achievement-icon";
    icon.textContent=unlocked?item.icon:"🔒";
    const title=document.createElement("strong");
    title.textContent=item.title;
    const description=document.createElement("span");
    description.textContent=unlocked?item.description:"Non ancora sbloccato";
    card.append(icon,title,description);
    container.appendChild(card);
  });
  const count=$("#achievement-count");
  if(count)count.textContent=earned.length+" / "+achievementCatalog.length+" sbloccati";
}
function awardMatchAchievements(outcome){
  const earned=Array.isArray(profile.achievements)?profile.achievements:[];
  const newlyEarned=[];
  const unlock=(id,label)=>{
    if(!earned.includes(id)){earned.push(id);newlyEarned.push(label);}
  };
  profile.stats=profile.stats||{games:0,wins:0,losses:0,draws:0};
  profile.stats.games=(profile.stats.games||0)+1;
  unlock("Prima Partita","🏅 Prima Partita");
  if(outcome==="win"){
    profile.stats.wins=(profile.stats.wins||0)+1;
    unlock("Prima Vittoria","🏆 Prima Vittoria");
    unlock("Vinci contro "+activeCoach,"🏅 Vinci contro "+coachDialogues[activeCoach].name);
    if(profile.stats.wins>=5)unlock("5 Vittorie","🔥 5 Vittorie");
    const finalMove=chessGame.history({verbose:true}).slice(-1)[0];
    if(finalMove&&finalMove.piece==="q")unlock("Matto con la Donna","👑 Matto con la Donna");
  }else if(outcome==="loss"){
    profile.stats.losses=(profile.stats.losses||0)+1;
    unlock("Prima Sconfitta","🎖️ Prima Sconfitta");
  }else{
    profile.stats.draws=(profile.stats.draws||0)+1;
  }
  profile.achievements=earned;
  saveProfile();
  renderAchievements();
  newlyEarned.forEach((name,index)=>{
    window.setTimeout(()=>toast("Nuovo badge sbloccato: "+name+"!"),index*2600);
  });
}
function handleBoardSquare(square){
  if(!chessGame||gameFinished||coachThinking||chessGame.turn()!=="w")return;
  const piece=chessGame.get(square);
  if(selectedSquare&&legalTargets.includes(square)){
    const originPiece=chessGame.get(selectedSquare);
    const targetPiece=chessGame.get(square);
    // Safety guard: never allow a move onto a square occupied by a friendly piece.
    if(!originPiece||originPiece.color!=="w"||(targetPiece&&targetPiece.color===originPiece.color)){
      selectedSquare=null;legalTargets=[];
      statusElement.textContent="Mossa non valida: non puoi catturare un tuo pezzo.";
      renderChessBoard();
      return;
    }
    const move=chessGame.move({from:selectedSquare,to:square,promotion:"q"});
    selectedSquare=null;legalTargets=[];
    if(move){
      renderChessBoard();
      if(chessGame.in_checkmate()||chessGame.game_over()){finishChessGame();return;}
      if(chessGame.in_check())showCoachLine("check");
      statusElement.textContent="Hai giocato "+move.san+".";
      window.setTimeout(playCoachTurn,350);
    }
    return;
  }
  if(piece&&piece.color==="w"){
    selectedSquare=square;
    legalTargets=chessGame.moves({square,verbose:true}).map(move=>move.to);
  }else{
    selectedSquare=null;legalTargets=[];
  }
  renderChessBoard();
}
function playCoachTurn(){
  if(!chessGame||gameFinished||chessGame.turn()!=="b")return;
  coachThinking=true;
  renderChessBoard();
  statusElement.textContent=coachDialogues[activeCoach].name+" sta scegliendo una mossa…";
  const token=coachGameToken;
  window.setTimeout(()=>{
    if(token!==coachGameToken||!chessGame||gameFinished)return;
    const move=chooseCoachMove();
    coachThinking=false;
    if(!move){finishChessGame();return;}
    const coachOrigin=chessGame.get(move.from);
    const coachTarget=chessGame.get(move.to);
    if(!coachOrigin||coachOrigin.color!=="b"||(coachTarget&&coachTarget.color===coachOrigin.color)){
      statusElement.textContent="Mossa del coach non valida: turno annullato.";
      renderChessBoard();
      return;
    }
    const played=chessGame.move({from:move.from,to:move.to,promotion:"q"});
    renderChessBoard();
    if(chessGame.in_checkmate()||chessGame.game_over()){finishChessGame();return;}
    if(chessGame.in_check()){
      showCoachLine("check");
      statusElement.textContent=coachDialogues[activeCoach].name+" dà scacco! "+played.san;
    }else{
      statusElement.textContent=coachDialogues[activeCoach].name+" gioca "+played.san+". Tocca a te.";
    }
  },180);
}
function startCoachGame(){
  if(typeof Chess!=="function"){
    statusElement.textContent="Il motore degli scacchi non è stato caricato. Controlla la connessione e ricarica la pagina.";
    return;
  }
  coachGameToken++;
  chessGame=new Chess();
  selectedSquare=null;legalTargets=[];coachThinking=false;gameFinished=false;boardFlipped=false;
  resultElement.textContent="Partita nuova";
  statusElement.textContent="Partita iniziata! Tu giochi con i Bianchi.";
  renderChessBoard();
}
if(newGameButton)newGameButton.addEventListener("click",startCoachGame);
if(undoButton)undoButton.addEventListener("click",()=>{
  if(!chessGame||coachThinking||chessGame.history().length===0)return;
  chessGame.undo();
  if(chessGame.turn()==="b"&&chessGame.history().length)chessGame.undo();
  coachGameToken++;selectedSquare=null;legalTargets=[];gameFinished=false;coachThinking=false;
  resultElement.textContent="Mossa annullata";
  statusElement.textContent="Mossa annullata. Tocca a te.";
  renderChessBoard();
});
if(flipButton)flipButton.addEventListener("click",()=>{boardFlipped=!boardFlipped;renderChessBoard();});
if (coachFooterButton) coachFooterButton.addEventListener("click", () => {
  if (!activeCoach) {
    toast("Scegli prima il tuo coach!");
    return;
  }
  const coach = coachDialogues[activeCoach];
  challengePanel.hidden = false;
  challengeTitle.textContent = "Sfida " + coach.name;
  showCoachLine("opening");
  startCoachGame();
  challengePanel.scrollIntoView({behavior:"smooth",block:"nearest"});
});
