(() => {
  const STORAGE_KEY = 'wrestling_coach_studio_v1';
  const DEFAULT_FLOW_URL = 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d';

  const STEPS = [
    { id: 'draft', num: '🎬', label: '30.5초 가안 보기' },
    { id: 'freeze', num: '1', label: 'FREEZE 실수 분석' },
    { id: 'pov1', num: '2', label: 'POV 01 · 공격자 시점' },
    { id: 'pov2', num: '3', label: 'POV 02 · 방어자 실패' },
    { id: 'whatif', num: '4', label: '⏪ REWIND · WHAT IF' },
    { id: 'summary', num: '5', label: '핵심 요약 · 내보내기' }
  ];

  const NEGATIVE_PROMPT = `third-person camera, side view, wide spectator shot, camera pulling back to show my own torso or face, wristbands, sweatbands, sleeves, gloves, extra fingers, fused limbs, rubbery limbs, dancing bounce, floating feet, text, captions, watermarks, logos, red UI panels, stick figure, plastic capsule doll, morphing face, singlet color swap`;

  function buildPaidPrompts(aspect) {
    const ratio = aspect === '16:9' ? 'widescreen 16:9' : 'vertical 9:16';
    const fov = '105-deg ultra-wide head-mounted GoPro action-cam POV';

    return {
      pov1: {
        badge: 'GOPRO POV 01 · 공격자 (남색 웰시 시점)',
        headline: '상대 눈에서 왜 빈틈이 훤히 열렸는지 체감',
        captionKo: '“먼저 공격자 시점으로 들어가 볼게요. 목에 걸린 손을 쳐내자마자 앞다리가 훤히 열려 보이거든요.”',
        captionEn: '“Step into the attacker’s eyes. The second he clears the hand, the lead leg opens wide.”',
        avatar: './assets/avatar/02_talk.png',
        startImg: './assets/ep02/keyframes/A1prime-start-clean.jpg',
        endImg: './assets/ep02/keyframes/A2-end-target.jpg',
        startPrompt: `Stylized 3D wrestling explainer, ${ratio}, ${fov}, locked true first-person POV from the navy-singlet attacker's eyes. My bare forearms and hands are large in the bottom foreground corners, left hand rising to clear. Directly in front of my camera (55-65% of frame height), the yellow-singlet defender stares straight at me in a collar-tie stance, his right hand reaching from the left side of frame. Plain navy and yellow singlets, clean skin, blue wrestling mat with yellow circle, dark arena spotlights. Sharp focus, grounded heavy stance.`,
        i2vPrompt: `Image-to-video, 10 seconds single continuous shot, ${ratio}, ${fov}, locked true first-person POV throughout (NEVER cut to third-person, NEVER show my torso or face). I am the navy-singlet attacker; my bare forearms and hands stay large in the lower foreground.
[0-3s] From the start frame, my bare left hand sharply slaps the yellow-singlet defender's gripping hand downward and outward to the left, clearing his hand off my neck and opening the left lane while my hips stay planted.
[3-6.5s] Immediately I drop my hips straight down in a heavy level change and step my left lead foot diagonally 35 degrees outside his front foot FIRST (feet before hands), eyes locked on his exposed yellow-singlet lead thigh on the left side of frame.
[6.5-10s] Only after stepping in, both bare hands wrap and clasp tight behind his left-side thigh against my chest, driving forward at an angle off my back foot until he falls backward onto the blue mat while I stay on top in control.
Grounded heavy wrestling physics, subtle realistic breathing and impact shake, no lifting, no dancing, opponent face stays consistent and front-facing.`,
        negative: NEGATIVE_PROMPT
      },
      pov2: {
        badge: 'GOPRO POV 02 · 방어자 실패 (노랑 만타노나 / 제자 시점)',
        headline: '내가 왜 반응이 늦고 그대로 깔렸는지 체감',
        captionKo: '“이번엔 내 시점입니다. 손싸움에 시선이 묶인 순간 상대가 시야 아래로 파고들며 그대로 매트에 꽂힙니다.”',
        captionEn: '“Now through the defender’s eyes. Locked on hand-fighting, he drops below your sightline and flattens you.”',
        avatar: './assets/avatar/06_shock.png',
        startImg: './assets/ep02/keyframes/D1-end-target.jpg',
        endImg: './assets/ep02/keyframes/D2-end-target.jpg',
        startPrompt: `Stylized 3D wrestling explainer, ${ratio}, ${fov}, locked true first-person POV from the yellow-singlet defender's eyes. My bare skin forearms and hands (NO yellow sleeves, NO gloves, NO wristbands) extend forward from the bottom corners of frame. Directly in front of my camera, the navy-singlet attacker is locked eye-to-eye in an intense hand-fight, poised to drop level. Plain singlets, blue mat with yellow circle, dark arena crowd, dramatic overhead broadcast lighting.`,
        i2vPrompt: `Image-to-video, 10 seconds single continuous shot, ${ratio}, ${fov}, locked true first-person POV throughout (NEVER third-person, NEVER show my face or torso). I am the yellow-singlet defender with bare skin forearms and hands in the lower foreground (NO yellow sleeves, NO gloves, NO wristbands).
[0-3s] Intense wrist-and-collar hand-fighting eye-to-eye with the navy-singlet attacker directly in front of my camera; my arms reach stiffly forward trying to control his wrists while my feet stay flat and heavy.
[3-6.5s] Suddenly the navy-singlet attacker drops sharply below my sightline toward the right side of frame and explodes forward—my reaction is half a beat late as his head and shoulder fill the lower frame and drive hard into my chest and hips.
[6.5-10s] Violent impact camera shake as my feet leave the mat, the horizon tilts sharply sideways and upward, arena ceiling lights streak across the frame, and I slam flat onto the blue mat while he controls me from above.
Heavy grounded wrestling momentum, crisp opponent face before impact, no extra limbs, no morphing, no dancing.`,
        negative: NEGATIVE_PROMPT
      },
      whatifAttack: {
        badge: '⏪ WHAT IF · 공격자 반격 (남색 웰시 POV)',
        steps3: ['① 왼손 쳐내기 (A2)', '② 낮추고 발 먼저 35° (A3–A4)', '③ 양손 잠금 → 각도 드라이브 +2 (A5–A7)'],
        captionKo: '“잠깐, 되감아 볼게요! 먼저 손을 쳐내고, 발이 먼저 들어가고, 각도로 밀면 결과가 완전히 바뀝니다. 플러스 투!”',
        captionEn: '“Rewind! Clear the hand first, step feet in before hands, drive at an angle—plus two.”',
        avatar: './assets/avatar/05_glasses_flash.png',
        startImg: './assets/ep02/keyframes/A2-end-target.jpg',
        endImg: './assets/ep02/keyframes/A7-end-target.jpg',
        i2vPrompt: `Image-to-video, 10 seconds single continuous shot, ${ratio}, ${fov}, locked true first-person POV from the navy-singlet attacker's eyes (NEVER third-person).
[0-3s] My bare left hand slaps the yellow defender's gripping hand down and off to the left, opening the left lane cleanly.
[3-6.5s] I drop my hips straight down into a heavy level change and step my left lead foot diagonally 35 degrees outside his front foot FIRST (feet before hands), keeping my hands in guard until my foot lands.
[6.5-10s] Both bare hands wrap and lock his left-side thigh tight to my chest; I drive forward and left at an angle off my trail foot until he falls backward onto the blue mat and I hold top control for +2.
Heavy grounded wrestling physics, no lifting, no dancing, consistent faces and plain navy/yellow singlets.`,
        negative: NEGATIVE_PROMPT
      },
      whatifDefense: {
        badge: '⏪ WHAT IF · 방어자 반격 (노랑 만타노나 POV)',
        steps3: ['① 엉덩이 먼저 스플롤 (D2)', '② 머리·어깨 매트 압박 (D3)', '③ 프론트 헤드락 → 뒤로 +2 (D4–D5)'],
        captionKo: '“반대로 방어 입장에선 엉덩이부터 빼고, 머리를 누른 뒤, 프론트 헤드락 잠그고 뒤로 돌면 플러스 투!”',
        captionEn: '“On defense: hips back first, press the head down, lock the front headlock, go behind—plus two!”',
        avatar: './assets/avatar/05_glasses_flash.png',
        startImg: './assets/ep02/keyframes/D2-end-target.jpg',
        endImg: './assets/ep02/keyframes/D5-end-target.jpg',
        i2vPrompt: `Image-to-video, 10 seconds single continuous shot, ${ratio}, ${fov}, locked true first-person POV from the yellow-singlet defender's eyes (bare skin forearms in foreground, NO yellow sleeves, NO gloves).
[0-2.5s] The navy-singlet attacker shoots straight in low toward my legs, his face large and front on the right side of frame; my bare hands drop firmly onto his head and shoulder.
[2.5-6s] I shoot my hips backward in a heavy sprawl flattening him onto the blue mat, pressing both bare hands down on his head and shoulder so he cannot reach my legs.
[6-10s] I wrap my right arm around his head and arm into a tight front headlock, my left hand locking onto my right wrist, then circle toward the right side of frame behind him and climb onto his back for top control (+2).
Heavy grounded wrestling physics, never third-person, no extra limbs, consistent faces.`,
        negative: NEGATIVE_PROMPT
      }
    };
  }

  const runtimeClips = {
    pov1VideoUrl: '',
    pov2VideoUrl: '',
    whatifAttackVideoUrl: '',
    whatifDefenseVideoUrl: ''
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadState() {
    const def = {
      step: 'draft',
      aspect: '9:16', // '9:16' | '16:9'
      showCoach: true,
      whatifSide: 'attack' // 'attack' | 'defense'
    };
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

  function downloadUrl(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function buildPaidPromptsPackTxt(aspect) {
    const p = buildPaidPrompts(aspect);
    return `# MAT STORY 5단 코칭 흐름 — 유료 AI 영상 제조기용 프롬프트 팩 (${aspect})
# 권장 툴: Google Flow (Veo 3.1) / Kling 2.1 / Higgsfield / Dreamina

======================================================================
[STEP 2] POV 01 · 공격자 시점 (상대 눈에서 왜 빈틈이 보였는지 체감)
======================================================================
[1. Start Keyframe Image Prompt]
${p.pov1.startPrompt}

[2. Image-to-Video Motion Prompt]
${p.pov1.i2vPrompt}

[3. Negative / Avoid]
${p.pov1.negative}

======================================================================
[STEP 3] POV 02 · 방어자 실패 시점 (내가 왜 당했는지 체감)
======================================================================
[1. Start Keyframe Image Prompt]
${p.pov2.startPrompt}

[2. Image-to-Video Motion Prompt]
${p.pov2.i2vPrompt}

[3. Negative / Avoid]
${p.pov2.negative}

======================================================================
[STEP 4-A] WHAT IF · 공격자 반격 POV (쳐내기 → 발 먼저 → 각도 드라이브)
======================================================================
${p.whatifAttack.i2vPrompt}

======================================================================
[STEP 4-B] WHAT IF · 방어자 반격 POV (스플롤 → 머리 압박 → 헤드락 → 뒤로 +2)
======================================================================
${p.whatifDefense.i2vPrompt}
`;
  }

  function buildCoachFfmpegSh(aspect) {
    const is16x9 = aspect === '16:9';
    const W = is16x9 ? 1920 : 1080;
    const H = is16x9 ? 1080 : 1920;
    const tag = is16x9 ? '16x9' : '9x16';
    return `#!/usr/bin/env bash
# MAT STORY 5단 코칭 복기 영상 합본 (${W}x${H} · ${aspect})
set -euo pipefail
FFMPEG="\${FFMPEG:-ffmpeg}"

for f in ep02-source-segment.mp4 pov01_attacker.mp4 pov02_defender_fail.mp4 whatif_counter.mp4; do
  [[ -f "$f" ]] || { echo "필요한 클립 없음: $f"; exit 1; }
done

"$FFMPEG" -y \\
  -i ep02-source-segment.mp4 -i pov01_attacker.mp4 -i pov02_defender_fail.mp4 -i whatif_counter.mp4 \\
  -filter_complex "\\
    [0:v]trim=0:6,setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v0];\\
    [1:v]trim=0:6,setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v1];\\
    [2:v]trim=0:6,setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v2];\\
    [3:v]trim=0:8,setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v3];\\
    [0:v]trim=0:5,setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v4];\\
    [v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[vout]" \\
  -map "[vout]" -c:v libx264 -pix_fmt yuv420p -crf 18 -r 30 "MATSTORY_EP02_${tag}.mp4"
echo "완료 -> MATSTORY_EP02_${tag}.mp4"
`;
  }

  function renderPreviewStageBox({ mediaHtml, badge, topCallout, captionKo, captionEn, avatar, isRewind }) {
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
          ${captionEn ? `<div class="cs-sub-en">${esc(captionEn)}</div>` : ''}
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
    const p = buildPaidPrompts(st.aspect);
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
            ${st.showCoach ? '👓 만두귀 코치 ON' : '👓 만두귀 코치 OFF'}
          </button>
        </div>
      </div>
    `;

    let mainHtml = '';

    // ─── 0. 30.5초 가안 영상 바로 보기 ───
    if (st.step === 'draft') {
      mainHtml = `
        <div class="cs-layout">
          <div>
            <div class="cs-stage-frame r9x16">
              <div class="cs-stage-media">
                <video src="./assets/ep02/EP02_DRAFT_9x16.mp4" controls playsinline preload="metadata"></video>
              </div>
            </div>
          </div>
          <div class="cs-panel">
            <div class="cs-panel-tag">30.5초 9:16 가안(Animatic Draft) · VO + 효과음 −14 LUFS 포함</div>
            <h3>🎬 EP02 전체 플로우 가안 (<code>EP02_DRAFT_9x16.mp4</code>)</h3>
            <p class="cs-desc">확정된 8단계 흐름 그대로 <strong>원본(0–10s) → PAUSE(10–11.5s) → ⏪ Rewind(11.5–13s) → 공격 POV A2–A7(13–21.5s) → 방어 POV D1–D5(21.5–28s) → 핵심 요약(28–30.5s)</strong>을 한 번에 이어 붙인 가안입니다.</p>
            <div class="cs-checklist-mini">
              <div>✓ <strong>흐름 & 페이싱 확인용</strong>: 한/영 이중자막 + 한국어 TTS VO + 효과음 + 만두귀 코치 LIVE</div>
              <div>⚠ <strong>SNS 게시 판정: 가안(게시 불가)</strong> — A2–A7 / D1–D5는 아직 정지 키프레임 기반이며, 유료 AI 영상으로 교체 + 원본 권리/본인 VO 확정 필요</div>
            </div>
            <div class="wiz-btn-stack" style="margin-top:auto;">
              <button type="button" class="btn btn-primary" data-cs-dl-url="./assets/ep02/EP02_DRAFT_9x16.mp4" data-cs-dl-name="EP02_DRAFT_9x16.mp4">⬇ 30.5초 가안 MP4 다운로드 (12MB)</button>
              <button type="button" class="btn btn-orange" data-cs-step="pov1">다음: 2. POV 01 유료 AI 10초 프롬프트로 교체하기 →</button>
            </div>
          </div>
        </div>
      `;
    }

    // ─── 1. FREEZE 실수 분석 ───
    else if (st.step === 'freeze') {
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml: `<video src="./assets/ep02/ep02-source-segment.mp4" controls playsinline preload="metadata"></video>`,
              badge: 'MAT STORY · FREEZE 전술 분석',
              topCallout: '<strong>승부처 실수:</strong> 손은 닿았는데(0.055m), 발이 멀었다(0.623m)',
              captionKo: '“자, 여기 멈춰보세요. 손만 뻗고 발이 안 따라오니까 스플롤에 그대로 깔립니다.”',
              captionEn: '“Freeze right here. His hand reached, his feet didn’t—flattened by the sprawl.”',
              avatar: './assets/avatar/06_shock.png'
            })}
          </div>
          <div class="cs-panel">
            <h3>1단계 · 원본 경기 멈추고 실수 짚기</h3>
            <p class="cs-desc">실제 경기 원본(<code>ep02-source-segment.mp4</code>)을 그대로 씁니다. 현실 장면은 AI로 재생성하지 않고 코치 시점으로 실수 한 줄만 꽂아줍니다.</p>
            <div class="cs-checklist-mini">
              <div>✓ <strong>원본 클립 탑재됨</strong> (4:58–5:06 · 분기점 5.54초)</div>
              <div>✓ <strong>핵심 진단:</strong> “손은 닿았는데, 발이 멀었습니다.”</div>
            </div>
            <div class="wiz-btn-stack" style="margin-top:auto;">
              <button type="button" class="btn" data-cs-dl-url="./assets/ep02/ep02-source-segment.mp4" data-cs-dl-name="ep02-source-segment.mp4">⬇ 원본 경기 클립 (.mp4)</button>
              <button type="button" class="btn btn-primary" data-cs-step="pov1">다음: 2. POV 01 공격자 시점 →</button>
            </div>
          </div>
        </div>
      `;
    }

    // ─── 2. POV 01 · 공격자 시점 ───
    else if (st.step === 'pov1') {
      const d = p.pov1;
      const vid = runtimeClips.pov1VideoUrl;
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml: vid ? `<video src="${vid}" controls loop muted playsinline></video>` : `<img src="${d.startImg}" alt="POV 01 공격자 시작" />`,
              badge: d.badge,
              topCallout: '<strong>OPEN TARGET:</strong> 손 쳐내자마자 앞다리·몸통 노출!',
              captionKo: d.captionKo,
              captionEn: d.captionEn,
              avatar: d.avatar
            })}
          </div>
          <div class="cs-panel">
            <div class="cs-panel-tag">유료 영상 제조기용 프롬프트 · ${st.aspect} 자동 반영</div>
            <h3>2단계 · POV 01 (공격자 시점 — 빈틈 체감)</h3>
            <p class="cs-desc">${d.headline}. 아래 프롬프트를 그대로 복사해 <strong>Veo 3.1(Flow) · Kling · Higgsfield</strong>에 넣으세요.</p>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>① 시작 이미지 프롬프트 (Start Keyframe)</span>
                <button type="button" class="btn btn-sm" data-cs-copy="pov1_start">복사</button>
              </div>
              <pre>${esc(d.startPrompt)}</pre>
            </div>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>② 이미지→영상 10초 원샷 프롬프트 (I2V · 10초)</span>
                <button type="button" class="btn btn-sm btn-orange" data-cs-copy-flow="pov1_i2v">복사 + Flow 열기 ↗</button>
              </div>
              <pre>${esc(d.i2vPrompt)}</pre>
            </div>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>③ 네거티브 / 금지 프롬프트 (Negative)</span>
                <button type="button" class="btn btn-sm" data-cs-copy="neg">복사</button>
              </div>
              <pre style="max-height:70px;">${esc(d.negative)}</pre>
            </div>

            <div class="btn-row">
              <button type="button" class="btn btn-sm" data-cs-dl-url="${d.startImg}" data-cs-dl-name="POV01_start_A1prime.jpg">⬇ 시작 이미지 (.jpg)</button>
              <label class="btn btn-sm btn-cyan" style="cursor:pointer;">
                📤 뽑은 POV 01 영상 넣기
                <input type="file" accept="video/*" data-cs-upload="pov1VideoUrl" style="display:none;" />
              </label>
              <button type="button" class="btn btn-sm btn-primary" data-cs-step="pov2">다음: POV 02 방어자 실패 →</button>
            </div>
          </div>
        </div>
      `;
    }

    // ─── 3. POV 02 · 방어자 실패 시점 ───
    else if (st.step === 'pov2') {
      const d = p.pov2;
      const vid = runtimeClips.pov2VideoUrl;
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml: vid ? `<video src="${vid}" controls loop muted playsinline></video>` : `<img src="${d.startImg}" alt="POV 02 방어자 실패" />`,
              badge: d.badge,
              topCallout: '<strong>⚠ DANGER:</strong> 시야 아래로 파고들며 매트에 꽂힘!',
              captionKo: d.captionKo,
              captionEn: d.captionEn,
              avatar: d.avatar
            })}
          </div>
          <div class="cs-panel">
            <div class="cs-panel-tag">유료 영상 제조기용 프롬프트 · ${st.aspect} 자동 반영</div>
            <h3>3단계 · POV 02 (방어자 실패 시점 — 왜 당했는지 체감)</h3>
            <p class="cs-desc">${d.headline}. 방어자(노랑 싱글렛) 눈에서 <strong>맨 팔(소매/장갑 금지)</strong>과 충돌 충격을 정확히 살리는 프롬프트입니다.</p>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>① 시작 이미지 프롬프트 (Start Keyframe)</span>
                <button type="button" class="btn btn-sm" data-cs-copy="pov2_start">복사</button>
              </div>
              <pre>${esc(d.startPrompt)}</pre>
            </div>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>② 이미지→영상 10초 원샷 프롬프트 (I2V · 10초)</span>
                <button type="button" class="btn btn-sm btn-orange" data-cs-copy-flow="pov2_i2v">복사 + Flow 열기 ↗</button>
              </div>
              <pre>${esc(d.i2vPrompt)}</pre>
            </div>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>③ 네거티브 / 금지 프롬프트 (Negative)</span>
                <button type="button" class="btn btn-sm" data-cs-copy="neg">복사</button>
              </div>
              <pre style="max-height:70px;">${esc(d.negative)}</pre>
            </div>

            <div class="btn-row">
              <button type="button" class="btn btn-sm" data-cs-dl-url="${d.startImg}" data-cs-dl-name="POV02_start_D1.jpg">⬇ 참조 이미지 (.jpg)</button>
              <label class="btn btn-sm btn-cyan" style="cursor:pointer;">
                📤 뽑은 POV 02 영상 넣기
                <input type="file" accept="video/*" data-cs-upload="pov2VideoUrl" style="display:none;" />
              </label>
              <button type="button" class="btn btn-sm btn-primary" data-cs-step="whatif">다음: ⏪ REWIND · WHAT IF →</button>
            </div>
          </div>
        </div>
      `;
    }

    // ─── 4. ⏪ REWIND · WHAT IF 반격 ───
    else if (st.step === 'whatif') {
      const isAtt = st.whatifSide === 'attack';
      const d = isAtt ? p.whatifAttack : p.whatifDefense;
      const slotKey = isAtt ? 'whatifAttackVideoUrl' : 'whatifDefenseVideoUrl';
      const vid = runtimeClips[slotKey];
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml: vid ? `<video src="${vid}" controls loop muted playsinline></video>` : `<img src="${d.endImg}" alt="WHAT IF 반격" />`,
              badge: d.badge,
              topCallout: d.steps3.map((x) => `<span class="cs-step-chip">${esc(x)}</span>`).join(' '),
              captionKo: d.captionKo,
              captionEn: d.captionEn,
              avatar: d.avatar,
              isRewind: true
            })}
          </div>
          <div class="cs-panel">
            <div class="toggle-group" style="align-self:flex-start;">
              <button type="button" class="toggle-pill ${isAtt ? 'active' : ''}" data-cs-wside="attack">🔵 공격자 개선 (A2–A7)</button>
              <button type="button" class="toggle-pill ${!isAtt ? 'active' : ''}" data-cs-wside="defense">🟡 방어자 개선 (D1–D5)</button>
            </div>
            <h3>4단계 · ⏪ REWIND · WHAT IF 반격 POV</h3>
            <p class="cs-desc">되감기 후 <strong>① → ② → ③</strong> 순서대로 교정된 동작을 보여줍니다. (세부 11비트 체인은 좌측 <code>EP02 비트 체인 OS</code>에서 개별로 뽑을 수도 있습니다.)</p>

            <div class="cs-prompt-box">
              <div class="cs-prompt-head">
                <span>유료 AI 영상 I2V 프롬프트 (${st.aspect})</span>
                <button type="button" class="btn btn-sm btn-orange" data-cs-copy-flow="${isAtt ? 'whatif_att' : 'whatif_def'}">복사 + Flow 열기 ↗</button>
              </div>
              <pre>${esc(d.i2vPrompt)}</pre>
            </div>

            <div class="btn-row">
              <button type="button" class="btn btn-sm" data-cs-dl-url="${d.startImg}" data-cs-dl-name="${isAtt ? 'WHATIF_attack_start.jpg' : 'WHATIF_defense_start.jpg'}">⬇ 시작 이미지</button>
              <label class="btn btn-sm btn-cyan" style="cursor:pointer;">
                📤 뽑은 반격 영상 넣기
                <input type="file" accept="video/*" data-cs-upload="${slotKey}" style="display:none;" />
              </label>
              <button type="button" class="btn btn-sm btn-primary" data-cs-step="summary">다음: 5. 핵심 요약 & 내보내기 →</button>
            </div>
          </div>
        </div>
      `;
    }

    // ─── 5. 핵심 요약 · 내보내기 ───
    else {
      mainHtml = `
        <div class="cs-layout ${st.aspect === '16:9' ? 'wide' : ''}">
          <div>
            ${renderPreviewStageBox({
              mediaHtml: `<img src="./assets/ep02/keyframes/all-keyframes-contact-sheet.jpg" alt="전체 흐름 요약" style="object-fit:contain;" />`,
              badge: 'MAT STORY · 핵심 요약 REPLAY',
              topCallout: '<span class="cs-step-chip">① 쳐내기</span> <span class="cs-step-chip">② 발 먼저</span> <span class="cs-step-chip">③ 각도 드라이브</span>',
              captionKo: '“기억하세요. 차이는 기술이 아니라 순서였습니다. 퇴근 후 매트에서 바로 써먹으세요!”',
              captionEn: '“Remember: the difference wasn’t the move—it was the order.”',
              avatar: './assets/avatar/05_glasses_flash.png'
            })}
          </div>
          <div class="cs-panel">
            <h3>5단계 · 핵심 요약 & 원클릭 내보내기 (${st.aspect})</h3>
            <p class="cs-desc">현재 선택된 비율(<strong>${st.aspect}</strong>)에 맞춰 유료 AI 프롬프트 팩과 FFmpeg 자동 합본 스크립트를 바로 내려받으세요.</p>
            <div class="wiz-btn-stack">
              <button type="button" class="btn btn-primary" data-cs-dl-url="./assets/ep02/EP02_DRAFT_9x16.mp4" data-cs-dl-name="EP02_DRAFT_9x16.mp4">⬇ 30.5초 가안 MP4 다운로드 (12MB)</button>
              <button type="button" class="btn btn-orange" id="cs-dl-prompts">⬇ 유료 AI 프롬프트 전체 팩 (${st.aspect} · .txt)</button>
              <button type="button" class="btn btn-cyan" id="cs-dl-ffmpeg">⬇ FFmpeg 합본 스크립트 (${st.aspect} · .sh)</button>
              <button type="button" class="btn" data-cs-dl-url="./assets/ep02/keyframes/all-keyframes-contact-sheet.jpg" data-cs-dl-name="EP02_12cut_contact_sheet.jpg">⬇ 12컷 키프레임 시트 (.jpg)</button>
              <button type="button" class="btn" data-cs-dl-url="./assets/ep02/ep02-source-segment.mp4" data-cs-dl-name="ep02-source-segment.mp4">⬇ 원본 경기 클립 (.mp4)</button>
            </div>
          </div>
        </div>
      `;
    }

    container.innerHTML = topBar + mainHtml;

    // Bind events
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
        ctx.showToast(`화면 비율을 ${st.aspect}로 전환했습니다 (프롬프트 & FFmpeg 자동 반영)`);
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
        ctx.showToast('프롬프트를 클립보드에 복사했습니다!');
      });
    });

    container.querySelectorAll('[data-cs-copy-flow]').forEach((b) => {
      b.addEventListener('click', async () => {
        const txt = copyMap[b.dataset.csCopyFlow];
        if (!txt) return;
        try { await navigator.clipboard.writeText(txt); } catch (_) {}
        ctx.showToast('프롬프트 복사 완료 — 내 Google Flow 프로젝트를 엽니다!');
        window.open(flowUrl, '_blank', 'noopener');
      });
    });

    container.querySelectorAll('[data-cs-dl-url]').forEach((b) => {
      b.addEventListener('click', () => {
        downloadUrl(b.dataset.csDlUrl, b.dataset.csDlName || 'download');
        ctx.showToast(`다운로드: ${b.dataset.csDlName}`);
      });
    });

    container.querySelectorAll('[data-cs-upload]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const f = e.target.files[0];
        if (!f) return;
        runtimeClips[inp.dataset.csUpload] = URL.createObjectURL(f);
        ctx.showToast(`${f.name} 적용 완료!`);
        renderCoachStudio(container, ctx);
      });
    });

    container.querySelector('#cs-dl-prompts')?.addEventListener('click', () => {
      downloadText(`MATSTORY_EP02_paid_prompts_${st.aspect.replace(':', 'x')}.txt`, buildPaidPromptsPackTxt(st.aspect));
      ctx.showToast('유료 AI 프롬프트 전체 팩 다운로드 완료!');
    });

    container.querySelector('#cs-dl-ffmpeg')?.addEventListener('click', () => {
      downloadText(`MATSTORY_EP02_${st.aspect.replace(':', 'x')}.sh`, buildCoachFfmpegSh(st.aspect));
      ctx.showToast('FFmpeg 합본 스크립트 다운로드 완료!');
    });
  }

  window.WhatIfCoachStudio = { renderCoachStudio };
})();
