'use strict';
/* 이동 방식 '관람': 스크롤이 게이지를 채우면 다음 정차 지점(쇼룸 안의 방 포함)으로 걸어가고, 도착하면 멈춘다 */
const LAST = STOPS.length-1;
const hallOf = i => STOPS[clamp(Math.round(i),0,LAST)].hall;
const Tour = {
  at:0, pos:0, trip:null,     // 현재 칸, 보이는 위치, 이동 중 정보
  charge:0, idle:0,           // 게이지(-1~1)와 마지막 스크롤 뒤 지난 시간
  pending:null, scan:null,    // 이동 중에 눌린 다음 목적지, '둘러보기' 진행 상태
  get destination(){ return this.trip ? this.trip.to : this.at; },
  get hall(){ return hallOf(this.destination); },
  canLook(){ return !this.trip && !Meet.on; },
  /* i 번째 위치로 이동. 중간의 다른 곳을 거치지 않고 바로 간다 (이동 중이면 도착한 뒤에 이어서 간다) */
  go(i){
    i = clamp(i,0,LAST);
    STATE.intro = Math.max(STATE.intro, 99);
    if (Meet.on) Meet.set(false);
    this.charge = 0; Look.stop(); this.stopScan(true);
    if (this.trip){ this.pending = i; return; }
    const yaw = Math.atan2(Math.sin(Look.yaw), Math.cos(Look.yaw));
    if (i === this.at){ Look.yaw = yaw; Look.recenter = true; return; }
    Look.recenter = false;
    const r = route(this.at, i);
    this.trip = { from:this.at, to:i, t:0, route:r, dur: REDUCED ? .001 : clamp(1.3 + r.total*.05, 1.6, 5.2), yaw, pitch:Look.pitch };
    bus.emit('depart', i);
  },
  /* 둘러보기: 천천히 왼쪽으로 돌아 뒤쪽 왼편까지, 다시 오른쪽으로 뒤쪽 오른편까지 갔다가 처음 보던 곳으로 돌아온다 */
  startScan(){
    if (this.trip || Meet.on || Modal.isOpen) return;
    if (STATE.intro < 4.9) return;
    this.charge = 0; Look.stop(); Look.recenter = false;
    this.scan = { t:0, y0:Look.yaw, p0:Look.pitch };
  },
  stopScan(instant){
    if (!this.scan) return;
    const S = this.scan; if (S.ret) return;
    if (instant){ this.scan = null; return; }
    this.scan = { ret:true, t:0, a:Look.yaw, b:S.y0, p0:S.p0, pa:Look.pitch };           // 처음 보던 곳으로 부드럽게 돌아간다
  },
  scanPose(dt){
    const S = this.scan, A = PI/2, T = [3.2, 6.4, 3.2]; S.t += dt;                 // 좌 90° → 우 90° → 원위치
    const ease = u => .5 - .5*Math.cos(PI*clamp(u,0,1));
    if (S.ret){ const u = ease(S.t/1.2); Look.yaw = lerp(S.a,S.b,u); Look.pitch = lerp(S.pa,S.p0,u); if (S.t >= 1.2) this.scan = null; return; }
    let t = S.t, ang;
    if (t < T[0]) ang = A*ease(t/T[0]);
    else if ((t -= T[0]) < T[1]) ang = A - 2*A*ease(t/T[1]);
    else if ((t -= T[1]) < T[2]) ang = -A + A*ease(t/T[2]);
    else { this.scan = null; Look.yaw = S.y0; Look.pitch = S.p0; return; }
    Look.yaw = S.y0 + ang; Look.pitch = lerp(S.p0, 0, .6);
  },
  /* 스크롤로 갈 수 있는 곳: 전시관 입구 지점들뿐이다. (쇼룸 안의 방·관람 지점은 눌러서만 간다)
     dir>0: 다음 전시관 입구 / dir<0: 지금 전시관 안쪽이면 이 전시관 입구, 입구면 이전 전시관(또는 로비) */
  target(dir){
    const s = STOPS[this.at], h = s.hall;
    if (dir > 0) return h < 4 ? HALL_FIRST[h+1] : null;
    if (h === 0) return null;
    return s.j > 0 ? HALL_FIRST[h] : HALL_FIRST[h-1];
  },
  scroll(amount){
    if (this.trip || Modal.isOpen) return;
    if (STATE.intro < 4.9){ STATE.hurry = true; return; }
    this.stopScan();
    const dir = Math.sign(amount), tgt = this.target(dir);
    if (tgt === null){ this.charge = 0; return; }
    if (Meet.on) Meet.set(false);
    const lo = this.target(-1) === null ? 0 : -1, hi = this.target(1) === null ? 0 : 1;
    this.charge = clamp(this.charge + amount, lo, hi); this.idle = 0;
    if (Math.abs(this.charge) > .999) this.go(this.target(Math.sign(this.charge)));
  },
  key(e){
    if (this.scan && e.key !== 'Shift') this.stopScan();
    const step = { ArrowDown:.34, PageDown:.34, ' ':.34, ArrowUp:-.34, PageUp:-.34 }[e.key];
    if (step){ e.preventDefault(); if (!e.repeat) this.scroll(step); }
    else if (e.key === 'Home' || e.key === 'End'){ e.preventDefault(); this.go(e.key === 'Home' ? 0 : HALL_FIRST[4]); }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !this.trip){ e.preventDefault(); Look.turn(e.key === 'ArrowLeft' ? .17 : -.17, 0); }
  },
  update(dt, held){
    const trip = this.trip;
    if (trip){
      trip.t += dt; const k = clamp(trip.t/trip.dur,0,1), r = 1 - smooth(trip.t/.7), e = lerp(k, smoother(k), .85);
      this.pos = lerp(trip.from, trip.to, e);
      Look.yaw = trip.yaw*r; Look.pitch = trip.pitch*r;
      if (k >= 1){
        this.pos = this.at = trip.to; this.trip = null; Look.reset(); bus.emit('arrive', this.at);
        if (this.pending !== null){ const n = this.pending; this.pending = null; if (n !== this.at) this.go(n); }
        return poseAt(this.at);
      }
      return poseTrip(trip, e);
    }
    if (this.scan){
      if (held.drag) this.stopScan(true); else this.scanPose(dt);
    } else {
      /* 다 채우지 않고 멈추면 게이지가 다시 비워진다 */
      this.idle += dt;
      if (this.charge && this.idle > 1.0 && !held.scroll) this.charge = Math.sign(this.charge)*Math.max(Math.abs(this.charge) - dt*1.4, 0);
      Look.update(dt, held.drag);
    }
    return poseAt(this.at);
  }
};
NAV.register('tour', Tour);
/* 메뉴·로고에서 바로 이동: 어떤 이동 방식에 있든 관람 방식으로 돌아와 이동한다 */
function jumpTo(hall){ NAV.use('tour'); Tour.go(HALL_FIRST[clamp(hall,0,4)]); }
