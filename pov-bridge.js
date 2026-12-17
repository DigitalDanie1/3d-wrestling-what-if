(() => {
  const DEFAULT_FLOW_URL = 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d';

  const MOVES = {
    double: {
      ko: '더블렉 태클',
      recv: {
        pose: 'crouched low in a stance, eyes locked on my hips, about to shoot',
        act: 'The opponent drops level and shoots in fast; his head and shoulder fill the entire frame and drive into my stomach. My legs are swept out, the camera whips backward, arena ceiling lights streak across the frame, and my back slams onto the mat with a hard shake.'
      },
      give: {
        pose: 'standing upright in a stance, hands fighting for my wrists',
        act: "I drop level and shoot; the camera plunges toward the opponent's hips, his singlet fills the frame, my arms wrap both of his thighs, I drive forward and he falls backward away from the lens onto the mat, I land on top looking down at him."
      }
    },
    suplex: {
      ko: '수플렉스',
      recv: {
        pose: 'pressed chest to chest with me, arms locking around my waist',
        act: 'The opponent locks his hands around my waist and lifts me off the mat; my feet leave the ground, the entire world rotates 180 degrees backward, ceiling lights spin through the frame upside down, and I crash onto the mat with violent camera shake and motion blur.'
      },
      give: {
        pose: 'chest to chest, my arms around his waist',
        act: "I lock my hands around the opponent's waist, arch backward and lift; the camera tilts up to the ceiling lights, rotates backward through 180 degrees, and his body slams onto the mat behind me with a massive shake."
      }
    },
    single: {
      ko: '싱글렉',
      recv: {
        pose: 'low in a stance, reaching for my front leg',
        act: 'The opponent snatches my right leg; the camera looks down at his arms trapping my knee, I hop on one foot with bouncing camera, he runs the pipe and I tip sideways onto the mat, horizon rolling 90 degrees.'
      },
      give: {
        pose: 'in a stance with his front leg forward',
        act: "I level change and grab the opponent's front leg; the camera dives down, his knee pinned against my chest, he hops, I drive sideways and he topples out of frame onto the mat."
      }
    },
    hip: {
      ko: '헤드락 힙 토스',
      recv: {
        pose: 'turning his hip into me, arm wrapping around my neck',
        act: 'The opponent wraps his arm around my neck and turns his hip in; the camera is yanked forward and flips sideways over his hip, the arena cartwheels through the frame, and I land flat on my back staring at the lights.'
      },
      give: {
        pose: 'square in front of me, collar tie on my neck',
        act: "I wrap the opponent's head and turn my hip in; the camera spins with my turn, his body flies over my hip across the frame and slams onto the mat, I land on top of his chest."
      }
    },
    pin: {
      ko: '핀(폴)',
      recv: {
        pose: 'lying across my chest, pinning my shoulders down',
        act: "I am flat on my back looking straight up at the ceiling lights; the opponent's shoulder presses into the lens edge, I strain and the camera shakes, the referee's face drops into frame from above, his palm slaps the mat three times, then the whistle."
      },
      give: {
        pose: 'flat on his back under me, shoulders near the mat',
        act: 'I look down at the opponent pinned beneath my chest, my forearm across his body; he bridges and fails, the referee drops into the side of the frame and slaps the mat, I look up and raise my arms to the crowd.'
      }
    }
  };

  const SIDES = { recv: '당하는 쪽 (수비자 눈)', give: '거는 쪽 (공격자 눈)' };
  const COLORS = {
    navy: ['네이비', 'navy blue'],
    yellow: ['노랑', 'yellow'],
    red: ['빨강', 'red'],
    black: ['검정', 'black'],
    white: ['흰색', 'white'],
    green: ['초록', 'green'],
    maroon: ['자주', 'maroon']
  };
  const VENUES = {
    ncaa: ['NCAA 대학 체육관', 'a packed NCAA college arena with bleachers full of fans'],
    olympic: ['올림픽 경기장', 'an Olympic wrestling arena with a blue and red mat under bright broadcast lights'],
    hs: ['고등학교 체육관', 'a crowded high school gym with folding bleachers'],
    dark: ['어두운 쇼 무대', 'a dark arena with a single spotlight on the mat and smoke in the air']
  };

  const SLOT_TARGETS = [
    { key: 'attacker_pov', mediaSlot: 'attacker_povVideoUrl', task: 'attackerVideoReady', label: '02 · 공격자 3D POV (pov_attacker_3d.mp4)' },
    { key: 'defender_fail', mediaSlot: 'defender_failVideoUrl', task: 'defenderVideoReady', label: '03 · 수비자 실패 POV (pov_defender_fail.mp4)' },
    { key: 'whatif_branch', mediaSlot: 'whatif_branchVideoUrl', task: 'whatIfVideoReady', label: '04 · WHAT-IF 반격 POV (whatif_counter_3d.mp4)' }
  ];

  const STORAGE_KEY = 'wrestling_pov_bridge_v1';
  let stagedVideoUrl = '';
  let stagedVideoName = '';

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function guessColorKey(singletText, fallback) {
    const t = String(singletText || '').toLowerCase();
    if (t.includes('노란') || t.includes('노랑') || t.includes('yellow')) return 'yellow';
    if (t.includes('네이비') || t.includes('파란') || t.includes('파랑') || t.includes('navy') || t.includes('blue')) return 'navy';
    if (t.includes('빨강') || t.includes('빨간') || t.includes('홍') || t.includes('red')) return 'red';
    if (t.includes('검정') || t.includes('블랙') || t.includes('black')) return 'black';
    if (t.includes('흰') || t.includes('화이트') || t.includes('white')) return 'white';
    if (t.includes('초록') || t.includes('그린') || t.includes('green')) return 'green';
    return fallback;
  }

  function loadBridgeState(ep) {
    const def = {
      move: 'double',
      side: 'recv',
      targetSlot: 'defender_fail',
      meC: guessColorKey(ep.defenderSinglet, 'yellow'),
      opC: guessColorKey(ep.attackerSinglet, 'navy'),
      venue: 'ncaa',
      sec: '8',
      aspect: '16:9',
      extra: ''
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return { ...def, ...saved };
    } catch (_) {
      return def;
    }
  }

  function saveBridgeState(s) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch (_) {}
  }

  function buildPrompts(s, ep) {
    const m = MOVES[s.move] || MOVES.double;
    const v = m[s.side] || m.recv;
    const myColor = (COLORS[s.meC] || COLORS.yellow)[1];
    const opColor = (COLORS[s.opC] || COLORS.navy)[1];
    const venue = (VENUES[s.venue] || VENUES.ncaa)[1];
    const sec = Number(s.sec || 8);
    const ratioDesc = s.aspect === '9:16' ? 'vertical 9:16' : 'widescreen 16:9';
    const meName = s.side === 'give' ? (ep.attackerName || '공격자') : (ep.defenderName || '수비자');
    const opName = s.side === 'give' ? (ep.defenderName || '수비자') : (ep.attackerName || '공격자');
    const extra = s.extra.trim() ? `\nExtra direction: ${s.extra.trim()}` : '';

    const img = `Photorealistic first-person POV still, seen through the eyes of a wrestler wearing a ${myColor} singlet. My own forearms and hands are visible in the lower part of the frame, reaching forward. Ultra wide 14mm GoPro action-cam lens (105-deg FOV) with slight barrel distortion. The opponent in a ${opColor} singlet and headgear is ${v.pose}, within arm's reach, filling most of the frame. Setting: ${venue}. Broadcast sports lighting, shallow motion blur, gritty sweat detail, ${ratioDesc}.`;

    const vid = `Image-to-video, ${sec} seconds, ${ratioDesc}, photorealistic.
The camera IS the eyes of the wrestler in the ${myColor} singlet. Never show my face; only my arms and hands appear at the bottom of the frame.
Action: ${v.act}
Camera: handheld 105-deg GoPro body-cam, constant small shake, violent shake and motion blur on every contact, no cuts, no third-person shots.
Setting: ${venue}, crowd roaring, referee in black and white stripes nearby.
Audio: crowd noise, heavy breathing, a loud thud on the mat impact.${extra}`;

    const all = `[레슬링 POV 통합 지시서 · ${ep.code}]
장면: ${meName} vs ${opName} · ${m.ko} · ${SIDES[s.side]} (${s.aspect}, ${sec}초)

1) 시작 이미지 프롬프트 (Google Flow / Nano Banana):
${img}

2) 이미지→영상 프롬프트 (Google Flow Veo 3.1 / Kling):
${vid}`;

    return { img, vid, all, meName, opName, moveKo: m.ko };
  }

  function renderBridgePanel(container, ep, media, ctx) {
    const s = loadBridgeState(ep);
    const flowUrl = ctx.getFlowUrl() || DEFAULT_FLOW_URL;
    const prompts = buildPrompts(s, ep);

    const mount = document.createElement('div');
    mount.className = 'card bridge-card';
    mount.id = 'pov-flow-bridge';

    function paint() {
      const p = buildPrompts(s, ep);
      const curFlowUrl = ctx.getFlowUrl() || DEFAULT_FLOW_URL;
      mount.innerHTML = `
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <span class="branch-pill whatif">🔗 3개 툴 하나로 통합 · POV 지시서 → Google Flow → MP4 연결</span>
            <h2 class="card-title" style="margin-top:6px;">⚡ 원스톱 POV 지시서 & 내 Google Flow 프로젝트 브릿지</h2>
            <p class="card-desc">따로 열던 <strong>pov-maker 지시서</strong>, <strong>내 Google Flow 프로젝트</strong>, <strong>생성된 MP4(예: matstory_gopro_3d_pov_v2_16x9.mp4)</strong>를 이 한 화면에서 순서대로 바로 연결합니다.</p>
          </div>
          <a class="btn btn-sm btn-orange" href="${esc(curFlowUrl)}" target="_blank" rel="noopener">↗ 내 Google Flow 프로젝트 열기</a>
        </div>

        <div class="bridge-steps-grid">
          <!-- STEP A: pov-maker integrated -->
          <div class="bridge-col">
            <div class="bridge-col-head">
              <span class="bridge-num">A</span>
              <div>
                <strong>기술 · 시점 선택 (pov-maker 통합)</strong>
                <div class="bridge-sub">버튼만 누르면 Flow용 시작 이미지 & 영상 프롬프트가 즉시 완성됩니다.</div>
              </div>
            </div>

            <div class="bridge-field">
              <label>레슬링 기술</label>
              <div class="bridge-chips">
                ${Object.keys(MOVES)
                  .map((k) => `<button type="button" class="bridge-chip ${s.move === k ? 'active' : ''}" data-b-move="${k}">${MOVES[k].ko}</button>`)
                  .join('')}
              </div>
            </div>

            <div class="bridge-field">
              <label>누구 눈으로? (시점)</label>
              <div class="bridge-chips">
                ${Object.keys(SIDES)
                  .map((k) => `<button type="button" class="bridge-chip ${s.side === k ? 'active' : ''}" data-b-side="${k}">${SIDES[k]}</button>`)
                  .join('')}
              </div>
            </div>

            <div class="bridge-mini-grid">
              <div class="bridge-field">
                <label>내 싱글렛 색</label>
                <select id="b-meC">${Object.keys(COLORS).map((k) => `<option value="${k}" ${s.meC === k ? 'selected' : ''}>${COLORS[k][0]}</option>`).join('')}</select>
              </div>
              <div class="bridge-field">
                <label>상대 싱글렛 색</label>
                <select id="b-opC">${Object.keys(COLORS).map((k) => `<option value="${k}" ${s.opC === k ? 'selected' : ''}>${COLORS[k][0]}</option>`).join('')}</select>
              </div>
              <div class="bridge-field">
                <label>경기장 장소</label>
                <select id="b-venue">${Object.keys(VENUES).map((k) => `<option value="${k}" ${s.venue === k ? 'selected' : ''}>${VENUES[k][0]}</option>`).join('')}</select>
              </div>
              <div class="bridge-field">
                <label>비율 / 길이</label>
                <div style="display:flex; gap:6px;">
                  <select id="b-aspect"><option value="16:9" ${s.aspect === '16:9' ? 'selected' : ''}>16:9</option><option value="9:16" ${s.aspect === '9:16' ? 'selected' : ''}>9:16</option></select>
                  <select id="b-sec"><option value="6" ${s.sec === '6' ? 'selected' : ''}>6초</option><option value="8" ${s.sec === '8' ? 'selected' : ''}>8초</option><option value="10" ${s.sec === '10' ? 'selected' : ''}>10초</option></select>
                </div>
              </div>
            </div>

            <div class="bridge-field">
              <label>반영할 3D POV 슬롯</label>
              <select id="b-slot">
                ${SLOT_TARGETS.map((t) => `<option value="${t.key}" ${s.targetSlot === t.key ? 'selected' : ''}>${t.label}</option>`).join('')}
              </select>
            </div>

            <div class="bridge-field">
              <label>추가 지시 (선택)</label>
              <input type="text" id="b-extra" value="${esc(s.extra)}" placeholder="예: slow motion at the moment of impact" />
            </div>

            <div class="btn-row" style="margin-top:4px;">
              <button type="button" class="btn btn-sm btn-primary" id="b-apply-slot">⚡ 아래 3D 슬롯에 바로 반영</button>
              <button type="button" class="btn btn-sm" id="b-copy-all">📋 전체 지시서 복사</button>
            </div>
          </div>

          <!-- STEP B: Google Flow direct link & prompts -->
          <div class="bridge-col">
            <div class="bridge-col-head">
              <span class="bridge-num">B</span>
              <div>
                <strong>내 Google Flow 프로젝트로 바로 생성</strong>
                <div class="bridge-sub">프롬프트 복사 → 내 Flow 프로젝트에서 이미지·영상 생성 → 다운받기</div>
              </div>
            </div>

            <div class="bridge-field">
              <label>내 Google Flow 프로젝트 URL (저장됨)</label>
              <div style="display:flex; gap:6px;">
                <input type="url" id="b-flow-url" value="${esc(curFlowUrl)}" placeholder="https://flow.google.com/project/..." />
                <a class="btn btn-sm btn-cyan" id="b-open-flow-link" href="${esc(curFlowUrl)}" target="_blank" rel="noopener" style="white-space:nowrap;">↗ 열기</a>
              </div>
            </div>

            <div class="bridge-prompt-block">
              <div class="bridge-prompt-top">
                <span>1. 시작 이미지 프롬프트 (Nano Banana / Flow)</span>
                <button type="button" class="btn btn-sm" id="b-copy-img">복사 + Flow 열기</button>
              </div>
              <pre>${esc(p.img)}</pre>
            </div>

            <div class="bridge-prompt-block">
              <div class="bridge-prompt-top">
                <span>2. 이미지→영상 프롬프트 (Veo 3.1 / Kling)</span>
                <button type="button" class="btn btn-sm" id="b-copy-vid">영상 프롬프트 복사</button>
              </div>
              <pre>${esc(p.vid)}</pre>
            </div>
          </div>

          <!-- STEP C: Drop generated MP4 and assign to any slot -->
          <div class="bridge-col">
            <div class="bridge-col-head">
              <span class="bridge-num">C</span>
              <div>
                <strong>생성된 MP4 바로 연결 (슬롯 배치)</strong>
                <div class="bridge-sub"><code>matstory_gopro_3d_pov_v2_16x9.mp4</code> 등 Flow/로컬 영상을 올려 원하는 씬에 꽂으세요.</div>
              </div>
            </div>

            <label class="drop-box video-box" style="min-height:150px;">
              ${
                stagedVideoUrl
                  ? `<video src="${stagedVideoUrl}" controls loop muted playsinline></video>`
                  : `<span class="drop-hint"><strong>여기에 Flow / 로컬 MP4 드롭 또는 클릭</strong><br/>예: <code>matstory_gopro_3d_pov_v2_16x9.mp4</code><br/>올린 뒤 아래 버튼으로 1~5단계 슬롯에 즉시 배치!</span>`
              }
              <input type="file" id="b-stage-mp4" accept="video/*" />
            </label>

            ${
              stagedVideoName
                ? `<div style="font-size:11.5px; color:#6ee7b7;">✓ 불러온 파일: <strong>${esc(stagedVideoName)}</strong> — 어디에 넣을지 클릭하세요:</div>`
                : `<div style="font-size:11.5px; color:var(--text-dim);">영상을 올리면 아래 배치 버튼이 활성화됩니다.</div>`
            }

            <div class="bridge-assign-grid">
              <button type="button" class="btn btn-sm" data-assign-slot="sourceClipUrl" data-assign-task="sourceClipReady" ${stagedVideoUrl ? '' : 'disabled'}>01 · 원본 경기 클립에 넣기</button>
              <button type="button" class="btn btn-sm" data-assign-slot="attacker_povVideoUrl" data-assign-task="attackerVideoReady" ${stagedVideoUrl ? '' : 'disabled'}>02 · 공격자 3D POV에 넣기</button>
              <button type="button" class="btn btn-sm" data-assign-slot="defender_failVideoUrl" data-assign-task="defenderVideoReady" ${stagedVideoUrl ? '' : 'disabled'}>03 · 수비자 실패 POV에 넣기</button>
              <button type="button" class="btn btn-sm btn-cyan" data-assign-slot="whatif_branchVideoUrl" data-assign-task="whatIfVideoReady" ${stagedVideoUrl ? '' : 'disabled'}>04 · WHAT-IF 반격 POV에 넣기</button>
              <button type="button" class="btn btn-sm btn-orange" data-assign-slot="finalVideoUrl" data-assign-task="exported" ${stagedVideoUrl ? '' : 'disabled'}>05 · 최종 합본 영상으로 등록</button>
            </div>
          </div>
        </div>
      `;

      // Bind events
      mount.querySelectorAll('[data-b-move]').forEach((btn) => {
        btn.addEventListener('click', () => {
          s.move = btn.dataset.bMove;
          saveBridgeState(s);
          paint();
        });
      });
      mount.querySelectorAll('[data-b-side]').forEach((btn) => {
        btn.addEventListener('click', () => {
          s.side = btn.dataset.bSide;
          saveBridgeState(s);
          paint();
        });
      });

      const bindSel = (id, key) => {
        mount.querySelector(`#${id}`)?.addEventListener('change', (e) => {
          s[key] = e.target.value;
          saveBridgeState(s);
          paint();
        });
      };
      bindSel('b-meC', 'meC');
      bindSel('b-opC', 'opC');
      bindSel('b-venue', 'venue');
      bindSel('b-aspect', 'aspect');
      bindSel('b-sec', 'sec');
      bindSel('b-slot', 'targetSlot');

      mount.querySelector('#b-extra')?.addEventListener('input', (e) => {
        s.extra = e.target.value;
        saveBridgeState(s);
        const updated = buildPrompts(s, ep);
        const pres = mount.querySelectorAll('.bridge-prompt-block pre');
        if (pres[0]) pres[0].textContent = updated.img;
        if (pres[1]) pres[1].textContent = updated.vid;
      });

      mount.querySelector('#b-flow-url')?.addEventListener('input', (e) => {
        const val = e.target.value.trim() || DEFAULT_FLOW_URL;
        ctx.setFlowUrl(val);
        const link = mount.querySelector('#b-open-flow-link');
        if (link) link.href = val;
      });

      mount.querySelector('#b-apply-slot')?.addEventListener('click', () => {
        const latest = buildPrompts(s, ep);
        const target = ep.renders[s.targetSlot];
        if (!target) return;
        target.i2vPrompt = latest.vid;
        ctx.saveAndRefresh(`"${latest.moveKo}" 프롬프트를 ${target.filename} 슬롯에 반영했습니다!`);
      });

      mount.querySelector('#b-copy-all')?.addEventListener('click', async () => {
        const latest = buildPrompts(s, ep);
        try {
          await navigator.clipboard.writeText(latest.all);
          ctx.showToast('전체 POV 지시서(이미지+영상 프롬프트)를 복사했습니다!');
        } catch (_) {
          ctx.showToast('프롬프트 상자에서 직접 복사해 주세요.');
        }
      });

      mount.querySelector('#b-copy-img')?.addEventListener('click', async () => {
        const latest = buildPrompts(s, ep);
        try { await navigator.clipboard.writeText(latest.img); } catch (_) {}
        ctx.showToast('시작 이미지 프롬프트 복사 완료! 내 Google Flow 프로젝트를 엽니다.');
        window.open(ctx.getFlowUrl() || DEFAULT_FLOW_URL, '_blank', 'noopener');
      });

      mount.querySelector('#b-copy-vid')?.addEventListener('click', async () => {
        const latest = buildPrompts(s, ep);
        try {
          await navigator.clipboard.writeText(latest.vid);
          ctx.showToast('영상 프롬프트를 복사했습니다! Flow/Veo에 붙여넣으세요.');
        } catch (_) {
          ctx.showToast('프롬프트 상자에서 직접 복사해 주세요.');
        }
      });

      mount.querySelector('#b-stage-mp4')?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        stagedVideoUrl = URL.createObjectURL(file);
        stagedVideoName = file.name;
        ctx.showToast(`${file.name} 로드 완료 — 넣을 슬롯 버튼을 클릭하세요!`);
        paint();
      });

      mount.querySelectorAll('[data-assign-slot]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!stagedVideoUrl) return;
          const slot = btn.dataset.assignSlot;
          const task = btn.dataset.assignTask;
          media[slot] = stagedVideoUrl;
          if (slot === 'finalVideoUrl') {
            media.finalVideoExt = (stagedVideoName.split('.').pop() || 'mp4').toLowerCase();
          }
          if (task) ep.tasks[task] = true;
          ctx.saveAndRefresh(`${stagedVideoName} → ${btn.textContent.replace('에 넣기', '').replace('으로 등록', '')} 연결 완료!`);
        });
      });
    }

    paint();
    container.prepend(mount);
  }

  window.WhatIfPovBridge = {
    DEFAULT_FLOW_URL,
    renderBridgePanel
  };
})();
