"use strict";

const checkers=new ChineseCheckers();
const board=document.getElementById("checkers-board");
const statusLine=document.getElementById("status");
const undo=document.getElementById("undo");
const restart=document.getElementById("restart");
const hint=document.getElementById("move-hint");
const ns="http://www.w3.org/2000/svg";
let moves=checkers.history;
let localMode=!!cpu.level;
let selected=null;
const nextColor=()=>checkers.turn===0?"红":"蓝";
const activeTurn=()=>(!cpu.level || checkers.turn===0) && checkers.winner===null && !checkers.blocked && (localMode || room.phase==="playing" && room.color===nextColor());
function element(tag,attrs,text) {
  const item=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))item.setAttribute(key,value);
  if(text!==undefined)item.textContent=text;
  return item;
}
function position(key) {
  const {q,r}=checkers.cells.get(key);
  return [360+(q+r/2)*46,380+r*40];
}
function drawBoard() {
  board.replaceChildren();
  const defs=element("defs",{});
  for(const [id,light,dark] of [["red","#ffbcb0","#b82f34"],["blue","#b5eaff","#176caa"],["hole","#edf1e6","#c2cdbb"]]) {
    const gradient=element("radialGradient",{id,cx:"30%",cy:"25%",r:"75%"});
    gradient.append(element("stop",{offset:"0%","stop-color":light}),element("stop",{offset:"100%","stop-color":dark}));
    defs.append(gradient);
  }
  board.append(defs);
  board.append(element("rect",{x:5,y:5,width:710,height:750,rx:26,fill:"#f6f4e8",stroke:"#b1c2ae","stroke-width":2}));
  const triangles=[
    ["4,-8","0,-4","4,-4"],["-4,8","-4,4","0,4"],
    ["8,-4","4,-4","4,0"],["4,4","4,0","0,4"],
    ["-8,4","-4,4","-4,0"],["-4,-4","-4,0","0,-4"]
  ];
  triangles.forEach((keys,i)=>{
    const fill=i===0?"#d8eaf3":i===1?"#f4ded4":"#e6e9df";
    board.append(element("polygon",{points:keys.map(key=>position(key).join(",")).join(" "),fill,stroke:"#c5cfbe","stroke-width":2,"stroke-linejoin":"round"}));
  });
  for(const [from,cell] of checkers.cells) {
    for(const [dq,dr] of [[1,0],[0,1],[-1,1]]) {
      const to=(cell.q+dq)+","+(cell.r+dr);
      if(checkers.cells.has(to)) {
        const [x1,y1]=position(from),[x2,y2]=position(to);
        board.append(element("line",{x1,y1,x2,y2,stroke:"#c0cab6","stroke-width":1.2}));
      }
    }
  }
  const targets=selected===null?new Map():checkers.destinations(selected);
  const last=moves.at(-1);
  if(last)board.append(element("polyline",{points:last.path.map(key=>position(key).join(",")).join(" "),fill:"none",stroke:"#a68146","stroke-width":4,"stroke-dasharray":"6 5",opacity:".7","pointer-events":"none"}));
  for(const [key,cell] of checkers.cells) {
    const [cx,cy]=position(key);
    const seat=checkers.pieces[key];
    const occupied=seat!==undefined;
    const active=activeTurn() && (targets.has(key)||seat===checkers.turn);
    const label=occupied?(seat===0?"红":"蓝")+"方棋子":"空位";
    const spot=element("foreignObject",{x:cx-25,y:cy-25,width:50,height:50});
    const keyCanvas=document.createElement("canvas");
    keyCanvas.width=keyCanvas.height=100;
    keyCanvas.style.cssText="width:50px;height:50px;display:block;border-radius:50%;touch-action:manipulation";
    keyCanvas.dataset.cell=key;
    keyCanvas.dataset.owner=occupied?seat:"";
    keyCanvas.setAttribute("aria-pressed",String(selected===key));
    bindBoardKey(keyCanvas,label+"，坐标 "+key,active,()=>choose(key));
    const pen=keyCanvas.getContext("2d");
    pen.scale(2,2);
    const fill=pen.createRadialGradient(19,15,1,25,25,21);
    fill.addColorStop(0,occupied?(seat===0?"#ffb09c":"#a9e6ff"):"#b4c7b6");
    fill.addColorStop(1,occupied?(seat===0?"#bb302e":"#196999"):"#eef3de");
    const ring=(radius,color,edge,width)=>{
      pen.beginPath();pen.arc(25,25,radius,0,2*Math.PI);
      pen.fillStyle=color;pen.fill();
      if(edge){pen.strokeStyle=edge;pen.lineWidth=width;pen.stroke()}
    };
    ring(19,fill,occupied?(seat===0?"#9a2f30":"#1a5e89"):"#b5c2ac",occupied?2:1);
    if(selected===key)ring(22,"transparent","#1d7852",4);
    if(targets.has(key))ring(8,"#237b50","#f9fff0",2);
    if(key===last?.to)ring(4,"#fff6c8");
    spot.append(keyCanvas);board.append(spot);
  }
  board.append(element("text",{x:360,y:30,"text-anchor":"middle",fill:"#22688d","font-size":18,"font-weight":700},"蓝方 · 10 枚"));
  board.append(element("text",{x:360,y:744,"text-anchor":"middle",fill:"#a23836","font-size":18,"font-weight":700},"红方 · 10 枚"));
}
function render() {
  if(typeof saveLocalBoard==="function") saveLocalBoard();
  const online=!localMode;
  const ready=localMode||room.phase==="playing";
  const active=activeTurn();
  document.getElementById("count").textContent=moves.length;
  document.getElementById("red-progress").textContent=checkers.goals[0].filter(key=>checkers.pieces[key]===0).length+" / 10";
  document.getElementById("blue-progress").textContent=checkers.goals[1].filter(key=>checkers.pieces[key]===1).length+" / 10";
  if(!ready)statusLine.textContent=room.phase==="closed"?"房间已断开":"等待双人就位";
  else if(checkers.blocked)statusLine.textContent="双方均无合法走法，等待协商重新开局";
  else if(checkers.winner!==null)statusLine.textContent=(checkers.winner===0?"红":"蓝")+"方获胜！";
  else statusLine.textContent=online?(active?"轮到你走棋（"+room.color+"方）":"等待对方走棋"):"轮到"+nextColor()+"方走棋";
  if(cpu.level && checkers.winner===null && !checkers.blocked)statusLine.textContent=active?"轮到你走红方":"电脑正在思考…";
  undo.hidden=online;
  undo.disabled=!moves.length;
  restart.disabled=online?!ready||!moves.length||room.mineAgain:!moves.length;
  restart.textContent=online?(room.mineAgain?"等待对方同意":room.theirAgain?"同意重新开局":"申请重新开局"):"重新开局";
  drawBoard();
  cpu.boardTurn(checkers.winner===null && !checkers.blocked && checkers.turn===1,
    ()=>({pieces:checkers.pieces,last:moves.filter(m=>m.seat===1).at(-1)}),place,()=>{
      for(const from of Object.keys(checkers.pieces)){
        const to=checkers.destinations(from).keys().next().value;
        if(to)return {from,to};
      }
    });
}
function legalMove(move){return checkers.legal(move);}
function place(move) {
  checkers.move(move);
  selected=null;
  const hops=moves.at(-1).path.length-1;
  hint.textContent=hops>1?"完成 "+hops+" 段连续跳跃。":"点击己方棋子，绿色标记为可到达位置。";
  if(checkers.blocked) hint.textContent="双方回合均已跳过。当前无法继续走棋，可申请重新开局。";
  else if(checkers.skipped.length) hint.textContent=(checkers.skipped[0]===0?"红":"蓝")+"方无合法走法，自动跳过回合，"+nextColor()+"方继续。";
  render();
}
function choose(key) {
  if(!activeTurn())return;
  if(checkers.pieces[key]===checkers.turn) {
    selected=selected===key?null:key;
    hint.textContent=selected===null?"点击己方棋子查看走法。":"点击绿色标记完成移动，可对称远跳，也可转向连跳；点想停下的落点。";
    render();return;
  }
  const move={from:selected,to:key};
  if(!legalMove(move)){hint.textContent="此处不能走，请选择绿色标记位置。";return;}
  if(!localMode&&!sendMove(move))return;
  place(move);
}
function clearBoard() {
  checkers.reset();moves=checkers.history;selected=null;
  hint.textContent="点击己方棋子，绿色标记为可到达位置。";
  render();
}
undo.onclick=()=>{if(!localMode)return;do {checkers.undo();} while(cpu.level && checkers.turn===1 && moves.length);selected=null;render();};
restart.onclick=()=>{
  if(!localMode)return voteAgain();
  if(moves.length && checkers.winner===null && !confirm("结束当前对局，重新开局？"))return;
  clearBoard();
};
