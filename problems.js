(()=>{
"use strict";
const $=s=>document.querySelector(s);
const puzzles=[
 {source:"DUOLINGO CHESS · CATTURA E ATTACCA",title:"Elimina la minaccia",instruction:"Il cavallo nero sta dando scacco al tuo re. Catturalo con la regina.",fen:"4k3/8/8/8/8/5n2/6Q1/4K3 w - - 0 1",solution:"g2f3",explanation:"Ottimo! La regina cattura il cavallo che dava scacco. Prima di tutto, quando il re è sotto scacco, devi risolvere la minaccia."},
 {source:"DUOLINGO CHESS · PROMOZIONE",title:"Promuovi il pedone",instruction:"Il tuo pedone è arrivato sulla settima traversa. Portalo in promozione e scegli la regina.",fen:"7k/P7/8/8/8/8/8/4K3 w - - 0 1",solution:"a7a8q",explanation:"Esatto! Il pedone raggiunge l'ultima traversa e si promuove. Puoi scegliere regina, torre, alfiere o cavallo."},
 {source:"CHESS.COM · SCACCO MATTO",title:"Matto in una mossa",instruction:"Il Bianco muove e dà scacco matto in una sola mossa.",fen:"7k/8/5KQ1/8/8/8/8/8 w - - 0 1",solution:"g6g7",explanation:"Scacco matto! La regina dà scacco al re nero e il re bianco protegge la regina su g7."},
 {source:"CHESS.COM · FORCHETTA",title:"Forchetta di cavallo",instruction:"Sposta il cavallo in modo da attaccare contemporaneamente il re e la donna nera.",fen:"3q3k/8/8/4N3/8/8/8/K7 w - - 0 1",solution:"e5f7",explanation:"Perfetto! Da f7 il cavallo dà scacco al re in h8 e attacca anche la donna in d8: è una forchetta."},
 {source:"CHESS.COM · INFILATA",title:"Infilata di torre",instruction:"Sposta la torre sulla colonna e: dai scacco al re nero e metti la donna dietro il re sotto attacco.",fen:"4q3/8/4k3/8/8/8/R7/K7 w - - 0 1",solution:"a2e2",explanation:"Esatto! La torre dà scacco al re sulla colonna e. Quando il re si sposta, la donna nera dietro di lui resta esposta: questa tattica si chiama infilata."},
 {source:"CHESS.COM · INFILATA",title:"Infilata di alfiere",instruction:"Muovi l’alfiere in d5: metterai sotto scacco il re nero e la donna dietro di lui sulla stessa diagonale.",fen:"1q6/8/2k5/8/8/8/B7/7K w - - 0 1",solution:"a2d5",explanation:"Ben fatto! L’alfiere attacca il re in c6; dietro il re, sulla stessa diagonale, c’è la donna in b7. Quando il re si sposta, la donna resta esposta: è un’infilata."}
];
const svgNS="http://www.w3.org/2000/svg";
function pieceSvg(piece){
 const white=piece.color==="w",fill=white?"#fffaf0":"#20242c",stroke=white?"#343434":"#f2eee5";
 if(piece.type==="n"){
  const svg=document.createElementNS(svgNS,"svg");
  svg.setAttribute("viewBox","0 0 400 400");svg.setAttribute("class","puzzle-piece-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g fill="${fill}"><path d="M116 320H284V340C284 368 116 368 116 340Z"/><ellipse cx="200" cy="320" rx="84" ry="23"/><ellipse cx="200" cy="319" rx="79" ry="20" fill="${stroke}"/><ellipse cx="200" cy="315" rx="80" ry="20"/><path d="M120 308C120 282 140 274 144 264H256C260 274 280 282 280 308C280 334 120 334 120 308Z"/><ellipse cx="200" cy="264" rx="64" ry="18"/><path d="M146 258C146 218 162 186 184 158C162 162 142 174 122 184C106 192 92 184 88 168C84 154 94 142 106 130C122 114 134 94 148 76L146 46L168 62C174 54 180 46 186 42L192 64C232 72 268 106 274 162C278 202 266 234 256 258C230 270 170 270 146 258Z"/></g><g fill="${stroke}"><path d="M125 305C125 288 140 278 146 268L164 270C156 282 146 290 150 308C152 318 165 322 180 325C146 324 125 316 125 305Z"/><path d="M152 254C152 216 168 184 192 154L204 156C182 186 170 218 172 258C164 257 157 256 152 254Z"/><path d="M108 134C122 120 134 102 146 84L154 90C142 108 128 124 114 138C104 148 96 156 98 166C92 160 96 146 108 134Z"/><circle cx="144" cy="108" r="5.5"/></g><g fill="none" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M180 326C232 328 275 318 275 304C275 292 265 284 257 276"/><path d="M140 263C140 277 260 277 260 263"/><path d="M196 72C230 80 260 112 265 162C268 198 258 228 249 252C228 262 195 264 172 260"/><path d="M104 166C108 160 114 162 114 168"/><path d="M102 178C118 174 134 164 148 156"/></g><circle cx="143" cy="108" r="2.5" fill="${fill}"/>';
  svg.innerHTML=svg.innerHTML.replaceAll("${fill}",fill).replaceAll("${stroke}",stroke);
  return svg;
 }
 if(piece.type==="r"){
  const svg=document.createElementNS(svgNS,"svg");
  svg.setAttribute("viewBox","0 0 400 400");svg.setAttribute("class","puzzle-piece-svg");svg.setAttribute("aria-hidden","true");
  const main=fill,accent=stroke;
  svg.innerHTML='<g fill="'+main+'"><path d="M122 315H278V335C278 362 122 362 122 335Z"/><ellipse cx="200" cy="315" rx="78" ry="22"/><ellipse cx="200" cy="310" rx="74" ry="19"/><path d="M125 304C125 280 142 272 145 262H255C258 272 275 280 275 304C275 328 125 328 125 304Z"/><ellipse cx="200" cy="264" rx="61" ry="18"/><ellipse cx="200" cy="255" rx="57" ry="16"/><path d="M159 125H241C240 175 243 220 251 252C230 264 170 264 149 252C157 220 160 175 159 125Z"/><ellipse cx="200" cy="117" rx="56" ry="17"/><ellipse cx="200" cy="107" rx="56" ry="16"/><ellipse cx="200" cy="60" rx="59" ry="14"/><path d="M145 60H255L252 95H148Z"/><path d="M180 46C193 45 207 45 220 46V62H180Z"/><path d="M138 56C145 53 156 51 166 50V68C172 69 177 69 182 69V51C194 50 206 50 218 51V69C223 69 228 69 234 68V50C244 51 255 53 262 56L259 101C240 116 160 116 141 101Z"/></g><g fill="'+accent+'"><ellipse cx="200" cy="314" rx="73" ry="19"/><path d="M130 301C130 284 144 276 148 266L164 268C158 280 148 288 151 305C153 314 165 318 178 320C148 319 130 312 130 301Z"/></g><g fill="none" stroke="'+accent+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M178 321C228 323 270 314 270 300C270 288 260 280 253 273"/><path d="M143 263C143 277 257 277 257 263"/><path d="M147 254C147 267 253 267 253 254"/><path d="M163 130L178 132C179 180 177 222 173 255C164 254 157 252 153 249C160 218 163 175 163 130Z" fill="'+accent+'" stroke="none"/><path d="M236 130C235 178 238 220 246 249C228 258 195 260 173 256"/><path d="M148 116C148 130 252 130 252 116"/><path d="M148 106C148 119 252 119 252 106"/><path d="M182 58L182 48C194 47 206 47 218 48L218 58"/><path d="M143 58C149 55 156 54 163 53L163 71C170 72 177 72 185 72V54C195 53 205 53 215 54V72C223 72 230 72 237 71V53C244 54 251 55 257 58L254 98C236 112 164 112 146 98Z"/><path d="M142 56C149 53 157 52 165 51"/><path d="M235 51C243 52 251 53 258 56"/></g>';
  return svg;
 }
 if(piece.type==="q"){
  const svg=document.createElementNS(svgNS,"svg");
  svg.setAttribute("viewBox","0 0 400 400");svg.setAttribute("class","puzzle-piece-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g fill="'+fill+'" stroke="'+stroke+'" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"><path d="M85 245L48 118L128 228L124 85L174 220L200 85L226 220L276 85L272 228L352 118L315 245Z"/><circle cx="46" cy="92" r="24"/><circle cx="123" cy="60" r="24"/><circle cx="200" cy="60" r="24"/><circle cx="277" cy="60" r="24"/><circle cx="354" cy="92" r="24"/><path d="M82 242C150 220 250 220 318 242C318 258 304 268 298 282C235 266 165 266 102 282C96 268 82 258 82 242Z"/><path d="M102 282C165 266 235 266 298 282L314 316C240 298 160 298 86 316Z"/><path d="M86 316C160 298 240 298 314 316C320 326 314 336 306 340C316 346 318 360 306 368C245 376 155 376 94 368C82 360 84 346 94 340C86 336 80 326 86 316Z"/></g>';
  return svg;
 }
 if(piece.type==="k"){
  const svg=document.createElementNS(svgNS,"svg");
  svg.setAttribute("viewBox","0 0 400 400");svg.setAttribute("class","puzzle-piece-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g fill="' + stroke + '"><rect x="193" y="10" width="14" height="72"/><rect x="165" y="29" width="70" height="14"/><path d="M200 76C226 76 240 105 234 146C232 158 228 172 223 185C256 140 305 116 345 118C382 120 400 155 390 195C380 232 345 262 333 288L330 370C270 396 130 396 70 370L67 288C55 262 20 232 10 195C0 155 18 120 55 118C95 116 144 140 177 185C172 172 168 158 166 146C160 105 174 76 200 76Z"/></g><g fill="none" stroke="' + fill + '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M200 88C218 88 228 112 222 146C218 168 208 192 200 212C192 192 182 168 178 146C172 112 182 88 200 88Z"/><path d="M192 256C190 195 132 132 62 128C28 126 12 156 20 192C29 226 62 254 75 280"/><path d="M208 256C210 195 268 132 338 128C372 126 388 156 380 192C371 226 338 254 325 280"/><path d="M75 280C145 258 255 258 325 280"/><path d="M77 322C148 300 252 300 323 322"/><path d="M79 362C150 340 250 340 321 362"/></g>';
  return svg;
 }
 if(piece.type==="b"){
  const svg=document.createElementNS(svgNS,"svg");
  svg.setAttribute("viewBox","0 0 400 600");svg.setAttribute("class","puzzle-piece-svg");svg.setAttribute("aria-hidden","true");
  svg.style.width="65%";svg.style.height="100%";
  svg.innerHTML='<g><ellipse cx="200" cy="525" rx="122" ry="38" fill="'+stroke+'"/><path d="M83 522C83 502 130 488 195 488C235 488 270 496 290 508C265 524 210 534 155 534C110 534 83 529 83 522Z" fill="'+fill+'"/><ellipse cx="200" cy="495" rx="102" ry="32" fill="'+stroke+'"/><path d="M103 492C103 475 145 464 195 464C230 464 260 471 276 481C255 495 210 504 160 504C125 504 103 499 103 492Z" fill="'+fill+'"/><path d="M145 245C170 310 165 390 122 476C165 492 235 492 278 476C235 390 230 310 255 245Z" fill="'+stroke+'"/><path d="M164 282C172 340 162 410 126 474C142 480 158 483 175 484C205 415 222 345 216 285C212 255 160 255 164 282Z" fill="'+fill+'"/><ellipse cx="200" cy="232" rx="65" ry="22" fill="'+stroke+'"/><path d="M140 230C140 220 168 213 200 213C225 213 245 218 248 225C235 236 200 242 168 242C150 242 140 236 140 230Z" fill="'+fill+'"/><ellipse cx="200" cy="212" rx="54" ry="18" fill="'+stroke+'"/><path d="M150 210C150 202 172 196 200 196C220 196 238 200 240 206C228 215 200 220 172 220C158 220 150 215 150 210Z" fill="'+fill+'"/><path d="M200 72C185 105 140 130 140 172C140 205 168 224 200 224C232 224 260 205 260 172C260 148 245 128 230 115L218 148C214 156 202 152 204 142L218 98C210 88 204 80 200 72Z" fill="'+stroke+'"/><path d="M198 78C184 108 145 132 145 170C145 192 166 204 190 204C220 204 242 182 238 150C236 136 231 126 227 120L218 148C214 157 198 154 200 142L204 102C201 92 199 84 198 78Z" fill="'+fill+'"/><circle cx="200" cy="58" r="17" fill="'+stroke+'"/><circle cx="194" cy="52" r="5" fill="'+fill+'"/></g>';
  return svg;
 }
 if(piece.type==="p"){
  const svg=document.createElementNS(svgNS,"svg");
  svg.setAttribute("viewBox","0 0 100 100");svg.setAttribute("class","puzzle-piece-svg");svg.setAttribute("aria-hidden","true");
  svg.innerHTML='<g fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.2" stroke-linejoin="round"><circle cx="50" cy="22" r="13"/><rect x="37" y="36" width="26" height="4" rx="2"/><path d="M41 41H59C59 57.5 60 71.25 64 80H36C40 71.25 41 57.5 41 41Z"/><rect x="32" y="81" width="36" height="4" rx="2"/><rect x="27" y="86" width="46" height="7" rx="3.5"/></g>';
  return svg;
 }
 const tops={
  k:'<path d="M50 7V25 M39 16H61" stroke="CURRENT" stroke-width="6" stroke-linecap="round"/><path d="M36 31Q50 22 64 31L68 45H32Z"/>',
  q:'<path d="M31 38L25 17L39 29L50 10L61 29L75 17L69 38Z"/><circle cx="25" cy="14" r="5"/><circle cx="50" cy="7" r="5"/><circle cx="75" cy="14" r="5"/>',
  r:'<path d="M29 36V17H39V25H46V17H54V25H61V17H71V36Z"/>',
  b:'<path d="M50 9Q77 29 50 43Q23 29 50 9Z"/><path d="M42 20L58 34" stroke="CURRENT" stroke-width="4"/>',
  n:'<path d="M30 43L34 29L29 20L42 24L48 13L69 18L76 35L65 43Z"/><circle cx="61" cy="25" r="3" fill="CURRENT"/>',
  p:'<circle cx="50" cy="20" r="12"/><path d="M42 34Q50 29 58 34L64 54H36Z"/>'
 };
 const svg=document.createElementNS(svgNS,"svg");
 svg.setAttribute("viewBox","0 0 100 100");svg.setAttribute("class","puzzle-piece-svg");svg.setAttribute("aria-hidden","true");
 const top=tops[piece.type].replaceAll("CURRENT",stroke);
 svg.innerHTML=top+'<path d="M36 48Q50 54 64 48L70 72H30Z M24 76H76L82 87H18Z" /> <path d="M34 91H66" stroke="CURRENT" stroke-width="4" stroke-linecap="round"/>'.replaceAll("CURRENT",stroke);
 svg.querySelectorAll("path,circle").forEach(el=>{if(!el.getAttribute("fill"))el.setAttribute("fill",fill);el.setAttribute("stroke",stroke);el.setAttribute("stroke-width","3");el.setAttribute("stroke-linejoin","round");});
 return svg;
}
let index=0,xp=0,game=null,selected=null,solved=false,session=false;
const squareName=(r,c)=>"abcdefgh"[c]+(8-r);
function renderBoard(){
 const host=$("#puzzle-board");if(!host||!game)return;
 const board=game.board();host.innerHTML="";
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const name=squareName(r,c),piece=board[r][c],btn=document.createElement("button");
  btn.type="button";btn.className="puzzle-square "+((r+c)%2?"dark":"light");
  if(selected===name)btn.classList.add("selected");
  const legal=selected?game.moves({square:selected,verbose:true}).some(m=>m.to===name):false;
  if(legal)btn.classList.add(piece?"capture-target":"legal-target");
  btn.setAttribute("aria-label",name+(piece?" "+piece.color+" "+piece.type:" vuota"));
  if(piece)btn.append(pieceSvg(piece));
  if(c===0){const rank=document.createElement("span");rank.className="puzzle-rank";rank.textContent=8-r;btn.append(rank);}
  if(r===7){const file=document.createElement("span");file.className="puzzle-file";file.textContent="abcdefgh"[c];btn.append(file);}
  btn.addEventListener("click",()=>squareClick(name));host.append(btn);
 }
}
function renderProgress(){
 $("#puzzle-xp-bar").style.width=(xp/(puzzles.length*25)*100)+"%";
 $("#puzzle-xp-label").textContent=xp+" / "+(puzzles.length*25)+" XP";
 $("#puzzle-count").textContent="Problema "+(index+1)+" di "+puzzles.length;
}
function startOne(i){
 index=i;xp=0;session=true;$("#puzzle-catalog").hidden=true;$("#puzzle-result").hidden=true;$("#puzzle-session").hidden=false;loadPuzzle();
}
function loadPuzzle(){
 const p=puzzles[index];game=new Chess(p.fen);selected=null;solved=false;
 $("#puzzle-source").textContent=p.source;$("#puzzle-title").textContent=p.title;$("#puzzle-instruction").textContent=p.instruction;
 $("#puzzle-status").textContent="Seleziona un pezzo bianco e poi la casella di destinazione.";
 $("#puzzle-next").hidden=true;$("#puzzle-next").textContent=index===puzzles.length-1?"Termina sessione":"Prossimo problema";
 renderProgress();renderBoard();
}
function squareClick(name){
 if(!session||solved||!game)return;
 const piece=game.get(name);
 if(selected){
  const options=game.moves({square:selected,verbose:true}).filter(m=>m.to===name);
  if(options.length){
   const move=options.find(m=>m.promotion==="q")||options[0];
   const uci=move.from+move.to+(move.promotion||"");
   if(uci!==puzzles[index].solution){$("#puzzle-status").textContent="Mossa legale, ma non è la soluzione del problema. Riprova!";return;}
   game.move({from:move.from,to:move.to,promotion:move.promotion||"q"});
   solved=true;xp+=25;$("#puzzle-status").textContent=puzzles[index].explanation+" +25 XP";
   $("#puzzle-next").hidden=false;renderProgress();renderBoard();return;
  }
 }
 if(piece&&piece.color===game.turn()){selected=selected===name?null:name;$("#puzzle-status").textContent="Ora scegli una casella evidenziata.";renderBoard();}
 else if(!selected){$("#puzzle-status").textContent="Seleziona prima un pezzo bianco.";}
 else{$("#puzzle-status").textContent="Quella mossa non è legale. Scegli una casella evidenziata.";}
}
function finish(){
 session=false;$("#puzzle-session").hidden=true;$("#puzzle-result").hidden=false;
 $("#puzzle-result-score").textContent=xp+" / "+(puzzles.length*25)+" XP · "+(xp/25)+" problemi risolti correttamente.";
 try{const key="chess_academy_profile_v1",profile=JSON.parse(localStorage.getItem(key)||"{}");profile.xp=(profile.xp||0)+xp;profile.problemSessions=(profile.problemSessions||0)+1;localStorage.setItem(key,JSON.stringify(profile));}catch(e){}
}
function back(){session=false;$("#puzzle-session").hidden=true;$("#puzzle-result").hidden=true;$("#puzzle-catalog").hidden=false;}
$("#puzzle-start").addEventListener("click",()=>startOne(0));
document.querySelectorAll("[data-puzzle]").forEach(b=>b.addEventListener("click",()=>startOne(Number(b.dataset.puzzle))));
$("#puzzle-next").addEventListener("click",()=>{if(index<puzzles.length-1){index++;loadPuzzle();}else finish();});
$("#puzzle-back").addEventListener("click",back);
$("#puzzle-result-back").addEventListener("click",back);
if(typeof Chess!=="function"){$("#puzzle-start").disabled=true;$("#puzzle-status")&&($("#puzzle-status").textContent="Motore scacchistico non disponibile. Ricarica la pagina.");}
})();