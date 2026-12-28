(()=>{
"use strict";
const $=s=>document.querySelector(s);
const puzzles=[
 {source:"DUOLINGO CHESS · CATTURA E ATTACCA",title:"Elimina la minaccia",instruction:"Il cavallo nero sta dando scacco al tuo re. Catturalo con la regina.",fen:"4k3/8/8/8/8/5n2/6Q1/4K3 w - - 0 1",solution:"g2f3",explanation:"Ottimo! La regina cattura il cavallo che dava scacco. Prima di tutto, quando il re è sotto scacco, devi risolvere la minaccia."},
 {source:"DUOLINGO CHESS · PROMOZIONE",title:"Promuovi il pedone",instruction:"Il tuo pedone è arrivato sulla settima traversa. Portalo in promozione e scegli la regina.",fen:"7k/P7/8/8/8/8/8/4K3 w - - 0 1",solution:"a7a8q",explanation:"Esatto! Il pedone raggiunge l'ultima traversa e si promuove. Puoi scegliere regina, torre, alfiere o cavallo."},
 {source:"CHESS.COM · SCACCO MATTO",title:"Matto in una mossa",instruction:"Il Bianco muove e dà scacco matto in una sola mossa.",fen:"7k/8/5KQ1/8/8/8/8/8 w - - 0 1",solution:"g6g7",explanation:"Scacco matto! La regina dà scacco al re nero e il re bianco protegge la regina su g7."},
 {source:"CHESS.COM · FORCHETTA",title:"Forchetta di cavallo",instruction:"Sposta il cavallo in modo da attaccare contemporaneamente il re e la donna nera.",fen:"3q3k/8/8/4N3/8/8/8/K7 w - - 0 1",solution:"e5f7",explanation:"Perfetto! Da f7 il cavallo dà scacco al re in h8 e attacca anche la donna in d8: è una forchetta."}
];
const glyph={wk:"♔",wq:"♕",wr:"♖",wb:"♗",wn:"♘",wp:"♙",bk:"♚",bq:"♛",br:"♜",bb:"♝",bn:"♞",bp:"♟︎"};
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
  if(piece)btn.textContent=glyph[piece.color+piece.type];
  if(c===0){const rank=document.createElement("span");rank.className="puzzle-rank";rank.textContent=8-r;btn.append(rank);}
  if(r===7){const file=document.createElement("span");file.className="puzzle-file";file.textContent="abcdefgh"[c];btn.append(file);}
  btn.addEventListener("click",()=>squareClick(name));host.append(btn);
 }
}
function renderProgress(){
 $("#puzzle-xp-bar").style.width=xp+"%";
 $("#puzzle-xp-label").textContent=xp+" / 100 XP";
 $("#puzzle-count").textContent="Problema "+(index+1)+" di 4";
}
function startOne(i){
 index=i;xp=0;session=true;$("#puzzle-catalog").hidden=true;$("#puzzle-result").hidden=true;$("#puzzle-session").hidden=false;loadPuzzle();
}
function loadPuzzle(){
 const p=puzzles[index];game=new Chess(p.fen);selected=null;solved=false;
 $("#puzzle-source").textContent=p.source;$("#puzzle-title").textContent=p.title;$("#puzzle-instruction").textContent=p.instruction;
 $("#puzzle-status").textContent="Seleziona un pezzo bianco e poi la casella di destinazione.";
 $("#puzzle-next").hidden=true;$("#puzzle-next").textContent=index===3?"Termina sessione":"Prossimo problema";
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
 $("#puzzle-result-score").textContent=xp+" / 100 XP · "+(xp/25)+" problemi risolti correttamente.";
 try{const key="chess_academy_profile_v1",profile=JSON.parse(localStorage.getItem(key)||"{}");profile.xp=(profile.xp||0)+xp;profile.problemSessions=(profile.problemSessions||0)+1;localStorage.setItem(key,JSON.stringify(profile));}catch(e){}
}
function back(){session=false;$("#puzzle-session").hidden=true;$("#puzzle-result").hidden=true;$("#puzzle-catalog").hidden=false;}
$("#puzzle-start").addEventListener("click",()=>startOne(0));
document.querySelectorAll("[data-puzzle]").forEach(b=>b.addEventListener("click",()=>startOne(Number(b.dataset.puzzle))));
$("#puzzle-next").addEventListener("click",()=>{if(index<3){index++;loadPuzzle();}else finish();});
$("#puzzle-back").addEventListener("click",back);
$("#puzzle-result-back").addEventListener("click",back);
if(typeof Chess!=="function"){$("#puzzle-start").disabled=true;$("#puzzle-status")&&($("#puzzle-status").textContent="Motore scacchistico non disponibile. Ricarica la pagina.");}
})();