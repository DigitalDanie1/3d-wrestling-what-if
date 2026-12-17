(() => {
  const STORAGE_KEY = 'wrestling_ep02_beatchain_v1';
  const DEFAULT_FLOW_URL = 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d';

  const WIZARD_STEPS = [
    { id: 'overview', num: '1', label: '원본 & 흐름' },
    { id: 'beats', num: '2', label: '비트 생성 · 검수 (A2→D5)' },
    { id: 'script', num: '3', label: '자막 & VO (30.5초)' },
    { id: 'export', num: '4', label: '조립 & 게시 판정' }
  ];

  const FLOW_8_STEPS = [
    '01 원본 (0–3s)',
    '02 실수 (3–6s)',
    '03 설명 (6–10s)',
    '04 What if? PAUSE',
    '05 Rewind',
    '06 이렇게 했어야 (A2–A5)',
    '07 결과 역전 (A6–A7)',
    '08 방어 입장 (D1–D5)'
  ];

  const COMMON_PREFIX = `Stylized 3D wrestling explainer, vertical 9:16, first-person head-mounted GoPro camera locked for the whole clip, never third person. My bare forearms huge in the foreground bottom corners. Opponent face large and front. Navy singlet attacker, yellow singlet defender, plain singlets, no wristbands, no sleeves, no gloves, no text, no logos. Blue mat with yellow circle, dark arena crowd. Heavy grounded wrestling motion, feet planted, no dancing, no extra limbs.`;

  const TRACK_PREFIX = {
    A: `I am the navy singlet attacker. The yellow singlet defender faces my camera.`,
    D: `I am the yellow singlet defender. The navy singlet attacker faces my camera. My forearms are bare skin, no yellow sleeves or gloves.`
  };

  const COMMON_SUFFIX = `One single action only. Start exactly from the input image pose. End in the described end pose and hold it. Do not continue into the next technique.`;

  const BEATS = [
    {
      id: 'A2', track: 'A', title: '왼손으로 상대 손 쳐내기',
      action: '왼손으로 노랑 오른손을 왼쪽 아래로 쳐내기 (엉덩이 제자리)',
      forbid: '손싸움 · 슛 · 손목밴드 · 전신 금지',
      startRef: 'A1prime-start-clean.jpg', endRef: 'A2-end-target.jpg',
      defaultStartUrl: './assets/ep02/keyframes/A1prime-start-clean.jpg',
      defaultEndUrl: './assets/ep02/keyframes/A2-end-target.jpg',
      promptBody: `My left hand slaps the yellow opponent's gripping hand off my neck, knocking his hand down and outward to the left. My hips stay in place, I do not shoot yet. End pose: his hand is off my neck and dropped low, the path on that side is open.`
    },
    {
      id: 'A3', track: 'A', title: '수직 레벨체인지',
      action: '엉덩이를 수직으로 낮춤 (양손은 가드 유지)',
      forbid: '손 먼저 뻗기 · 허리만 숙이기 금지',
      startRef: 'A2 끝 프레임', endRef: 'A3-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/A3-end-target.jpg',
      promptBody: `I drop my hips straight down into a low stance, knees bent, head up looking at his front leg on the left side of frame, the side I just cleared. My hands stay in guard and do not reach. End pose: low level-changed stance, feet still planted.`
    },
    {
      id: 'A4', track: 'A', title: '35° 대각선 앞발 스텝 (발 먼저!)',
      action: '열린 왼쪽으로 35° 대각선 앞발 착지 (손은 아직 안 닿음)',
      forbid: '손이 발보다 먼저 닿으면 즉시 FAIL · 정면 진입 금지',
      startRef: 'A3 끝 프레임', endRef: 'A4-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/A4-end-target.jpg',
      promptBody: `I step my left foot diagonally forward to the left at 35 degrees to the outside of his front foot on the left side of frame, my right trail foot follows. My hands still do not touch his leg. End pose: lead foot landed beside his front foot, my shoulder at his thigh height.`
    },
    {
      id: 'A5', track: 'A', title: '양손 앞다리 감아 가슴 잠금',
      action: '발 착지 후 양손으로 왼쪽 앞다리 감아 가슴에 잠금',
      forbid: '반대 다리 · 한 손 · 상대 얼굴 사라짐 금지',
      startRef: 'A4 끝 프레임', endRef: 'A5-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/A5-end-target.jpg',
      promptBody: `Only after my foot has landed, both my hands wrap and lock behind his front leg on the left side of frame, pulling it tight to my chest, my left shoulder against the front of his thigh. His face stays visible in front. End pose: leg locked to my chest, hands clasped.`
    },
    {
      id: 'A6', track: 'A', title: '각도 방향 드라이브',
      action: '잠금 유지하고 왼쪽 각도로 뒷발 밀어 드라이브',
      forbid: '들어올리기(리프트) · 잠금 풀림 금지',
      startRef: 'A5 끝 프레임', endRef: 'A6-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/A6-end-target.jpg',
      promptBody: `Keeping his left-side leg locked to my chest, I drive forward and to the left off my right trail foot. He is pushed backward onto his heels. I do not lift him. End pose: he is falling backward, leg still locked.`
    },
    {
      id: 'A7', track: 'A', title: '피니시 +2 컨트롤',
      action: '노랑 엉덩이/등 매트 착지, 위에서 컨트롤 유지',
      forbid: '위치 뒤집힘 · 3인칭 전환 금지',
      startRef: 'A6 끝 프레임', endRef: 'A7-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/A7-end-target.jpg',
      promptBody: `He lands on his hip and back on the mat while I stay on top controlling the locked leg. End pose: he is down, I am on top, hold for score.`
    },
    {
      id: 'D1', track: 'D', title: '남색 정면 슛인 맞이하기',
      action: '남색 머리 화면 오른쪽, 내 양손이 머리·어깨 위',
      forbid: '먼저 도망 · 정수리만 보임 · 좌우 섞임 금지',
      startRef: 'D1 시작 키프레임', endRef: 'D1-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/D1-end-target.jpg',
      promptBody: `The navy opponent shoots straight in low toward my legs, his face large in front of my camera, his head arriving on the right side of frame. My hands come down onto his head and shoulder. End pose: his head is in front of my chest on the right side of frame, my hands on him.`
    },
    {
      id: 'D2', track: 'D', title: '스플롤 (엉덩이 먼저 빼기)',
      action: '엉덩이·양다리 뒤로 뻗어 가슴 체중으로 납작하게 압박',
      forbid: '무릎 꿇기 · 다리 잡힘 금지',
      startRef: 'D1 끝 프레임', endRef: 'D2-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/D2-end-target.jpg',
      promptBody: `I sprawl: my hips shoot backward, both legs extend back with toes on the mat, my chest weight presses down on his head and shoulders. He flattens under me and cannot reach my legs. End pose: sprawled heavy on top of him.`
    },
    {
      id: 'D3', track: 'D', title: '양손으로 머리·어깨 누르기',
      action: '양손으로 남색 머리·어깨(오른쪽)를 매트에 고정',
      forbid: '목 조르기 · 노란 소매/장갑 금지',
      startRef: 'D2 끝 프레임', endRef: 'D3-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/D3-end-target.jpg',
      promptBody: `Keeping my sprawl weight down, both my hands press his head and shoulder, still on the right side of frame, toward the mat and hold him flat. End pose: he is pinned flat, my hands fixed on his head and shoulder.`
    },
    {
      id: 'D4', track: 'D', title: '프론트 헤드락 잠그기',
      action: '오른팔 감고 왼손으로 오른손목 잡아 잠금',
      forbid: '정수리만 보임 · 팔다리 합체 금지',
      startRef: 'D3 끝 프레임', endRef: 'D4-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/D4-end-target.jpg',
      promptBody: `I wrap my right arm around his head and arm, on the right side of frame, into a front headlock and my left hand grabs my right wrist to lock it, shifting my weight to that side. End pose: front headlock locked, his head fixed against my right side.`
    },
    {
      id: 'D5', track: 'D', title: '오른쪽으로 돌아 뒤로 가기 +2',
      action: '오른쪽으로 돌아 남색 등 위 컨트롤 (+2)',
      forbid: '정수리 위주 · 3인칭 이탈 금지',
      startRef: 'D4 끝 프레임', endRef: 'D5-end-target.jpg',
      defaultStartUrl: '', defaultEndUrl: './assets/ep02/keyframes/D5-end-target.jpg',
      promptBody: `Keeping the front headlock locked with my right arm, I circle toward the right side of frame behind him and climb onto his back with my chest on his back. End pose: I am behind and on top controlling him, hold for score.`
    }
  ];

  const CHECKLIST_10 = [
    { id: 'c1', label: 'POV 유지 (내 몸통/전신 없음)' },
    { id: 'c2', label: '색 고정 (남색=공격, 노랑=방어)' },
    { id: 'c3', label: '얼굴 동일성 유지' },
    { id: 'c4', label: '팔다리 개수·분리 명확' },
    { id: 'c5', label: '내 맨 전완 하단 전경 크게 보임' },
    { id: 'c6', label: '상대 얼굴 정면 크게 (정수리만 X)' },
    { id: 'c7', label: '발 고정 · 춤/바운스 없음' },
    { id: 'c8', label: '손목밴드·글자·로고·소매 없음' },
    { id: 'c9', label: '끝 자세가 다음 비트와 연결' },
    { id: 'c10', label: '접촉·순서 정확 (A4 발 먼저!)' }
  ];

  const DEFAULT_SCRIPT_305 = [
    { start: 0.0, end: 3.0, stage: '원본', ko: '손은 닿았는데, 발이 멀었습니다.', en: "His hand reached. His feet didn't." },
    { start: 3.0, end: 6.0, stage: '실수', ko: '웰시는 목을 잡힌 채 정면으로 들어갔어요.', en: 'Welsh shot straight in, collar still on his neck.' },
    { start: 6.0, end: 10.0, stage: '설명', ko: '손만 뻗으면 힘이 안 실립니다. 스플롤에 그대로 깔려요.', en: "Reach with hands alone and there's no power. The sprawl flattens him." },
    { start: 10.0, end: 11.5, stage: 'What if?', ko: 'What if?', en: 'What if?' },
    { start: 11.5, end: 13.0, stage: 'Rewind', ko: '다시, 그 순간으로.', en: 'Rewind to that moment.' },
    { start: 13.0, end: 15.5, stage: 'A2–A3', ko: '먼저 손을 쳐내고, 낮춥니다.', en: 'Clear the hand first. Then drop your level.' },
    { start: 15.5, end: 18.5, stage: 'A4–A5', ko: '발이 먼저 들어가고, 손은 나중에 잠급니다.', en: 'Feet step in first. Hands lock after.' },
    { start: 18.5, end: 21.5, stage: 'A6–A7', ko: '각도로 밀면 결과가 바뀝니다. 플러스 투.', en: 'Drive at an angle and the result flips. Plus two.' },
    { start: 21.5, end: 25.0, stage: 'D1–D3', ko: '방어 입장에선 엉덩이부터 빼고, 머리를 누르세요.', en: 'On defense: hips back first, then press the head down.' },
    { start: 25.0, end: 28.0, stage: 'D4–D5', ko: '프론트 헤드락 잠그고 뒤로 돌면 플러스 투.', en: 'Lock the front headlock, go behind. Plus two.' },
    { start: 28.0, end: 30.5, stage: '마무리', ko: '차이는 기술이 아니라 순서였습니다.', en: "The difference wasn't the move. It was the order." }
  ];

  const runtimeAssets = {
    startImages: {},
    endRefImages: {},
    takes: {} // beatId -> [{ id, name, url, frames: [], fails: {} }]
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
      wizardStep: 'beats', // Start straight on the click-click Beat production workflow!
      selectedBeat: 'A2',
      promotedBeats: {},
      rejectLog: [],
      rightsCleared: false,
      voChoice: 'undecided',
      script: DEFAULT_SCRIPT_305.map((r) => ({ ...r }))
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        ...def,
        ...saved,
        promotedBeats: { ...(saved.promotedBeats || {}) },
        rejectLog: Array.isArray(saved.rejectLog) ? saved.rejectLog : [],
        script: Array.isArray(saved.script) && saved.script.length ? saved.script : def.script
      };
    } catch (_) {
      return def;
    }
  }

  let st = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(st)); } catch (_) {}
  }

  function getFullPrompt(beat) {
    return `${COMMON_PREFIX}\n${TRACK_PREFIX[beat.track]}\n\n${beat.promptBody}\n\n${COMMON_SUFFIX}`;
  }

  function formatSrtTime(sec) {
    const msTotal = Math.max(0, Math.round(Number(sec || 0) * 1000));
    const h = Math.floor(msTotal / 3600000);
    const m = Math.floor((msTotal % 3600000) / 60000);
    const s = Math.floor((msTotal % 60000) / 1000);
    const ms = msTotal % 1000;
    const p = (n, w = 2) => String(n).padStart(w, '0');
    return `${p(h)}:${p(m)}:${p(s)},${p(ms, 3)}`;
  }

  function buildSrt(mode) {
    return st.script
      .map((row, idx) => {
        const body = mode === 'ko' ? row.ko : mode === 'en' ? row.en : `${row.ko}\n${row.en}`;
        return `${idx + 1}\n${formatSrtTime(row.start)} --> ${formatSrtTime(row.end)}\n${body}`;
      })
      .join('\n\n') + '\n';
  }

  function buildAllPromptsTxt() {
    return BEATS.map((b) => `=== ${b.id} · ${b.title} ===\n${getFullPrompt(b)}`).join('\n\n') + '\n';
  }

  function buildEp02FfmpegScript() {
    return `#!/usr/bin/env bash
# EP02 1080x1920 (9:16) 30.5초 비트 체인 조립 스크립트 (-14 LUFS 목표)
set -euo pipefail
FFMPEG="\${FFMPEG:-ffmpeg}"

REQUIRED=("ep02-source-segment.mp4" "A2.mp4" "A3.mp4" "A4.mp4" "A5.mp4" "A6.mp4" "A7.mp4" "D1.mp4" "D2.mp4" "D3.mp4" "D4.mp4" "D5.mp4")
for f in "\${REQUIRED[@]}"; do
  [[ -f "$f" ]] || { echo "누락된 파일: $f"; exit 1; }
done

"$FFMPEG" -y \\
  -i ep02-source-segment.mp4 \\
  -i A2.mp4 -i A3.mp4 -i A4.mp4 -i A5.mp4 -i A6.mp4 -i A7.mp4 \\
  -i D1.mp4 -i D2.mp4 -i D3.mp4 -i D4.mp4 -i D5.mp4 \\
  -filter_complex "\\
    [0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v0];\\
    [1:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v1];\\
    [2:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v2];\\
    [3:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v3];\\
    [4:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v4];\\
    [5:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v5];\\
    [6:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v6];\\
    [7:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v7];\\
    [8:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v8];\\
    [9:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v9];\\
    [10:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v10];\\
    [11:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setpts=PTS-STARTPTS[v11];\\
    [v0][v1][v2][v3][v4][v5][v6][v7][v8][v9][v10][v11]concat=n=12:v=1:a=0[vout]" \\
  -map "[vout]" -c:v libx264 -pix_fmt yuv420p -crf 18 -r 30 "EP02_1080x1920_assembled.mp4"
echo "완료 -> EP02_1080x1920_assembled.mp4"
`;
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

  async function extractFramesEveryQuarterSec(videoUrl) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.src = videoUrl;
      video.muted = true;
      video.playsInline = true;
      video.addEventListener('error', () => reject(new Error('프레임 추출 실패')));
      video.addEventListener('loadedmetadata', async () => {
        const dur = Math.min(10, video.duration || 2);
        const w = 180;
        const h = Math.round((w * (video.videoHeight || 480)) / (video.videoWidth || 270));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const c = canvas.getContext('2d');
        const times = [];
        for (let t = 0; t <= dur - 0.05; t += 0.25) times.push(Number(t.toFixed(2)));
        if (!times.length || dur - times[times.length - 1] > 0.08) times.push(Number(Math.max(0, dur - 0.04).toFixed(2)));
        const frames = [];
        for (const t of times) {
          await new Promise((res) => {
            video.addEventListener('seeked', () => {
              c.drawImage(video, 0, 0, w, h);
              frames.push({ t, dataUrl: canvas.toDataURL('image/png') });
              res();
            }, { once: true });
            video.currentTime = t;
          });
        }
        resolve(frames);
      });
    });
  }

  async function extractLastFramePng(videoUrl) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.src = videoUrl;
      video.muted = true;
      video.playsInline = true;
      video.addEventListener('error', () => reject(new Error('끝 프레임 추출 실패')));
      video.addEventListener('loadedmetadata', () => {
        video.addEventListener('seeked', () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 1080;
          canvas.height = video.videoHeight || 1920;
          canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/png'));
        }, { once: true });
        video.currentTime = Math.max(0, (video.duration || 1) - 0.04);
      });
    });
  }

  function renderEp02BeatChainStage(container, ctx) {
    const promotedCount = BEATS.filter((b) => Boolean(st.promotedBeats[b.id])).length;
    const snsReady = promotedCount === BEATS.length && st.rightsCleared && st.voChoice !== 'undecided';
    const flowUrl = ctx.getFlowUrl() || DEFAULT_FLOW_URL;

    // Step stepper header (super clean, 4 tabs only)
    const stepperHtml = `
      <div class="wiz-bar">
        <div class="wiz-tabs">
          ${WIZARD_STEPS.map(
            (w) => `
            <button type="button" class="wiz-tab ${st.wizardStep === w.id ? 'active' : ''}" data-wiz-step="${w.id}">
              <span class="wiz-num">${w.num}</span>
              <span>${w.label}</span>
            </button>
          `
          ).join('')}
        </div>
        <div class="wiz-status ${snsReady ? 'ok' : 'no'}">
          ${snsReady ? '✓ SNS 게시 가능' : `승격 ${promotedCount}/11 · 게시 대기`}
        </div>
      </div>
    `;

    let bodyHtml = '';

    // ─── STEP 1: 원본 & 흐름 ───
    if (st.wizardStep === 'overview') {
      bodyHtml = `
        <div class="wiz-card">
          <div class="wiz-head">
            <div>
              <h2>STEP 1 · 원본 경기 & 8단계 흐름 확인</h2>
              <p>EP02 (웰시 남색·공격 vs 만타노나 노랑·방어 · 4:58–5:06 · 분기점 5.54초) — <strong>“손은 닿았는데, 발이 멀었습니다.”</strong></p>
            </div>
            <button type="button" class="btn btn-primary" data-wiz-step="beats">다음: 비트 생성(A2) 시작 →</button>
          </div>

          <div class="wiz-flow-strip">
            ${FLOW_8_STEPS.map((s) => `<span>${esc(s)}</span>`).join('')}
          </div>

          <div class="grid-2" style="margin-top:14px;">
            <div class="wiz-media-box">
              <div class="wiz-media-label">원본 현실 구간 (생성 금지 · 그대로 사용)</div>
              <video src="./assets/ep02/ep02-source-segment.mp4" controls playsinline preload="metadata"></video>
              <button type="button" class="btn btn-sm" data-bc-dl-url="./assets/ep02/ep02-source-segment.mp4" data-bc-dl-name="ep02-source-segment.mp4">⬇ 원본 MP4 다운로드</button>
            </div>
            <div class="wiz-media-box">
              <div class="wiz-media-label">전체 12컷 키프레임 목표 (A1' → A7, D1 → D5)</div>
              <img src="./assets/ep02/keyframes/all-keyframes-contact-sheet.jpg" alt="12컷 키프레임" />
              <button type="button" class="btn btn-sm" data-bc-dl-url="./assets/ep02/keyframes/all-keyframes-contact-sheet.jpg" data-bc-dl-name="all-keyframes-contact-sheet.jpg">⬇ 12컷 시트 다운로드</button>
            </div>
          </div>
        </div>
      `;
    }

    // ─── STEP 2: 비트 생성 & 검수 (CLICK-CLICK-CLICK!) ───
    else if (st.wizardStep === 'beats') {
      const beat = BEATS.find((b) => b.id === st.selectedBeat) || BEATS[0];
      const beatIdx = BEATS.findIndex((b) => b.id === beat.id);
      const nextBeat = BEATS[beatIdx + 1] || null;
      const startUrl = runtimeAssets.startImages[beat.id] || beat.defaultStartUrl || '';
      const endUrl = runtimeAssets.endRefImages[beat.id] || beat.defaultEndUrl || '';
      const takes = runtimeAssets.takes[beat.id] || [];
      const activeTake = takes[takes.length - 1] || null;
      const failCount = activeTake ? Object.values(activeTake.fails || {}).filter(Boolean).length : 0;
      const isPromoted = Boolean(st.promotedBeats[beat.id]);

      bodyHtml = `
        <div class="wiz-card">
          <!-- Compact 11-beat progress strip -->
          <div class="wiz-beat-rail">
            ${BEATS.map((b) => {
              const prom = Boolean(st.promotedBeats[b.id]);
              return `<button type="button" class="wiz-beat-btn ${b.track.toLowerCase()} ${b.id === beat.id ? 'active' : ''} ${prom ? 'done' : ''}" data-select-beat="${b.id}">
                ${b.id}${prom ? ' ✓' : ''}
              </button>`;
            }).join('')}
          </div>

          <!-- Focused single-beat header -->
          <div class="wiz-beat-titlebar">
            <div>
              <span class="branch-pill ${beat.track === 'A' ? 'reality' : 'whatif'}">${beat.track === 'A' ? '공격 A트랙 · 남색 POV' : '방어 D트랙 · 노랑 POV'}</span>
              <h2 style="margin:6px 0 2px; font-size:19px;">${beat.id} · ${esc(beat.title)}</h2>
              <div style="font-size:13px; color:#cbd5e1;">${esc(beat.action)} <span style="color:#fda4af; margin-left:8px;">(금지: ${esc(beat.forbid)})</span></div>
            </div>
            ${isPromoted ? `<span class="bc-verdict-pill pass" style="font-size:12px; padding:5px 12px;">✓ 승격 완료</span>` : ''}
          </div>

          <!-- 3 BIG CLICK-CLICK ACTION COLUMNS -->
          <div class="wiz-3step">
            <!-- CLICK 1: Start Image -->
            <div class="wiz-box">
              <div class="wiz-box-step">클릭 ① · 시작 이미지 준비</div>
              <div class="wiz-img-pair">
                <div class="wiz-img-slot">
                  <span>시작 (Input)</span>
                  ${startUrl ? `<img src="${startUrl}" alt="시작" />` : `<div class="wiz-empty-sm">이전 비트 통과 시 자동 채워짐</div>`}
                </div>
                <div class="wiz-img-slot">
                  <span>끝 목표 (참고)</span>
                  ${endUrl ? `<img src="${endUrl}" alt="목표" />` : `<div class="wiz-empty-sm">없음</div>`}
                </div>
              </div>
              <div class="wiz-btn-stack">
                ${
                  startUrl
                    ? `<button type="button" class="btn btn-primary" data-bc-dl-url="${esc(startUrl)}" data-bc-dl-name="${esc(beat.startRef)}">⬇ 1. 시작 이미지 다운로드</button>`
                    : `<label class="btn btn-primary" style="cursor:pointer;">📂 시작 이미지 직접 올리기<input type="file" accept="image/*" id="bc-input-start-img" style="display:none;" /></label>`
                }
                ${startUrl ? `<label class="btn btn-sm" style="cursor:pointer;">다른 시작 이미지로 교체<input type="file" accept="image/*" id="bc-input-start-img" style="display:none;" /></label>` : ''}
              </div>
            </div>

            <!-- CLICK 2: Copy Prompt + Open Flow -->
            <div class="wiz-box">
              <div class="wiz-box-step">클릭 ② · Flow에서 영상 뽑기</div>
              <p class="wiz-box-hint">버튼 한 번이면 <strong>${beat.id} 확정 영문 프롬프트</strong>가 복사되면서 내 Google Flow 프로젝트가 바로 열립니다. (최대 4테이크)</p>
              <div class="wiz-btn-stack">
                <button type="button" class="btn btn-orange" id="bc-copy-open-flow">📋 2. 프롬프트 복사 + 내 Flow 열기 ↗</button>
                <button type="button" class="btn btn-sm" id="bc-copy-prompt">프롬프트만 복사</button>
              </div>
              <details class="wiz-mini-details">
                <summary>확정 프롬프트 원문 보기</summary>
                <pre>${esc(getFullPrompt(beat))}</pre>
              </details>
            </div>

            <!-- CLICK 3: Upload Take -> Auto 0.25s Frames -> Pass/Reject -->
            <div class="wiz-box">
              <div class="wiz-box-step">클릭 ③ · 뽑은 영상 올리고 판정 (${takes.length}/4)</div>
              <label class="btn btn-cyan" style="cursor:pointer; width:100%;">
                📤 3. 뽑은 ${beat.id} 영상 올리기 (자동 0.25초 검수)
                <input type="file" accept="video/*" id="bc-upload-take" style="display:none;" ${takes.length >= 4 ? 'disabled' : ''} />
              </label>

              ${
                activeTake
                  ? `
                    <video src="${activeTake.url}" controls playsinline class="wiz-take-vid"></video>
                    ${
                      activeTake.frames.length
                        ? `<div class="bc-frame-strip">
                            ${activeTake.frames.map((fr) => `<div class="bc-frame-item"><img src="${fr.dataUrl}" /><span>${fr.t.toFixed(2)}s</span></div>`).join('')}
                          </div>`
                        : `<div style="font-size:11.5px; color:#67e8f9;">0.25초 프레임 자동 추출 중...</div>`
                    }
                    <div class="wiz-fail-label">문제 있는 항목만 클릭하세요 (0개 = 통과):</div>
                    <div class="wiz-fail-chips">
                      ${CHECKLIST_10.map((c) => {
                        const isFail = Boolean(activeTake.fails?.[c.id]);
                        return `<button type="button" class="wiz-fail-chip ${isFail ? 'fail' : ''}" data-toggle-fail="${c.id}">${isFail ? '✕ ' : ''}${esc(c.label)}</button>`;
                      }).join('')}
                    </div>
                    <div class="wiz-verdict-row">
                      <button type="button" class="btn btn-primary" id="bc-promote-active" ${failCount > 0 ? 'disabled' : ''}>
                        ${nextBeat ? `✓ 통과 · 끝 프레임 뽑고 ${nextBeat.id}로 →` : '✓ 최종 통과 · 자막 단계로 →'}
                      </button>
                      <button type="button" class="btn" id="bc-reject-active">✕ 기각</button>
                    </div>
                  `
                  : `<div class="wiz-empty-lg">Flow에서 뽑은 영상을 올리면<br/><strong>0.25초 프레임이 자동으로 펼쳐집니다.</strong></div>`
              }
            </div>
          </div>
        </div>
      `;
    }

    // ─── STEP 3: 자막 & VO ───
    else if (st.wizardStep === 'script') {
      bodyHtml = `
        <div class="wiz-card">
          <div class="wiz-head">
            <div>
              <h2>STEP 3 · 30.5초 확정 자막 & VO</h2>
              <p>한/영 이중자막이 타이밍에 맞춰 준비되어 있습니다. 필요 시 수정 후 바로 내려받으세요.</p>
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-primary" id="bc-dl-srt-both">⬇ 한/영 자막 (.srt)</button>
              <button type="button" class="btn btn-sm" id="bc-dl-srt-ko">한국어 (.srt)</button>
              <button type="button" class="btn btn-sm" id="bc-dl-srt-en">영어 (.srt)</button>
              <button type="button" class="btn btn-cyan" data-wiz-step="export">다음: 조립 & 판정 →</button>
            </div>
          </div>

          <div class="bc-script-table" style="margin-top:12px;">
            ${st.script
              .map(
                (r, i) => `
              <div class="bc-script-row" style="grid-template-columns:110px 1fr 1fr;">
                <div class="bc-script-time"><strong>${r.start.toFixed(1)}–${r.end.toFixed(1)}s</strong><span>${esc(r.stage)}</span></div>
                <input type="text" data-sc-idx="${i}" data-sc-field="ko" value="${esc(r.ko)}" />
                <input type="text" data-sc-idx="${i}" data-sc-field="en" value="${esc(r.en)}" />
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    // ─── STEP 4: 최종 조립 & 게시 판정 ───
    else {
      bodyHtml = `
        <div class="wiz-card">
          <div class="wiz-head">
            <div>
              <h2>STEP 4 · 1080×1920 최종 조립 & SNS 게시 판정</h2>
              <p>11개 비트 전부 승격 + VO 결정 + 원본 권리 확인이 끝나야 SNS 게시 가능으로 표시됩니다.</p>
            </div>
            <span class="wiz-status ${snsReady ? 'ok' : 'no'}" style="font-size:13px; padding:6px 14px;">
              ${snsReady ? '✓ SNS 게시 가능' : `⛔ SNS 게시 불가 (${promotedCount}/11 승격)`}
            </span>
          </div>

          <div class="grid-3" style="margin-top:14px;">
            <div class="bc-gate-box">
              <strong>1. 비트 체인 승격</strong>
              <div class="bc-gate-val">${promotedCount} / 11 완료</div>
              <button type="button" class="btn btn-sm" style="margin-top:8px;" data-wiz-step="beats">← 비트 검수로 이동</button>
            </div>
            <div class="bc-gate-box">
              <strong>2. VO 녹음 방식</strong>
              <select id="bc-vo-choice" style="margin-top:8px;">
                <option value="undecided" ${st.voChoice === 'undecided' ? 'selected' : ''}>미결정</option>
                <option value="owner" ${st.voChoice === 'owner' ? 'selected' : ''}>본인 목소리 녹음 (추천)</option>
                <option value="tts" ${st.voChoice === 'tts' ? 'selected' : ''}>임시 TTS 사용</option>
              </select>
            </div>
            <div class="bc-gate-box">
              <strong>3. 원본 방송 영상 권리</strong>
              <label class="check-row ${st.rightsCleared ? 'checked' : ''}" style="margin-top:8px;">
                <input type="checkbox" id="bc-rights-chk" ${st.rightsCleared ? 'checked' : ''} />
                <span class="check-text" style="font-size:12px;">권리 확인 완료</span>
              </label>
            </div>
          </div>

          <div class="btn-row" style="margin-top:16px;">
            <button type="button" class="btn btn-primary" id="bc-dl-ffmpeg">⬇ 1080×1920 FFmpeg 조립 스크립트 (.sh)</button>
            <button type="button" class="btn" id="bc-dl-prompts">⬇ 전체 11비트 프롬프트 (.txt)</button>
            <button type="button" class="btn" id="bc-dl-srt-both">⬇ 한/영 자막 (.srt)</button>
            <button type="button" class="btn" id="bc-dl-report">⬇ 검수 리포트 (.json)</button>
          </div>
        </div>
      `;
    }

    container.innerHTML = stepperHtml + bodyHtml;

    // --- Event bindings ---
    container.querySelectorAll('[data-wiz-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.wizardStep = btn.dataset.wizStep;
        saveState();
        renderEp02BeatChainStage(container, ctx);
      });
    });

    container.querySelectorAll('[data-select-beat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.selectedBeat = btn.dataset.selectBeat;
        saveState();
        renderEp02BeatChainStage(container, ctx);
      });
    });

    container.querySelectorAll('[data-bc-dl-url]').forEach((btn) => {
      btn.addEventListener('click', () => {
        downloadUrl(btn.dataset.bcDlUrl, btn.dataset.bcDlName || 'download');
        ctx.showToast(`다운로드: ${btn.dataset.bcDlName}`);
      });
    });

    const beat = BEATS.find((b) => b.id === st.selectedBeat) || BEATS[0];
    const beatIdx = BEATS.findIndex((b) => b.id === beat.id);
    const nextBeat = BEATS[beatIdx + 1] || null;

    container.querySelector('#bc-copy-prompt')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(getFullPrompt(beat)); } catch (_) {}
      ctx.showToast(`${beat.id} 프롬프트 복사 완료!`);
    });

    container.querySelector('#bc-copy-open-flow')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(getFullPrompt(beat)); } catch (_) {}
      ctx.showToast(`${beat.id} 프롬프트 복사됨 — 내 Google Flow를 엽니다!`);
      window.open(flowUrl, '_blank', 'noopener');
    });

    container.querySelector('#bc-input-start-img')?.addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      runtimeAssets.startImages[beat.id] = URL.createObjectURL(f);
      ctx.showToast(`${beat.id} 시작 이미지 적용됨`);
      renderEp02BeatChainStage(container, ctx);
    });

    container.querySelector('#bc-upload-take')?.addEventListener('change', async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (!runtimeAssets.takes[beat.id]) runtimeAssets.takes[beat.id] = [];
      const tk = { id: `tk_${Date.now()}`, name: f.name, url: URL.createObjectURL(f), frames: [], fails: {} };
      runtimeAssets.takes[beat.id].push(tk);
      renderEp02BeatChainStage(container, ctx);
      try {
        tk.frames = await extractFramesEveryQuarterSec(tk.url);
        ctx.showToast(`0.25초 프레임 ${tk.frames.length}장 자동 추출 완료!`);
        renderEp02BeatChainStage(container, ctx);
      } catch (_) {}
    });

    container.querySelectorAll('[data-toggle-fail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const takes = runtimeAssets.takes[beat.id] || [];
        const activeTake = takes[takes.length - 1];
        if (!activeTake) return;
        const k = btn.dataset.toggleFail;
        activeTake.fails[k] = !activeTake.fails[k];
        renderEp02BeatChainStage(container, ctx);
      });
    });

    container.querySelector('#bc-promote-active')?.addEventListener('click', async (e) => {
      const takes = runtimeAssets.takes[beat.id] || [];
      const activeTake = takes[takes.length - 1];
      if (!activeTake) return;
      e.target.disabled = true;
      e.target.textContent = '끝 프레임 추출 중...';
      try {
        const lastPng = await extractLastFramePng(activeTake.url);
        st.promotedBeats[beat.id] = { takeId: activeTake.id, takeName: activeTake.name, at: new Date().toISOString() };
        if (nextBeat) {
          runtimeAssets.startImages[nextBeat.id] = lastPng;
          st.selectedBeat = nextBeat.id;
          ctx.showToast(`${beat.id} 통과! 끝 프레임을 ${nextBeat.id} 시작 이미지에 연결했습니다.`);
        } else {
          st.wizardStep = 'script';
          ctx.showToast('11개 비트 전부 승격 완료! 자막 단계로 이동합니다.');
        }
        saveState();
        renderEp02BeatChainStage(container, ctx);
      } catch (err) {
        ctx.showToast(err.message || '추출 오류');
        renderEp02BeatChainStage(container, ctx);
      }
    });

    container.querySelector('#bc-reject-active')?.addEventListener('click', () => {
      const takes = runtimeAssets.takes[beat.id] || [];
      const activeTake = takes.pop();
      if (activeTake) {
        const failed = CHECKLIST_10.filter((c) => activeTake.fails?.[c.id]).map((c) => c.label);
        st.rejectLog.push({ beatId: beat.id, takeName: activeTake.name, failed, at: new Date().toISOString() });
        saveState();
        ctx.showToast(`${beat.id} 테이크 기각됨 — 새 테이크를 올려주세요.`);
      }
      renderEp02BeatChainStage(container, ctx);
    });

    container.querySelectorAll('[data-sc-idx]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        st.script[Number(e.target.dataset.scIdx)][e.target.dataset.scField] = e.target.value;
        saveState();
      });
    });

    container.querySelector('#bc-dl-srt-both')?.addEventListener('click', () => downloadText('EP02_subtitles_ko_en.srt', buildSrt('both')));
    container.querySelector('#bc-dl-srt-ko')?.addEventListener('click', () => downloadText('EP02_subtitles_ko.srt', buildSrt('ko')));
    container.querySelector('#bc-dl-srt-en')?.addEventListener('click', () => downloadText('EP02_subtitles_en.srt', buildSrt('en')));
    container.querySelector('#bc-dl-prompts')?.addEventListener('click', () => downloadText('EP02_11beats_prompts.txt', buildAllPromptsTxt()));
    container.querySelector('#bc-dl-ffmpeg')?.addEventListener('click', () => downloadText('EP02_assemble_1080x1920.sh', buildEp02FfmpegScript()));
    container.querySelector('#bc-dl-report')?.addEventListener('click', () => downloadText('EP02_production_report.json', JSON.stringify(st, null, 2)));

    container.querySelector('#bc-vo-choice')?.addEventListener('change', (e) => {
      st.voChoice = e.target.value;
      saveState();
      renderEp02BeatChainStage(container, ctx);
    });
    container.querySelector('#bc-rights-chk')?.addEventListener('change', (e) => {
      st.rightsCleared = e.target.checked;
      saveState();
      renderEp02BeatChainStage(container, ctx);
    });
  }

  window.WhatIfEp02BeatChain = { renderEp02BeatChainStage };
})();
