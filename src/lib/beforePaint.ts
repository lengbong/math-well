/**
 * 첫 그림이 나오기 전에 도는 짧은 스크립트(app/layout.tsx가 HTML 맨 앞에 넣는다).
 *
 * HTML은 모든 학생에게 같다. 그래서 학생마다 다른 자리는 받은 직후 이 기기의 기록을 살짝 보고 <html>에 표시만 해 둔다.
 * 그러면 자바스크립트가 다 오기 전에도 남의 화면이 번쩍 보이거나 자리가 튀지 않는다.
 * - data-mw-hook="closed": 이 레슨의 단계를 하나라도 마친 학생 → 도입을 접어 둔다(LessonView와 같은 기준)
 * - data-mw-trail: 지나온 길이 나올 주소 → 그 자리를 비워 둔다(useTrail과 같은 기준)
 * - data-theme="dark"|"light": 화면 밝기(lib/theme.ts와 같은 기준 — 고른 값이 없으면 기기 설정). 모든 화면에 붙인다
 * - data-mw-in: 로그인해 둔 기기(lib/sync/auth.ts의 `mathwell:account`가 있다). 모든 화면에 붙인다.
 *   이 표시가 없으면 화면의 내용을 가려 둔다(globals.css) — 로그인하지 않은 사람에게 내용이 번쩍 보이지 않게. 그 뒤는 ProfileGate가 맞춘다
 * 표시를 쓰는 쪽은 components/lesson/LessonStyles.tsx. 화면은 고치지 않으므로 틀려도 잠깐 다르게 보일 뿐이다.
 *
 * 묶이지 않고 그대로 실리는 글이라 오래된 문법으로 짧게 쓴다.
 */
export const BEFORE_PAINT = `(function(){
var h=document.documentElement,th=null;
try{th=localStorage.getItem("mathwell:theme")}catch(e){}
try{if(th!=="light"&&th!=="dark")th=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}catch(e){th="light"}
h.setAttribute("data-theme",th);
try{if(localStorage.getItem("mathwell:account"))h.setAttribute("data-mw-in","")}catch(e){}
var m=location.pathname.match(/\\/concept\\/([^/]+)/);if(!m)return;
var id=decodeURIComponent(m[1]);
function read(s,k){try{return JSON.parse(s.getItem(k))}catch(e){return null}}
try{
var f=new URLSearchParams(location.search).get("from"),t=read(sessionStorage,"mathwell:trail")||[],i=t.indexOf(id);
if(i>0||(i<0&&f&&f!==id))h.setAttribute("data-mw-trail","");
}catch(e){}
try{
var ps=(read(localStorage,"mathwell:profiles")||{}).profiles||[],w=ps.length===1?ps[0].id:sessionStorage.getItem("mathwell:picked");
var ks=w?["mathwell:progress:"+w]:Object.keys(localStorage).filter(function(k){return k.indexOf("mathwell:progress")===0});
if(ks.some(function(k){var p=read(localStorage,k),c=p&&p.state&&p.state.concepts&&p.state.concepts[id];return!!(c&&c.stepsDone&&c.stepsDone.length)}))h.setAttribute("data-mw-hook","closed");
}catch(e){}
})()`;
