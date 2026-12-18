(() => {
  const STORAGE_KEY = 'wrestling_coach_studio_v2';
  const DEFAULT_FLOW_URL = 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d';

  const STEPS = [
    { id: 'freeze', num: '1', label: 'FREEZE 실수 분석' },
    { id: 'pov1', num: '2', label: 'POV 01 · 공격자 시점' },
    { id: 'pov2', num: '3', label: 'POV 02 · 방어자 실패' },
    { id: 'whatif', num: '4', label: '⏪ REWIND · WHAT IF' },
    { id: 'summary', num: '5', label: '핵심 요약 · 내보내기' }
  ];

  const NEGATIVE_PROMPT = `third-person camera, side view, wide spectator shot, camera pulling back to show my own torso or face, wristbands, sweatbands, sleeves, gloves, extra fingers, fused limbs, rubbery limbs, dancing bounce, floating feet, text, captions, watermarks, logos, red UI panels, stick figure, plastic capsule doll, morphing face, singlet color swap`;

  const runtimeClips = {
    sourceVideoUrl: '',
    sourceVideoName: '',
    pov1StartImg: '',
    pov1VideoUrl: '',
    pov2StartImg: '',
    pov2VideoUrl: '',
    whatifAttackStartImg: '',
    whatifAttackVideoUrl: '',
    whatifDefenseStartImg: '',
    whatifDefenseVideoUrl: ''
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function defaultState() {
    return {
      step: 'freeze',
      aspect: '9:16',
      showCoach: true,
      whatifSide: 'attack',
      title: '',
      attackerColor: 'navy blue',
      defenderColor: 'yellow',
      mistakeLine: '',
      attackFix: '',
      defenseFix: ''
    };
  }

  function loadState() {
    const def = defaultState();
    try {
      return { ...def, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
    } catch (_) {
      return def;
    }
  }

  let st = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function buildPaidPrompts() {
    const ratio = st.aspect === '16:9' ? 'widescreen 16:9' : 'vertical 9:16';
    const fov = '105-deg ultra-wide head-mounted GoPro action-cam POV';
    const att = st.attackerColor || 'navy blue';
    const def = st.defenderColor || 'yellow';
    const attNote = st.attackFix ? ` Key fix: ${st.attackFix}.` : '';
    const defNote = st.defenseFix ? ` Key fix: ${st.defenseFix}.` : '';

    return {
      pov1: {
        startPrompt: `Stylized 3D wrestling explainer, ${ratio}, ${fov}, locked true first-person POV from the ${att}-singlet attacker's eyes. My bare forearms and hands are large in the bottom foreground corners, left hand rising to clear. Directly in front of my camera (55-65% of frame height), the ${def}-singlet defender stares straight at me in a collar-tie stance. Plain ${att} and ${def} singlets, clean skin, blue wrestling mat with yellow circle, dark arena spotlights. Sharp focus, grounded heavy stance.`,
        i2vPrompt: `Image-to-video, 10 seconds single continuous shot, ${ratio}, ${fov}, locked true first-person POV throughout (NEVER cut to third-person, NEVER show my torso or face). I am the ${att}-singlet attacker; my bare forearms and hands stay large in the lower foreground.
[0-3s] From the start frame, my bare left hand sharply clears the ${def}-singlet defender's gripping hand downward and outward to the left, opening the lane while my hips stay planted.
[3-6.5s] Immediately I drop my hips straight down in a heavy level change and step my lead foot diagonally 35 degrees outside his front foot FIRST (feet before hands), eyes locked on his exposed lead thigh.
[6.5-10s] Only after stepping in, both bare hands wrap and clasp tight behind his thigh against my chest, driving forward at an angle until he falls backward onto the blue mat while I stay on top in control.${attNote}
Grounded heavy wrestling physics, subtle breathing and impact shake, no lifting, no dancing, consistent front-facing opponent face.`,
        negative: NEGATIVE_PROMPT
      },
      pov2: {
        startPrompt: `Stylized 3D wrestling explainer, ${ratio}, ${fov}, locked true first-person POV from the ${def}-singlet defender's eyes. My bare skin forearms and hands (NO sleeves, NO gloves, NO wristbands) extend forward from the bottom corners of frame. Directly in front of my camera, the ${att}-singlet attacker is locked eye-to-eye in an intense hand-fight, poised to drop level. Plain singlets, blue mat with yellow circle, dark arena crowd.`,
        i2vPrompt: `Image-to-video, 10 seconds single continuous shot, ${ratio}, ${fov}, locked true first-person POV throughout (NEVER third-person, NEVER show my face or torso). I am the ${def}-singlet defender with bare skin forearms in the lower foreground.
[0-3s] Intense wrist-and-collar hand-fighting eye-to-eye with the ${att}-singlet attacker directly in front of my camera; my arms reach stiffly forward while my feet stay flat.
[3-6.5s] Suddenly the ${att}-singlet attacker drops sharply below my sightline toward the right side of frame and explodes forward—my reaction is half a beat late as his head and shoulder drive hard into my chest and hips.
[6.5-10s] Violent impact camera shake as my feet leave the mat, horizon tilts sharply, arena ceiling lights streak across the frame, and I slam flat onto the blue mat while he controls me from above.
Heavy grounded wrestling momentum, crisp opponent face before impact, no extra limbs, no morphing.`,
        negative: NEGATIVE_PROMPT
      },
      whatifAttack: {
        i2vPrompt: `Image-to-video, 10 seconds single continuous shot, ${ratio}, ${fov}, locked true first-person POV from the ${att}-singlet attacker's eyes (NEVER third-person).
[0-3s] My bare left hand clears the ${def}-singlet defender's gripping hand down and off to the left, opening the lane cleanly.
[3-6.5s] I drop my hips straight down into a heavy level change and step my lead foot diagonally 35 degrees outside his front foot FIRST (feet before hands).
[6.5-10s] Both bare hands lock his thigh tight to my chest; I drive forward at an angle off my trail foot until he falls backward onto the blue mat and I hold top control for +2.${attNote}
Heavy grounded wrestling physics, no lifting, no dancing, consistent faces.`,
        negative: NEGATIVE_PROMPT
      },
      whatifDefense: {
        i2vPrompt: `Image-to-video, 10 seconds single continuous shot, ${ratio}, ${fov}, locked true first-person POV from the ${def}-singlet defender's eyes (bare skin forearms, NO sleeves, NO gloves).
[0-2.5s] The ${att}-singlet attacker shoots straight in low toward my legs, his face large and front on the right side of frame; my bare hands drop firmly onto his head and shoulder.
[2.5-6s] I shoot my hips backward in a heavy sprawl flattening him onto the blue mat, pressing both bare hands down on his head and shoulder.
[6-10s] I wrap my right arm into a tight front headlock locking my left hand on my right wrist, then circle toward the right side behind him onto his back for top control (+2).${defNote}
Heavy grounded wrestling physics, never third-person, no extra limbs, consistent faces.`,
        negative: NEGATIVE_PROMPT
      }
    };
  }

  function downloadText(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function buildPaidPromptsPackTxt() {
    const p = buildPaidPrompts();
    return `# MAT STORY 5단 코칭 흐름 — 10초 원샷 유료 AI 프롬프트 팩 (${st.aspect})
# 제목: ${st.title || '(미입력)'} | 실수 진단: ${st.mistakeLine || '(미입력)'}

=== [POV 01 · 공격자 시점] 시작 이미지 ===
${p.pov1.startPrompt}

=== [POV 01 · 공격자 시점] 10초 원샷 I2V ===
${p.pov1.i2vPrompt}

=== [POV 02 · 방어자 실패 시점] 시작 이미지 ===
${p.pov2.startPrompt}

=== [POV 02 · 방어자 실패 시점] 10초 원샷 I2V ===
${p.pov2.i2vPrompt}

=== [WHAT IF · 공격자 반격] 10초 원샷 I2V ===
${p.whatifAttack.i2vPrompt}

=== [WHAT IF · 방어자 반격] 10초 원샷 I2V ===
${p.whatifDefense.i2vPrompt}

=== [공통 Negative] ===
${NEGATIVE_PROMPT}
`;
  }

  function buildCoachFfmpegSh() {
    const is16x9 = st.aspect === '16:9';
    const W = is16x9 ? 1920 : 1080;
    const H = is16x9 ? 1080 : 1920;
    const tag = is16x9 ? '16x9' : '9x16';
    return `#!/usr/bin/env bash
# MAT STORY 5단 코칭 복기 합본 스크립트 (${W}x${H} · ${st.aspect})
set -euo pipefail
FFMPEG="\${FFMPEG:-ffmpeg}"

for f in source_clip.mp4 pov01_attacker.mp4 pov02_defender_fail.mp4 whatif_counter.mp4; do
  [[ -f "$f" ]] || { echo "필요한 클립 없음: $f"; exit 1; }
done

"$FFMPEG" -y \\
  -i source_clip.mp4 -i pov01_attacker.mp4 -i pov02_defender_fail.mp4 -i whatif_counter.mp4 \\
  -filter_complex "\\
    [0:v]trim=0:6,setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v0];\\
    [1:v]trim=0:8,setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v1];\\
    [2:v]trim=0:8,setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v2];\\
    [3:v]trim=0:8,setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v3];\\
    [v0][v1][v2][v3]concat=n=4:v=1:a=0[vout]" \\
  -map "[vout]" -c:v libx264 -pix_fmt yuv420p -crf 18 -r 30 "MATSTORY_FINAL_${tag}.mp4"
echo "완료 -> MATSTORY_FINAL_${tag}.mp4"
`;
  }

  function renderPreviewStageBox({ mediaHtml, badge, topCallout, captionKo, avatar, isRewind }) {
    const is16x9 = st.aspect === '16:9';
    return `
      <div class="cs-stage-frame ${is16x9 ? 'r16x9' : 'r9x16'}">
        <div class="cs-stage-media">${mediaHtml}</div>
        <div class="cs-hud-top">
          <span class="cs-hud-badge">${esc(badge)}</span>
          <span class="cs-hud-ratio">${st.aspect}</span>
        </div>
        ${topCallout ? `<div class="cs-callout">${topCallout}</div>` : ''}
        ${isRewind ? `<div class="cs-rewind-banner">⏪ REWIND · WHAT IF?</div>` : ''}
        <div class="cs-sub-box">
          <div class="cs-sub-ko">${esc(captionKo)}</div>
        </div>
        ${
          st.showCoach
            ? `<div class="cs-coach-avatar">
                <img src="${avatar}" alt="만두귀 코치 LIVE" />
                <span>만두귀 코치 LIVE</span>
              </div>`
            : ''
        }
      </div>
    `;
  }

  function renderCoachStudio(container, ctx) {
    const p = buildPaidPrompts();
    const flowUrl = ctx.getFlowUrl() || DEFAULT_FLOW_URL;

    const topBar = `
      <div class="cs-topbar">
        <div class="wiz-tabs">
          ${STEPS.map(
            (s) => `
            <button type="button" class="wiz-tab ${st.step === s.id ? 'active' : ''}" data-cs-step="${s.id}">
              <span class="wiz-num">${s.num}</span>
              <span>${s.label}</span>
            </button>
          `
          ).join('')}
        </div>

        <div class="cs-controls">
          <div class="toggle-group" role="group" aria-label="화면 비율 토글">
            <button type="button" class="toggle-pill ${st.aspect === '9:16' ? 'active' : ''}" data-cs-aspect="9:16">📱 9:16 쇼츠</button>
            <button type="button" class="toggle-pill ${st.aspect === '16:9' ? 'active' : ''}" data-cs-aspect="16:9">🖥 16:9 롱폼</button>
          </div>
          <button type="button" class="btn btn-sm ${st.showCoach ? 'btn-cyan' : ''}" id="cs-toggle-coach">
            ${st.showCoach ? '👓 만두귀 ON' : '👓 만두귀 OFF'}
          </button>
        </div>
      </div>
    `;

    let mainHtml = '';

    if (st.step === 'freeze') {
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml: runtimeClips.sourceVideoUrl
                ? `<video src="${runtimeClips.sourceVideoUrl}" controls playsinline></video>`
                : `<div class="deliv-empty" style="height:100%; display:grid; place-items:center; padding:24px;"><div><strong>원본 경기 영상을 올려주세요</strong><br/><span>오른쪽에서 MP4/MOV 파일을 선택하면 여기 바로 재생됩니다.</span></div></div>`,
              badge: '1 · FREEZE 실수 분석',
              topCallout: st.mistakeLine ? esc(st.mistakeLine) : '실수 한 줄 진단을 입력하면 여기에 표시됩니다',
              captionKo: st.mistakeLine || '“여기에 코치의 실수 한 줄 진단이 들어갑니다.”',
              avatar: './assets/avatar/06_shock.png'
            })}
          </div>
          <div class="cs-panel">
            <h3>1단계 · 새 경기 영상 올리고 실수 짚기</h3>
            <p class="cs-desc">실제 경기 클립을 올리고 싱글렛 색과 실수 한 줄을 적으면, 2~4단계 10초 유료 AI 프롬프트가 자동으로 채워집니다.</p>

            <label class="btn btn-cyan" style="cursor:pointer; width:100%; justify-content:center;">
              📂 ${runtimeClips.sourceVideoName ? `교체: ${esc(runtimeClips.sourceVideoName)}` : '원본 경기 영상 올리기 (.mp4 / .mov)'}
              <input type="file" accept="video/*" data-cs-upload="sourceVideoUrl" data-cs-name-key="sourceVideoName" style="display:none;" />
            </label>

            <div class="field" style="margin:0;">
              <label>에피소드 제목</label>
              <input type="text" data-cs-field="title" value="${esc(st.title)}" placeholder="예: EP02 · 웰시 vs 만타노나" />
            </div>

            <div class="grid-2">
              <div class="field" style="margin:0;">
                <label>공격자 싱글렛 색 (영문)</label>
                <input type="text" data-cs-field="attackerColor" value="${esc(st.attackerColor)}" placeholder="navy blue" />
              </div>
              <div class="field" style="margin:0;">
                <label>방어자 싱글렛 색 (영문)</label>
                <input type="text" data-cs-field="defenderColor" value="${esc(st.defenderColor)}" placeholder="yellow" />
              </div>
            </div>

            <div class="field" style="margin:0;">
              <label>코치의 실수 한 줄 진단</label>
              <input type="text" data-cs-field="mistakeLine" value="${esc(st.mistakeLine)}" placeholder="예: 손은 닿았는데, 발이 멀었습니다." />
            </div>

            <div class="wiz-btn-stack" style="margin-top:auto;">
              <button type="button" class="btn btn-primary" data-cs-step="pov1">다음: 2. POV 01 공격자 시점 →</button>
            </div>
          </div>
        </div>
      `;
    } else if (st.step === 'pov1') {
      const d = p.pov1;
      const mediaHtml = runtimeClips.pov1VideoUrl
        ? `<video src="${runtimeClips.pov1VideoUrl}" controls loop muted playsinline></video>`
        : runtimeClips.pov1StartImg
          ? `<img src="${runtimeClips.pov1StartImg}" alt="POV 01 시작 이미지" />`
          : `<div class="deliv-empty" style="height:100%; display:grid; place-items:center; padding:24px;"><div><strong>POV 01 시작 이미지 또는 완성 영상 없음</strong><br/><span>오른쪽에서 이미지를 올리거나 프롬프트로 생성한 10초 영상을 넣어주세요.</span></div></div>`;
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml,
              badge: `2 · POV 01 공격자 (${st.attackerColor})`,
              topCallout: '상대 눈에서 왜 빈틈이 보였는지 체감',
              captionKo: '“먼저 공격자 시점으로 들어가 볼게요.”',
              avatar: './assets/avatar/02_talk.png'
            })}
          </div>
          <div class="cs-panel">
            <div class="cs-panel-tag">10초 원샷 유료 AI 프롬프트 · ${st.aspect}</div>
            <h3>2단계 · POV 01 (공격자 시점)</h3>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>① 시작 이미지 프롬프트</span>
                <button type="button" class="btn btn-sm" data-cs-copy="pov1_start">복사</button>
              </div>
              <pre>${esc(d.startPrompt)}</pre>
            </div>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>② 이미지→영상 10초 원샷 프롬프트</span>
                <button type="button" class="btn btn-sm btn-orange" data-cs-copy-flow="pov1_i2v">복사 + Flow 열기 ↗</button>
              </div>
              <pre>${esc(d.i2vPrompt)}</pre>
            </div>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>③ 네거티브 프롬프트</span>
                <button type="button" class="btn btn-sm" data-cs-copy="neg">복사</button>
              </div>
              <pre style="max-height:64px;">${esc(d.negative)}</pre>
            </div>

            <div class="btn-row">
              <label class="btn btn-sm" style="cursor:pointer;">🖼 시작 이미지 올리기<input type="file" accept="image/*" data-cs-upload="pov1StartImg" style="display:none;" /></label>
              <label class="btn btn-sm btn-cyan" style="cursor:pointer;">📤 뽑은 POV 01 영상 올리기<input type="file" accept="video/*" data-cs-upload="pov1VideoUrl" style="display:none;" /></label>
              <button type="button" class="btn btn-sm btn-primary" data-cs-step="pov2">다음: POV 02 →</button>
            </div>
          </div>
        </div>
      `;
    } else if (st.step === 'pov2') {
      const d = p.pov2;
      const mediaHtml = runtimeClips.pov2VideoUrl
        ? `<video src="${runtimeClips.pov2VideoUrl}" controls loop muted playsinline></video>`
        : runtimeClips.pov2StartImg
          ? `<img src="${runtimeClips.pov2StartImg}" alt="POV 02 시작 이미지" />`
          : `<div class="deliv-empty" style="height:100%; display:grid; place-items:center; padding:24px;"><div><strong>POV 02 시작 이미지 또는 완성 영상 없음</strong><br/><span>방어자(${esc(st.defenderColor)}) 시점 이미지나 10초 영상을 넣어주세요.</span></div></div>`;
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml,
              badge: `3 · POV 02 방어자 실패 (${st.defenderColor})`,
              topCallout: '내가 왜 반응이 늦고 당했는지 체감',
              captionKo: '“이번엔 내 시점입니다. 손싸움에 묶인 순간 그대로 깔립니다.”',
              avatar: './assets/avatar/06_shock.png'
            })}
          </div>
          <div class="cs-panel">
            <div class="cs-panel-tag">10초 원샷 유료 AI 프롬프트 · ${st.aspect}</div>
            <h3>3단계 · POV 02 (방어자 실패 시점)</h3>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>① 시작 이미지 프롬프트</span>
                <button type="button" class="btn btn-sm" data-cs-copy="pov2_start">복사</button>
              </div>
              <pre>${esc(d.startPrompt)}</pre>
            </div>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>② 이미지→영상 10초 원샷 프롬프트</span>
                <button type="button" class="btn btn-sm btn-orange" data-cs-copy-flow="pov2_i2v">복사 + Flow 열기 ↗</button>
              </div>
              <pre>${esc(d.i2vPrompt)}</pre>
            </div>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>③ 네거티브 프롬프트</span>
                <button type="button" class="btn btn-sm" data-cs-copy="neg">복사</button>
              </div>
              <pre style="max-height:64px;">${esc(d.negative)}</pre>
            </div>

            <div class="btn-row">
              <label class="btn btn-sm" style="cursor:pointer;">🖼 시작 이미지 올리기<input type="file" accept="image/*" data-cs-upload="pov2StartImg" style="display:none;" /></label>
              <label class="btn btn-sm btn-cyan" style="cursor:pointer;">📤 뽑은 POV 02 영상 올리기<input type="file" accept="video/*" data-cs-upload="pov2VideoUrl" style="display:none;" /></label>
              <button type="button" class="btn btn-sm btn-primary" data-cs-step="whatif">다음: WHAT IF →</button>
            </div>
          </div>
        </div>
      `;
    } else if (st.step === 'whatif') {
      const isAtt = st.whatifSide === 'attack';
      const d = isAtt ? p.whatifAttack : p.whatifDefense;
      const vidKey = isAtt ? 'whatifAttackVideoUrl' : 'whatifDefenseVideoUrl';
      const imgKey = isAtt ? 'whatifAttackStartImg' : 'whatifDefenseStartImg';
      const mediaHtml = runtimeClips[vidKey]
        ? `<video src="${runtimeClips[vidKey]}" controls loop muted playsinline></video>`
        : runtimeClips[imgKey]
          ? `<img src="${runtimeClips[imgKey]}" alt="WHAT IF 시작" />`
          : `<div class="deliv-empty" style="height:100%; display:grid; place-items:center; padding:24px;"><div><strong>WHAT IF 반격 영상 없음</strong><br/><span>오른쪽 프롬프트로 10초 반격 영상을 뽑아 올려주세요.</span></div></div>`;
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml,
              badge: isAtt ? '4 · WHAT IF 공격자 반격' : '4 · WHAT IF 방어자 반격',
              topCallout: isAtt ? (esc(st.attackFix) || '공격 교정 순서 입력') : (esc(st.defenseFix) || '방어 교정 순서 입력'),
              captionKo: isAtt ? '“잠깐, 되감아 볼게요! 이렇게 했어야 결과가 바뀝니다.”' : '“반대로 방어 입장에선 이렇게 막고 뒤로 돌아갑니다.”',
              avatar: './assets/avatar/05_glasses_flash.png',
              isRewind: true
            })}
          </div>
          <div class="cs-panel">
            <div class="toggle-group" style="align-self:flex-start;">
              <button type="button" class="toggle-pill ${isAtt ? 'active' : ''}" data-cs-wside="attack">🔵 공격자 반격</button>
              <button type="button" class="toggle-pill ${!isAtt ? 'active' : ''}" data-cs-wside="defense">🟡 방어자 반격</button>
            </div>
            <h3>4단계 · ⏪ REWIND · WHAT IF 반격 POV</h3>

            <div class="field" style="margin:0;">
              <label>${isAtt ? '공격 교정 핵심 순서' : '방어 교정 핵심 순서'}</label>
              <input type="text" data-cs-field="${isAtt ? 'attackFix' : 'defenseFix'}" value="${esc(isAtt ? st.attackFix : st.defenseFix)}" placeholder="${isAtt ? '예: 쳐내기 → 낮추기 → 발 먼저 → 손 나중' : '예: 엉덩이 빼기 → 머리 누르기 → 헤드락 → 뒤로 +2'}" />
            </div>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>10초 원샷 반격 프롬프트 (${st.aspect})</span>
                <button type="button" class="btn btn-sm btn-orange" data-cs-copy-flow="${isAtt ? 'whatif_att' : 'whatif_def'}">복사 + Flow 열기 ↗</button>
              </div>
              <pre>${esc(d.i2vPrompt)}</pre>
            </div>

            <div class="btn-row">
              <label class="btn btn-sm" style="cursor:pointer;">🖼 시작 이미지 올리기<input type="file" accept="image/*" data-cs-upload="${imgKey}" style="display:none;" /></label>
              <label class="btn btn-sm btn-cyan" style="cursor:pointer;">📤 반격 영상 올리기<input type="file" accept="video/*" data-cs-upload="${vidKey}" style="display:none;" /></label>
              <button type="button" class="btn btn-sm btn-primary" data-cs-step="summary">다음: 내보내기 →</button>
            </div>
          </div>
        </div>
      `;
    } else {
      const uploadedCount = [runtimeClips.sourceVideoUrl, runtimeClips.pov1VideoUrl, runtimeClips.pov2VideoUrl, runtimeClips.whatifAttackVideoUrl || runtimeClips.whatifDefenseVideoUrl].filter(Boolean).length;
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml: runtimeClips.sourceVideoUrl
                ? `<video src="${runtimeClips.sourceVideoUrl}" controls playsinline></video>`
                : `<div class="deliv-empty" style="height:100%; display:grid; place-items:center; padding:24px;"><div><strong>준비된 클립: ${uploadedCount} / 4</strong><br/><span>1~4단계에서 클립을 채운 뒤 아래 스크립트로 합본하세요.</span></div></div>`,
              badge: '5 · 핵심 요약 & 내보내기',
              topCallout: esc(st.attackFix || st.mistakeLine || '핵심 요약'),
              captionKo: '“차이는 기술이 아니라 순서였습니다.”',
              avatar: './assets/avatar/05_glasses_flash.png'
            })}
          </div>
          <div class="cs-panel">
            <h3>5단계 · 현재 작업 현황 & 내보내기 (${st.aspect})</h3>
            <div class="cs-checklist-mini">
              <div>${runtimeClips.sourceVideoUrl ? '✓' : '○'} 1단계 원본 경기 영상</div>
              <div>${runtimeClips.pov1VideoUrl ? '✓' : '○'} 2단계 POV 01 (공격자 시점)</div>
              <div>${runtimeClips.pov2VideoUrl ? '✓' : '○'} 3단계 POV 02 (방어자 실패)</div>
              <div>${runtimeClips.whatifAttackVideoUrl || runtimeClips.whatifDefenseVideoUrl ? '✓' : '○'} 4단계 WHAT IF 반격 영상</div>
            </div>
            <div class="wiz-btn-stack" style="margin-top:auto;">
              <button type="button" class="btn btn-primary" id="cs-dl-prompts">⬇ 10초 유료 AI 프롬프트 팩 (${st.aspect} · .txt)</button>
              <button type="button" class="btn btn-cyan" id="cs-dl-ffmpeg">⬇ FFmpeg 합본 스크립트 (${st.aspect} · .sh)</button>
            </div>
          </div>
        </div>
      `;
    }

    container.innerHTML = topBar + mainHtml;

    container.querySelectorAll('[data-cs-step]').forEach((b) => {
      b.addEventListener('click', () => {
        st.step = b.dataset.csStep;
        saveState();
        renderCoachStudio(container, ctx);
      });
    });

    container.querySelectorAll('[data-cs-aspect]').forEach((b) => {
      b.addEventListener('click', () => {
        st.aspect = b.dataset.csAspect;
        saveState();
        ctx.showToast(`화면 비율: ${st.aspect}`);
        renderCoachStudio(container, ctx);
      });
    });

    container.querySelector('#cs-toggle-coach')?.addEventListener('click', () => {
      st.showCoach = !st.showCoach;
      saveState();
      renderCoachStudio(container, ctx);
    });

    container.querySelectorAll('[data-cs-wside]').forEach((b) => {
      b.addEventListener('click', () => {
        st.whatifSide = b.dataset.csWside;
        saveState();
        renderCoachStudio(container, ctx);
      });
    });

    container.querySelectorAll('[data-cs-field]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        st[e.target.dataset.csField] = e.target.value;
        saveState();
      });
    });

    const copyMap = {
      pov1_start: p.pov1.startPrompt,
      pov1_i2v: p.pov1.i2vPrompt,
      pov2_start: p.pov2.startPrompt,
      pov2_i2v: p.pov2.i2vPrompt,
      whatif_att: p.whatifAttack.i2vPrompt,
      whatif_def: p.whatifDefense.i2vPrompt,
      neg: NEGATIVE_PROMPT
    };

    container.querySelectorAll('[data-cs-copy]').forEach((b) => {
      b.addEventListener('click', async () => {
        const txt = copyMap[b.dataset.csCopy];
        if (!txt) return;
        try { await navigator.clipboard.writeText(txt); } catch (_) {}
        ctx.showToast('프롬프트 복사 완료!');
      });
    });

    container.querySelectorAll('[data-cs-copy-flow]').forEach((b) => {
      b.addEventListener('click', async () => {
        const txt = copyMap[b.dataset.csCopyFlow];
        if (!txt) return;
        try { await navigator.clipboard.writeText(txt); } catch (_) {}
        ctx.showToast('프롬프트 복사됨 — 내 Google Flow를 엽니다!');
        window.open(flowUrl, '_blank', 'noopener');
      });
    });

    container.querySelectorAll('[data-cs-upload]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const f = e.target.files[0];
        if (!f) return;
        runtimeClips[inp.dataset.csUpload] = URL.createObjectURL(f);
        if (inp.dataset.csNameKey) runtimeClips[inp.dataset.csNameKey] = f.name;
        ctx.showToast(`${f.name} 업로드 완료!`);
        renderCoachStudio(container, ctx);
      });
    });

    container.querySelector('#cs-dl-prompts')?.addEventListener('click', () => {
      downloadText(`MATSTORY_10s_prompts_${st.aspect.replace(':', 'x')}.txt`, buildPaidPromptsPackTxt());
      ctx.showToast('프롬프트 팩 다운로드 완료!');
    });

    container.querySelector('#cs-dl-ffmpeg')?.addEventListener('click', () => {
      downloadText(`MATSTORY_assemble_${st.aspect.replace(':', 'x')}.sh`, buildCoachFfmpegSh());
      ctx.showToast('FFmpeg 스크립트 다운로드 완료!');
    });
  }

  function resetCoachStudio() {
    Object.keys(runtimeClips).forEach((k) => { runtimeClips[k] = ''; });
    st = defaultState();
    saveState();
  }

  window.WhatIfCoachStudio = { renderCoachStudio, resetCoachStudio };
})();
