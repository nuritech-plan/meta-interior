'use strict';
/* 화면 위 안내 요소(상단 버튼 줄·메뉴·전시 안내·도움말)를 상태에 맞춘다. 값이 바뀔 때만 화면을 고친다 */
const HUD = {
  cache:new Map(),
  /* key 의 값이 달라졌을 때만 apply 실행 */
  set(key, value, apply){ if (this.cache.get(key) !== value){ this.cache.set(key, value); apply(value); } },
  card(i){
    const box = $('#card');
    if (i < 1){ box.classList.remove('show'); return; }
    const stop = STOPS[i], key = HALL_KEYS[stop.hall], hall = CONTENT.halls[key];
    box.textContent = '';
    const add = (parent, tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; parent.appendChild(el); return el; };
    add(box,'div','en', `${HALLS[stop.hall].en}  ·  ${stop.name}`);
    add(box,'h2','',hall.title);
    if (hall.text) add(box,'p','',hall.text);
    if (hall.tags.length){ const ul = add(box,'ul'); hall.tags.forEach(t => add(ul,'li','',t)); }
    if (stop.hall === 4){
      const c = CONTENT.contact, lines = [c.phone && `상담·견적 문의 ${c.phone}`, c.email, c.address].filter(Boolean);
      if (lines.length){ const d = add(box,'div','contact'); lines.forEach(t => add(d,'span','',t)); }
    }
    /* 이전/다음 포인트 버튼: 같은 전시관 안에서는 한 칸씩, 전시관 입구에서 이전은 이전 전시관, 끝에서 다음은 다음 전시관 입구 */
    const prev = stop.j > 0 ? i - 1 : Tour.target(-1), next = i + 1 < STOPS.length && STOPS[i+1].hall === stop.hall ? i + 1 : Tour.target(1);
    const nav = add(box,'div','pn');
    const btn = (cls, label, to) => { const b = add(nav,'button',cls,label); b.type = 'button'; if (to === null || to === undefined) b.disabled = true; else b.addEventListener('click', e => { e.stopPropagation(); Tour.go(to); }); };
    btn('prev','‹ 이전 포인트', prev); btn('next','다음 포인트 ›', next);
    add(box,'div','listen','화면을 한 번 누르면 음성 안내가 나옵니다');
    box.classList.add('show');
  },
  /* 상단 버튼 줄: 선택된 전시관 버튼은 1.5배 폭, 나머지는 그만큼 줄어든다.
     스크롤하면 한 만큼 지금 버튼이 작아지고 가려는 버튼이 커지며, 이동이 시작되면 선택 색이 넘어간다 */
  tabs(){
    const { at, trip, charge } = Tour;
    if (!at && !trip) return;                                     // 로비에서는 버튼 줄이 보이지 않는다
    const sel = hallOf(trip ? trip.to : at), c = trip ? 0 : Math.abs(charge), next = c ? hallOf(clamp(at + Math.sign(charge), 0, LAST)) : sel;
    const N = 4, big = 1.5, small = (N - big)/(N - 1);
    const width = (i, s) => s === 0 ? 1 : i === s ? big : small;      // s: 선택한 구역 (0 은 로비 → 쇼룸 버튼은 모두 같은 폭)
    const k = lerp(sel === 0 ? 1 : 0, next === 0 ? 1 : 0, c);
    $('#topbar').querySelectorAll('button').forEach(b => {
      const i = +b.dataset.go;
      this.set('on'+i, i === sel, v => { b.classList.toggle('on', v); if (v) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); });
      if (i) this.set('w'+i, Math.round(lerp(width(i,sel), width(i,next), c)*1000)/1000, v => b.style.flexGrow = v);
      else this.set('k', Math.round(k*1000)/1000, v => b.style.setProperty('--k', v));
    });
  },
  update(zf){
    const trip = Tour.trip, intro = STATE.intro, away = Tour.at > 0 || !!trip;
    if (intro > 4.9) this.set('in', true, () => $('#menu').classList.add('in'));
    this.set('away', away, v => { $('#menu').classList.toggle('away', v); $('#topbar').classList.toggle('show', v); });
    this.set('aroundBtn', !(intro > 4.9 && !trip && !Meet.on), v => $('#around').hidden = v);
    const scanning = !!(Tour.scan && !Tour.scan.ret);
    this.set('aroundOn', scanning, v => { const b = $('#around'); b.setAttribute('aria-pressed', v); b.textContent = v ? '멈추기' : '둘러보기'; });
    const inRoom = !trip && STOPS[Tour.at].room;
    this.set('leave', !!inRoom, v => { $('#leave').hidden = !v; document.body.classList.toggle('in-room', v); });
    this.set('meetBtn', !(intro > 4.9 && !away), v => $('#meet').hidden = v);
    this.set('card', !trip && Tour.at > 0 ? Tour.at : -1, i => this.card(i));
    /* 로비에서 스크롤한 만큼 첫 전시관 메뉴가 채워진다 */
    this.set('fill', away ? 0 : Math.round(Math.max(Tour.charge,0)*1000)/1000, v => $('#menu button[data-go="1"]').style.setProperty('--fill', v));
    this.set('hint', intro > 6.2 && !away && !Meet.on, v => $('#hint').classList.toggle('show', v));
    this.set('voiceWait', !!Voice.waiting, v => document.body.classList.toggle('voice-wait', v));
    this.tabs();
  }
};
