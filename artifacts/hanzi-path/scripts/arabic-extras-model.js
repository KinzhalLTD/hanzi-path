// Pure rules shared by the real tab runtime and offline regression fixtures.
function hpArXPlain(text) {
  return String(text || '').normalize('NFD').replace(/[\u064b-\u065f\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .replace(/[\u0300-\u036fʿʾ'’\-]/g, '').toLowerCase().trim();
}
function hpArXSearch(words, query, filter = 'all') {
  const q = hpArXPlain(query);
  return words.filter(w => (filter === 'all' || (filter === 'culture' ? w.kind === 'culture' : w.level === filter))
    && (!q || [w.ar,w.zh,w.en,w.translit].some(s => hpArXPlain(s).includes(q))));
}
function hpArXShuffle(items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1)); [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}
function hpArXMancalaNew() {
  return { board:[4,4,4,4,4,4,0,4,4,4,4,4,4,0],turn:0,over:false,moves:0 };
}
function hpArXMancalaMove(state, pit) {
  if (state.over || !Number.isInteger(pit) || (state.turn === 0 ? pit < 0 || pit > 5 : pit < 7 || pit > 12)
    || !state.board[pit]) return state;
  const b = state.board.slice(), store = state.turn === 0 ? 6 : 13, skip = state.turn === 0 ? 13 : 6;
  let n = b[pit], i = pit; b[pit] = 0;
  while (n) { i = (i + 1) % 14; if (i === skip) continue; b[i]++; n--; }
  const own = state.turn === 0 ? i < 6 : i > 6 && i < 13;
  if (own && b[i] === 1 && b[12 - i]) { b[store] += b[12-i] + 1; b[i] = b[12-i] = 0; }
  const over = !b.slice(0,6).some(Boolean) || !b.slice(7,13).some(Boolean);
  if (over) {
    for (let p = 0; p < 6; p++) { b[6] += b[p]; b[p] = 0; b[13] += b[p+7]; b[p+7] = 0; }
  }
  return { board:b,turn:i === store ? state.turn : 1-state.turn,over,moves:state.moves+1 };
}
function hpArXMancalaCpu(state) {
  const choices = [];
  for (let i = 7; i < 13; i++) if (state.board[i]) {
    const next = hpArXMancalaMove(state,i);
    choices.push({pit:i,value:next.board[13]-next.board[6]+(next.turn===1&&!next.over?2:0)});
  }
  return choices.sort((a,b) => b.value-a.value)[0]?.pit;
}
function hpArXSigaNew() {
  return { board:Array(25).fill(0),phase:'place',left:[12,12],turn:1,inTurn:0,moves:0,over:false };
}
function hpArXSigaNeighbours(i) {
  const r = Math.floor(i/5), c = i%5;
  return [r?i-5:-1,r<4?i+5:-1,c?i-1:-1,c<4?i+1:-1].filter(n => n>=0);
}
function hpArXSigaLegal(s,p) {
  const moves = [];
  if (s.phase === 'place') {
    s.board.forEach((v,i) => { if (!v && i!==12 && s.left[p-1]) moves.push([-1,i]); });
  } else s.board.forEach((v,i) => {
    if (v===p) hpArXSigaNeighbours(i).forEach(j => { if (!s.board[j]) moves.push([i,j]); });
  });
  return moves;
}
function hpArXSigaMove(state, from, to) {
  if (state.over || !hpArXSigaLegal(state,state.turn).some(([a,b]) => a===from && b===to)) return state;
  const s = { ...state,board:state.board.slice(),left:state.left.slice() }, p = s.turn;
  s.board[to] = p;
  if (s.phase === 'place') {
    s.left[p-1]--; s.inTurn++;
    if (s.inTurn===2 || !s.left[p-1]) { s.turn=3-p; s.inTurn=0; }
    if (!s.left[0] && !s.left[1]) { s.phase='move'; s.turn=1; }
  } else {
    s.board[from] = 0; s.moves++;
    const r=Math.floor(to/5),c=to%5;
    for (const [dr,dc] of [[0,1],[0,-1],[1,0],[-1,0]]) {
      const rr=r+2*dr,cc=c+2*dc,a=(r+dr)*5+c+dc,b=rr*5+cc;
      // The centre is a refuge in this explicitly simplified Siga variant.
      if (rr>=0&&rr<5&&cc>=0&&cc<5&&a!==12&&s.board[a]===3-p&&s.board[b]===p) s.board[a]=0;
    }
    s.turn=3-p;
    const counts=[s.board.filter(v=>v===1).length,s.board.filter(v=>v===2).length];
    s.over=counts.some(n=>n<=1)||s.moves>=80||(!hpArXSigaLegal(s,1).length&&!hpArXSigaLegal(s,2).length);
  }
  return s;
}
function hpArXSigaCpu(s) {
  return hpArXSigaLegal(s,2).map(([from,to]) => {
    const next=hpArXSigaMove({...s,turn:2},from,to);
    return {from,to,value:s.board.filter(v=>v===1).length-next.board.filter(v=>v===1).length};
  }).sort((a,b)=>b.value-a.value)[0];
}
function hpArXQuiz(kind,d,words) {
  if (kind==='riddles') return d.riddles.map(r=>({prompt:r[0],hint:r[1],
    answer:r[2].find(o=>o[2])[0],options:r[2].map(o=>o[0])}));
  if (kind==='root') return d.roots.map(r=>({prompt:'ك ت ب · '+r[0],hint:r[1],
    answer:r[2],options:[r[2],...r[4]]}));
  if (kind==='proverb') return d.proverbs.filter(p=>p[0].split(' ').length>=3).map(p=>{
    const halves=s=>{const w=s.split(' ');return [w.slice(0,Math.ceil(w.length/2)).join(' '),w.slice(Math.ceil(w.length/2)).join(' ')];};
    const [first,answer]=halves(p[0]);
    return {prompt:first+' …',hint:p[1],answer,options:[answer,...d.proverbs.filter(x=>x!==p).map(x=>halves(x[0])[1]).filter(x=>x!==answer).slice(0,2)]};
  });
  if (kind==='camel') return hpArXShuffle(words).slice(0,8).map(w=>({prompt:w.zh,hint:'',
    answer:w.ar,options:[w.ar,...hpArXShuffle(words.filter(x=>x.ar!==w.ar)).slice(0,2).map(x=>x.ar)]}));
  return [];
}
if (typeof module!=='undefined'&&module.exports) module.exports={
  hpArXPlain,hpArXSearch,hpArXShuffle,hpArXMancalaNew,hpArXMancalaMove,hpArXMancalaCpu,
  hpArXSigaNew,hpArXSigaNeighbours,hpArXSigaLegal,hpArXSigaMove,hpArXSigaCpu,hpArXQuiz
};
