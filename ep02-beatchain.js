(() => {
  const STORAGE_KEY = 'wrestling_ep02_beatchain_v1';
  const DEFAULT_FLOW_URL = 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d';

  const FLOW_8_STEPS = [
    { id: 'orig', label: '01 원본', time: '0.0–3.0s', desc: '원본 영상 그대로 사용 (생성 금지)' },
    { id: 'mistake', label: '02 실수', time: '3.0–6.0s', desc: '목 잡힌 채 셋업 없이 정면 진입' },
    { id: 'why', label: '03 왜 안되는지 설명', time: '6.0–10.0s', desc: '손 0.055m / 발 0.623m → 힘 안 실림' },
    { id: 'whatif', label: '04 What if? (PAUSE)', time: '10.0–11.5s', desc: 'f166 / 5.54s 프리즈 & PAUSE' },
    { id: 'rewind', label: '05 Rewind', time: '11.5–13.0s', desc: '눈에 보이는 되감기 효과 & 글자' },
    { id: 'should', label: '06 이렇게 했어야 했다', time: '13.0–18.5s', desc: 'A2–A5: 쳐내기→낮추기→발 먼저→손 나중' },
    { id: 'altres', label: '07 원본 결과가 안 나왔을 것', time: '18.5–21.5s', desc: 'A6–A7: 각도 드라이브 → 피니시 +2' },
    { id: 'defense', label: '08 “방어” 입장이 되면 이렇게', time: '21.5–30.5s', desc: 'D1–D5: 스플롤→누르기→헤드락→뒤로 +2' }
  ];

  const COMMON_PREFIX = `Stylized 3D wrestling explainer, vertical 9:16, first-person head-mounted GoPro camera locked for the whole clip, never third person. My bare forearms huge in the foreground bottom corners. Opponent face large and front. Navy singlet attacker, yellow singlet defender, plain singlets, no wristbands, no sleeves, no gloves, no text, no logos. Blue mat with yellow circle, dark arena crowd. Heavy grounded wrestling motion, feet planted, no dancing, no extra limbs.`;

  const TRACK_PREFIX = {
    A: `I am the navy singlet attacker. The yellow singlet defender faces my camera.`,
    D: `I am the yellow singlet defender. The navy singlet attacker faces my camera. My forearms are bare skin, no yellow sleeves or gloves.`
  };

  const COMMON_SUFFIX = `One single action only. Start exactly from the input image pose. End in the described end pose and hold it. Do not continue into the next technique.`;

  const BEATS = [
    {
      id: 'A2', track: 'A', order: 1, title: 'A2 · 왼손으로 상대 손 쳐내기',
      action: '내 왼손으로 목을 잡은 노랑 오른손을 화면 왼쪽 바깥·아래로 쳐내기',
      endPose: '노랑 손이 목에서 떨어져 아래로 빠지고 왼쪽 길 열림. 엉덩이 제자리.',
      forbid: '손싸움 금지 · 아직 슛 금지 · 손목밴드/전신 금지',
      startRef: 'A1prime-start-clean.jpg', endRef: 'A2-end-target.jpg',
      defaultStartUrl: './assets/ep02/keyframes/A1prime-start-clean.jpg',
      defaultEndUrl: './assets/ep02/keyframes/A2-end-target.jpg',
      syncWord: '“쳐내고” = A2 접촉 (13.0–14.2s)',
      promptBody: `My left hand slaps the yellow opponent's gripping hand off my neck, knocking his hand down and outward to the left. My hips stay in place, I do not shoot yet. End pose: his hand is off my neck and dropped low, the path on that side is open.`
    },
    {
      id: 'A3', track: 'A', order: 2, title: 'A3 · 수직 레벨체인지',
      action: '엉덩이를 수직으로 낮추는 레벨체인지',
      endPose: '낮은 레벨체인지 스탠스, 무릎 굽힘, 시선은 왼쪽 앞다리. 양손은 가드 유지.',
      forbid: '손 먼저 뻗기 금지 · 허리만 숙이기 금지',
      startRef: 'A2 통과 테이크 끝 프레임', endRef: 'A3-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/A3-end-target.jpg',
      syncWord: '“낮춥니다” = A3 완료 (14.2–15.5s)',
      promptBody: `I drop my hips straight down into a low stance, knees bent, head up looking at his front leg on the left side of frame, the side I just cleared. My hands stay in guard and do not reach. End pose: low level-changed stance, feet still planted.`
    },
    {
      id: 'A4', track: 'A', order: 3, title: 'A4 · 35° 대각선 앞발 스텝 (발 먼저!)',
      action: '열린 왼쪽으로 35° 대각선 앞발 스텝 (노랑 앞발 바깥쪽 착지)',
      endPose: '앞발이 노랑 앞발 바깥쪽에 착지, 내 어깨는 상대 허벅지 높이. 손은 아직 안 닿음.',
      forbid: '손이 발보다 먼저 닿으면 즉시 FAIL · 정면 진입 금지',
      startRef: 'A3 통과 테이크 끝 프레임', endRef: 'A4-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/A4-end-target.jpg',
      syncWord: '“발이 먼저” = A4 착지 (15.5–17.0s)',
      promptBody: `I step my left foot diagonally forward to the left at 35 degrees to the outside of his front foot on the left side of frame, my right trail foot follows. My hands still do not touch his leg. End pose: lead foot landed beside his front foot, my shoulder at his thigh height.`
    },
    {
      id: 'A5', track: 'A', order: 4, title: 'A5 · 양손 앞다리 감아 가슴 잠금',
      action: '발 착지 후 양손으로 화면 왼쪽 앞다리를 감아 가슴에 잠금',
      endPose: '어깨는 허벅지 앞면, 양손 깍지 잠금, 노랑 얼굴 정면 유지.',
      forbid: '반대 다리 금지 · 한 손 금지 · 상대 얼굴 사라짐 금지',
      startRef: 'A4 통과 테이크 끝 프레임', endRef: 'A5-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/A5-end-target.jpg',
      syncWord: '“잠급니다” = A5 잠금 (17.0–18.5s)',
      promptBody: `Only after my foot has landed, both my hands wrap and lock behind his front leg on the left side of frame, pulling it tight to my chest, my left shoulder against the front of his thigh. His face stays visible in front. End pose: leg locked to my chest, hands clasped.`
    },
    {
      id: 'A6', track: 'A', order: 5, title: 'A6 · 각도 방향 드라이브',
      action: '잠금 유지하고 왼쪽 각도 방향으로 뒷발 밀어 드라이브',
      endPose: '노랑 뒤꿈치가 들리고 뒤로 밀려 넘어지기 시작함. 다리 잠금 유지.',
      forbid: '들어올리기(리프트) 금지 · 잠금 풀림 금지',
      startRef: 'A5 통과 테이크 끝 프레임', endRef: 'A6-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/A6-end-target.jpg',
      syncWord: '“각도로 밀면” = A6 드라이브 (18.5–20.0s)',
      promptBody: `Keeping his left-side leg locked to my chest, I drive forward and to the left off my right trail foot. He is pushed backward onto his heels. I do not lift him. End pose: he is falling backward, leg still locked.`
    },
    {
      id: 'A7', track: 'A', order: 6, title: 'A7 · 피니시 +2 컨트롤',
      action: '노랑 엉덩이/등 매트 착지, 나는 위에서 다리 컨트롤 유지',
      endPose: '노랑이 매트에 쓰러지고 나는 위에서 컨트롤 홀드 (+2).',
      forbid: '위치 뒤집힘 금지 · 3인칭 전환 금지',
      startRef: 'A6 통과 테이크 끝 프레임', endRef: 'A7-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/A7-end-target.jpg',
      syncWord: '“플러스 투” = A7 착지 (20.0–21.5s)',
      promptBody: `He lands on his hip and back on the mat while I stay on top controlling the locked leg. End pose: he is down, I am on top, hold for score.`
    },
    {
      id: 'D1', track: 'D', order: 7, title: 'D1 · 남색 정면 슛인 맞이하기',
      action: '남색 공격자의 정면 낮게 들어오는 슛인을 맞이 (남색 머리 화면 오른쪽)',
      endPose: '남색 머리 화면 오른쪽 정면 크게, 내 양손이 머리·어깨 위.',
      forbid: '내가 먼저 도망 금지 · 정수리만 보임 금지 · 좌우 섞임 금지',
      startRef: 'A트랙과 동일 얼굴/스타일 D1 시작 키프레임', endRef: 'D1-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/D1-end-target.jpg',
      syncWord: '“방어 입장에선” = D1 맞이 (21.5–22.5s)',
      promptBody: `The navy opponent shoots straight in low toward my legs, his face large in front of my camera, his head arriving on the right side of frame. My hands come down onto his head and shoulder. End pose: his head is in front of my chest on the right side of frame, my hands on him.`
    },
    {
      id: 'D2', track: 'D', order: 8, title: 'D2 · 스플롤 (엉덩이 먼저 빼기)',
      action: '스플롤: 엉덩이 뒤로, 양다리 뒤로 뻗기, 가슴 체중으로 압박',
      endPose: '남색이 아래에 납작하게 깔리고 내 다리에 못 닿음.',
      forbid: '무릎 꿇기 금지 · 다리 잡힘 금지',
      startRef: 'D1 통과 테이크 끝 프레임', endRef: 'D2-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/D2-end-target.jpg',
      syncWord: '“엉덩이부터 빼고” = D2 스플롤 (22.5–23.8s)',
      promptBody: `I sprawl: my hips shoot backward, both legs extend back with toes on the mat, my chest weight presses down on his head and shoulders. He flattens under me and cannot reach my legs. End pose: sprawled heavy on top of him.`
    },
    {
      id: 'D3', track: 'D', order: 9, title: 'D3 · 양손으로 머리·어깨 누르기',
      action: '스플롤 체중 유지하며 양손으로 남색 머리·어깨(오른쪽)를 매트로 누르기',
      endPose: '남색 이마가 매트 쪽으로 고정, 내 양손이 머리·어깨 위 고정.',
      forbid: '목 조르기 형태 금지 · 노란 소매/장갑 금지',
      startRef: 'D2 통과 테이크 끝 프레임', endRef: 'D3-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/D3-end-target.jpg',
      syncWord: '“머리를 누르세요” = D3 압박 (23.8–25.0s)',
      promptBody: `Keeping my sprawl weight down, both my hands press his head and shoulder, still on the right side of frame, toward the mat and hold him flat. End pose: he is pinned flat, my hands fixed on his head and shoulder.`
    },
    {
      id: 'D4', track: 'D', order: 10, title: 'D4 · 프론트 헤드락 잠그기',
      action: '오른팔로 목·겨드랑이 감고 왼손으로 오른손목 잡아 프론트 헤드락 잠금',
      endPose: '프론트 헤드락 잠금 완료, 남색 머리가 내 오른쪽 옆구리에 고정.',
      forbid: '상대 정수리만 보이고 정체성 깨짐 주의 · 팔다리 합체 금지',
      startRef: 'D3 통과 테이크 끝 프레임', endRef: 'D4-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/D4-end-target.jpg',
      syncWord: '“프론트 헤드락 잠그고” = D4 잠금 (25.0–26.5s)',
      promptBody: `I wrap my right arm around his head and arm, on the right side of frame, into a front headlock and my left hand grabs my right wrist to lock it, shifting my weight to that side. End pose: front headlock locked, his head fixed against my right side.`
    },
    {
      id: 'D5', track: 'D', order: 11, title: 'D5 · 오른쪽으로 돌아 뒤로 가기 +2',
      action: '프론트 헤드락 유지한 채 화면 오른쪽으로 돌아 남색 등 위로 컨트롤',
      endPose: '내 가슴이 남색 등 위, 잠금 유지, 위에서 컨트롤 (+2).',
      forbid: '정수리만 보여 컨트롤 약해짐 주의 · 3인칭 이탈 금지',
      startRef: 'D4 통과 테이크 끝 프레임', endRef: 'D5-end-target.jpg',
      defaultStartUrl: '',
      defaultEndUrl: './assets/ep02/keyframes/D5-end-target.jpg',
      syncWord: '“뒤로 돌면 플러스 투” = D5 완료 (26.5–28.0s)',
      promptBody: `Keeping the front headlock locked with my right arm, I circle toward the right side of frame behind him and climb onto his back with my chest on his back. End pose: I am behind and on top controlling him, hold for score.`
    }
  ];

  const CHECKLIST_10 = [
    { id: 'c1', label: 'POV 유지', rule: '내 몸통·얼굴·전신이 한 프레임이라도 보이면 FAIL' },
    { id: 'c2', label: '정체성(색)', rule: '남색=공격(웰시), 노랑=방어(만타노나). 색 바뀌면 FAIL' },
    { id: 'c3', label: '얼굴 동일성', rule: '이전 비트 끝 프레임과 같은 얼굴이 아니면 FAIL' },
    { id: 'c4', label: '팔다리 분리', rule: '팔다리 초과·합체·몸 통과면 FAIL (5살 아이도 구분 가능)' },
    { id: 'c5', label: '맨 전완 전경', rule: '내 맨 전완이 하단 전경에 크게 보이지 않으면 FAIL' },
    { id: 'c6', label: '상대 얼굴 정면', rule: '상대 얼굴이 정면으로 크게 보이지 않거나 정수리만이면 FAIL' },
    { id: 'c7', label: '무게감·발 고정', rule: '발이 미끄러지거나 리듬성 흔들림(춤)이면 FAIL' },
    { id: 'c8', label: '금지 아티팩트', rule: '글자·로고·손목밴드·소매/장갑·빨간 패널 생기면 FAIL' },
    { id: 'c9', label: '끝 자세 연결', rule: '끝 자세가 다음 비트 시작 자세와 이어지지 않으면 FAIL' },
    { id: 'c10', label: '접촉·순서 정확성', rule: '비트별 접촉·순서 오류 FAIL (특히 A4: 손이 발보다 먼저면 FAIL)' }
  ];

  const DEFAULT_SCRIPT_305 = [
    { start: 0.0, end: 3.0, stage: '원본', ko: '손은 닿았는데, 발이 멀었습니다.', en: "His hand reached. His feet didn't.", sync: '현실 원본 클립 (생성 금지)' },
    { start: 3.0, end: 6.0, stage: '실수', ko: '웰시는 목을 잡힌 채 정면으로 들어갔어요.', en: 'Welsh shot straight in, collar still on his neck.', sync: 'f166 / 5.54s 분기점' },
    { start: 6.0, end: 10.0, stage: '설명', ko: '손만 뻗으면 힘이 안 실립니다. 스플롤에 그대로 깔려요.', en: "Reach with hands alone and there's no power. The sprawl flattens him.", sync: '손 0.055m vs 발 0.623m' },
    { start: 10.0, end: 11.5, stage: 'What if?', ko: 'What if?', en: 'What if?', sync: '프리즈 / PAUSE' },
    { start: 11.5, end: 13.0, stage: 'Rewind', ko: '다시, 그 순간으로.', en: 'Rewind to that moment.', sync: '눈에 보이는 되감기 효과' },
    { start: 13.0, end: 15.5, stage: 'A2–A3', ko: '먼저 손을 쳐내고, 낮춥니다.', en: 'Clear the hand first. Then drop your level.', sync: '“쳐내고”=A2 · “낮춥니다”=A3' },
    { start: 15.5, end: 18.5, stage: 'A4–A5', ko: '발이 먼저 들어가고, 손은 나중에 잠급니다.', en: 'Feet step in first. Hands lock after.', sync: '“발이 먼저”=A4 · “잠급니다”=A5' },
    { start: 18.5, end: 21.5, stage: 'A6–A7', ko: '각도로 밀면 결과가 바뀝니다. 플러스 투.', en: 'Drive at an angle and the result flips. Plus two.', sync: 'A6 드라이브 → A7 +2' },
    { start: 21.5, end: 25.0, stage: 'D1–D3', ko: '방어 입장에선 엉덩이부터 빼고, 머리를 누르세요.', en: 'On defense: hips back first, then press the head down.', sync: '“엉덩이부터”=D2 · “누르세요”=D3' },
    { start: 25.0, end: 28.0, stage: 'D4–D5', ko: '프론트 헤드락 잠그고 뒤로 돌면 플러스 투.', en: 'Lock the front headlock, go behind. Plus two.', sync: '“잠그고”=D4 · “뒤로 돌면”=D5' },
    { start: 28.0, end: 30.5, stage: '마무리', ko: '차이는 기술이 아니라 순서였습니다.', en: "The difference wasn't the move. It was the order.", sync: '핵심 요약 엔딩' }
  ];

  // Volatile in-memory media store for uploaded frames/takes
  const runtimeAssets = {
    startImages: {},   // beatId -> dataUrl/blobUrl
    endRefImages: {},  // beatId -> dataUrl/blobUrl
    takes: {}          // beatId -> [{ id, name, url, frames: [{t, dataUrl}], checks: {}, verdict: 'pending'|'pass'|'fail', note: '' }]
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function loadEp02State() {
    const def = {
      selectedBeat: 'A2',
      brief: {
        episodeCode: 'EP02',
        sourceUrl: 'https://www.youtube.com/watch?v=p58s_Hj_HpI',
        matchInfo: '2026 NWCA All-Star Classic · Rocco Welsh(남색·공격) vs Brock Mantanona(노랑·방어)',
        segment: '4:58–5:06 (분기점 f166 / 5.54초)',
        whatIfOwner: '공격자 웰시 (현실: 방어 성공 → 공격 What-If 메인 + 방어 D1–D5 개선 동시 수록)',
        measuredMistake: '손은 상대 다리 0.055/0.084m까지 닿았지만 가까운 발은 0.623m 멀었음 (“손은 닿았는데, 발이 멀었습니다.”)',
        attackOrder: '쳐내기(A2) → 낮추기(A3) → 발 먼저(A4) → 손 나중(A5) → 각도 드라이브(A6) → 피니시 +2(A7)',
        defenseOrder: '슛 맞이(D1) → 엉덩이 먼저 빼기(D2) → 머리·어깨 누르기(D3) → 프론트 헤드락(D4) → 뒤로 돌기 +2(D5)',
        emphasis1: '손만 뻗어 힘이 안 실림 (0.055m vs 발 0.623m)',
        emphasis2: '순서의 역전: 쳐내기 → 낮추기 → 발 먼저 → 손 나중',
        emphasis3: '방어자 시점: 스플롤에서 멈추지 않고 프론트 헤드락 → 뒤로 돌기 +2'
      },
      promotedBeats: {}, // beatId -> { takeName, promotedAt, endFrameExtracted: bool }
      rejectLog: [],     // { beatId, takeName, failedRules: [], note, at }
      rightsCleared: false,
      voChoice: 'undecided', // 'owner' | 'tts' | 'undecided'
      script: DEFAULT_SCRIPT_305.map((r) => ({ ...r }))
    };
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        ...def,
        ...saved,
        brief: { ...def.brief, ...(saved.brief || {}) },
        promotedBeats: { ...(saved.promotedBeats || {}) },
        rejectLog: Array.isArray(saved.rejectLog) ? saved.rejectLog : [],
        script: Array.isArray(saved.script) && saved.script.length ? saved.script : def.script
      };
    } catch (_) {
      return def;
    }
  }

  let st = loadEp02State();

  function saveEp02State() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(st));
    } catch (_) {}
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
    return (
      st.script
        .map((row, idx) => {
          const body = mode === 'ko' ? row.ko : mode === 'en' ? row.en : `${row.ko}\n${row.en}`;
          return `${idx + 1}\n${formatSrtTime(row.start)} --> ${formatSrtTime(row.end)}\n${body}`;
        })
        .join('\n\n') + '\n'
    );
  }

  function buildAllPromptsTxt() {
    return (
      BEATS.map(
        (b) =>
          `======================================================================\n` +
          `${b.title} [${b.track}트랙]\n` +
          `시작 기준: ${b.startRef} | 끝 목표: ${b.endRef}\n` +
          `싱크: ${b.syncWord}\n` +
          `금지: ${b.forbid}\n` +
          `----------------------------------------------------------------------\n` +
          `${getFullPrompt(b)}`
      ).join('\n\n') + '\n'
    );
  }

  function buildEp02FfmpegScript() {
    return `#!/usr/bin/env bash
# EP02 3D Wrestling What-If — 1080x1920 (9:16) 30.5초 비트 체인 자동 조립 스크립트
# 규칙: 현실 구간(0.0-13.0s)은 원본 영상 그대로 사용, 생성 클립은 A2-A7 / D1-D5만 연결
# 음량 목표: -14 LUFS, true peak <= -1 dBTP
set -euo pipefail
FFMPEG="\${FFMPEG:-ffmpeg}"

REQUIRED=(
  "ep02_real_0_13s.mp4"
  "A2.mp4" "A3.mp4" "A4.mp4" "A5.mp4" "A6.mp4" "A7.mp4"
  "D1.mp4" "D2.mp4" "D3.mp4" "D4.mp4" "D5.mp4"
)
for f in "\${REQUIRED[@]}"; do
  [[ -f "$f" ]] || { echo "누락된 승격 클립: $f"; exit 1; }
done

"$FFMPEG" -y \\
  -i ep02_real_0_13s.mp4 \\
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

# VO 믹스 시 -14 LUFS / -1 dBTP 정규화 예시:
# ffmpeg -i EP02_1080x1920_assembled.mp4 -i ep02_vo.wav -af "loudnorm=I=-14:TP=-1:LRA=11" -c:v copy -c:a aac -b:a 192k EP02_FINAL_SNS.mp4
echo "조립 완료 -> EP02_1080x1920_assembled.mp4"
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

  // Extract frames every 0.25s from an uploaded video URL for strict checklist inspection
  async function extractFramesEveryQuarterSec(videoUrl) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.src = videoUrl;
      video.muted = true;
      video.playsInline = true;
      video.crossOrigin = 'anonymous';

      video.addEventListener('error', () => reject(new Error('영상 프레임을 읽을 수 없습니다.')));
      video.addEventListener('loadedmetadata', async () => {
        const dur = Math.min(12, video.duration || 2);
        const w = Math.min(360, video.videoWidth || 270);
        const h = Math.round((w * (video.videoHeight || 480)) / (video.videoWidth || 270));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');

        const times = [];
        for (let t = 0; t <= dur - 0.05; t += 0.25) times.push(Number(t.toFixed(2)));
        if (times.length === 0 || dur - times[times.length - 1] > 0.08) {
          times.push(Number(Math.max(0, dur - 0.04).toFixed(2)));
        }

        const frames = [];
        for (const t of times) {
          await new Promise((res) => {
            const onSeek = () => {
              video.removeEventListener('seeked', onSeek);
              ctx.drawImage(video, 0, 0, w, h);
              frames.push({ t, dataUrl: canvas.toDataURL('image/png') });
              res();
            };
            video.addEventListener('seeked', onSeek);
            video.currentTime = t;
          });
        }
        resolve(frames);
      });
    });
  }

  // Extract full-res final frame of a promoted take to feed directly into next beat's start image
  async function extractLastFramePng(videoUrl) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.src = videoUrl;
      video.muted = true;
      video.playsInline = true;
      video.addEventListener('error', () => reject(new Error('끝 프레임 추출 실패')));
      video.addEventListener('loadedmetadata', () => {
        const targetTime = Math.max(0, (video.duration || 1) - 0.04);
        video.addEventListener('seeked', () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 1080;
          canvas.height = video.videoHeight || 1920;
          canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/png'));
        }, { once: true });
        video.currentTime = targetTime;
      });
    });
  }

  function renderEp02BeatChainStage(container, ctx) {
    const beat = BEATS.find((b) => b.id === st.selectedBeat) || BEATS[0];
    const beatIdx = BEATS.findIndex((b) => b.id === beat.id);
    const nextBeat = BEATS[beatIdx + 1] || null;
    const promotedCount = BEATS.filter((b) => Boolean(st.promotedBeats[b.id])).length;
    const snsReady = promotedCount === BEATS.length && st.rightsCleared && st.voChoice !== 'undecided';
    const takes = runtimeAssets.takes[beat.id] || [];
    const flowUrl = ctx.getFlowUrl() || DEFAULT_FLOW_URL;
    const fullPrompt = getFullPrompt(beat);
    const activeStartUrl = runtimeAssets.startImages[beat.id] || beat.defaultStartUrl || '';
    const activeEndUrl = runtimeAssets.endRefImages[beat.id] || beat.defaultEndUrl || '';

    container.innerHTML = `
      <!-- TOP STATUS & HONEST SNS GATE -->
      <section class="card bc-hero">
        <div class="bc-hero-top">
          <div>
            <div class="guide-badges">
              <span class="guide-pill human">🎯 EP02 비트 체인 프로덕션 OS</span>
              <span class="guide-pill bot">1080×1920 (9:16) · 30.5초</span>
              <span class="guide-pill ${snsReady ? 'free' : ''}" style="${snsReady ? '' : 'background:rgba(255,77,109,0.18);color:#fecdd3;border-color:rgba(255,77,109,0.45);'}">
                ${snsReady ? '✓ SNS 게시 기준 충족' : `⛔ SNS 게시 불가 · 승격 ${promotedCount}/11 비트 · 원본권리 ${st.rightsCleared ? '확인' : '미해결'}`}
              </span>
            </div>
            <h2 class="card-title" style="font-size:18px; margin-top:4px;">EP02 · 웰시(남색·공격) vs 만타노나(노랑·방어) — 한 비트 = 한 동작</h2>
            <p class="card-desc">핵심: <strong>“손은 닿았는데, 발이 멀었습니다.”</strong> (손 0.055/0.084m vs 발 0.623m) · 통과 테이크의 끝 프레임만 다음 비트의 시작 이미지로 승격합니다.</p>
          </div>
          <div class="btn-row">
            <a class="btn btn-sm btn-orange" href="${esc(flowUrl)}" target="_blank" rel="noopener">↗ 내 Flow 프로젝트</a>
            <button class="btn btn-sm btn-primary" id="bc-dl-prompts">⬇ 전체 11비트 프롬프트 (.txt)</button>
            <button class="btn btn-sm btn-cyan" id="bc-dl-ffmpeg">⬇ 1080×1920 FFmpeg (.sh)</button>
          </div>
        </div>

        <!-- ABSOLUTE 8-STEP EPISODE FLOW -->
        <div class="bc-flow-8">
          ${FLOW_8_STEPS.map(
            (f) => `
            <div class="bc-flow-pill">
              <div class="bc-flow-title">${esc(f.label)}</div>
              <div class="bc-flow-time">${esc(f.time)}</div>
              <div class="bc-flow-desc">${esc(f.desc)}</div>
            </div>
          `
          ).join('')}
        </div>
      </section>

      <!-- SECTION 1: BRIEF / EMPHASIS (MAX 3) / CLEAR INSTRUCTIONS -->
      <details class="card bc-details">
        <summary class="bc-summary">
          <span>📋 기획 문서 · 강조점(최대 3개) · 확정 사실관계 (클릭해 편집/확인)</span>
          <span class="bc-summary-meta">EP02 승인 완료 · A2부터 즉시 제작</span>
        </summary>
        <div class="bc-brief-grid">
          <div class="field"><label>원본 경기 & 구간</label><input type="text" data-bc-brief="matchInfo" value="${esc(st.brief.matchInfo)}" /></div>
          <div class="field"><label>핵심 구간 & 분기점</label><input type="text" data-bc-brief="segment" value="${esc(st.brief.segment)}" /></div>
          <div class="field"><label>What-If 주인</label><input type="text" data-bc-brief="whatIfOwner" value="${esc(st.brief.whatIfOwner)}" /></div>
          <div class="field"><label>측정된 실수</label><input type="text" data-bc-brief="measuredMistake" value="${esc(st.brief.measuredMistake)}" /></div>
          <div class="field"><label>공격 What-If 순서 (A2–A7)</label><input type="text" data-bc-brief="attackOrder" value="${esc(st.brief.attackOrder)}" /></div>
          <div class="field"><label>방어 개선 순서 (D1–D5)</label><input type="text" data-bc-brief="defenseOrder" value="${esc(st.brief.defenseOrder)}" /></div>
          <div class="field"><label>강조점 1</label><input type="text" data-bc-brief="emphasis1" value="${esc(st.brief.emphasis1)}" /></div>
          <div class="field"><label>강조점 2</label><input type="text" data-bc-brief="emphasis2" value="${esc(st.brief.emphasis2)}" /></div>
          <div class="field"><label>강조점 3</label><input type="text" data-bc-brief="emphasis3" value="${esc(st.brief.emphasis3)}" /></div>
        </div>
      </details>

      <!-- SECTION 1.5: EP02 REALITY SOURCE SEGMENT & FULL CONTACT SHEETS -->
      <section class="card" style="padding:16px 18px;">
        <div class="card-header" style="margin-bottom:10px;">
          <div>
            <h2 class="card-title">🎬 EP02 원본 현실 구간 & 전체 12컷 키프레임 콘택트시트 (기본 탑재됨)</h2>
            <p class="card-desc">인수인계 패키지의 원본 클립(<code>ep02-source-segment.mp4</code>)과 승인된 스타일라이즈드 3D 키프레임 14장이 모두 웹사이트에 바로 탑재되어 있습니다.</p>
          </div>
        </div>
        <div class="grid-3">
          <div class="deliv-card">
            <div class="deliv-head">
              <span class="deliv-type video">원본 현실 구간 (MP4)</span>
              <span class="deliv-filename">ep02-source-segment.mp4</span>
            </div>
            <div class="deliv-preview media">
              <video src="./assets/ep02/ep02-source-segment.mp4" controls playsinline preload="metadata"></video>
            </div>
            <button type="button" class="btn btn-sm btn-primary" data-bc-dl-url="./assets/ep02/ep02-source-segment.mp4" data-bc-dl-name="ep02-source-segment.mp4">⬇ 원본 구간 MP4 다운로드</button>
          </div>

          <div class="deliv-card">
            <div class="deliv-head">
              <span class="deliv-type cyan">전체 12컷 키프레임 순서표</span>
              <span class="deliv-filename">all-keyframes-contact-sheet.jpg</span>
            </div>
            <div class="deliv-preview media">
              <img src="./assets/ep02/keyframes/all-keyframes-contact-sheet.jpg" alt="EP02 전체 12컷 키프레임 콘택트시트" style="object-fit:contain;" />
            </div>
            <button type="button" class="btn btn-sm btn-primary" data-bc-dl-url="./assets/ep02/keyframes/all-keyframes-contact-sheet.jpg" data-bc-dl-name="all-keyframes-contact-sheet.jpg">⬇ 12컷 콘택트시트 다운로드</button>
          </div>

          <div class="deliv-card">
            <div class="deliv-head">
              <span class="deliv-type sub">원본 경기 프레임 분석표</span>
              <span class="deliv-filename">original-frames-contact.jpg</span>
            </div>
            <div class="deliv-preview media">
              <img src="./assets/ep02/keyframes/original-frames-contact.jpg" alt="원본 프레임 콘택트시트" style="object-fit:contain;" />
            </div>
            <button type="button" class="btn btn-sm btn-primary" data-bc-dl-url="./assets/ep02/keyframes/original-frames-contact.jpg" data-bc-dl-name="original-frames-contact.jpg">⬇ 원본 분석표 다운로드</button>
          </div>
        </div>
      </section>

      <!-- SECTION 2: BEAT CHAIN SELECTOR & WORKBENCH -->
      <section class="card bc-workbench">
        <div class="bc-track-row">
          <div class="bc-track-group">
            <span class="bc-track-label a">공격 A트랙 (남색 웰시 POV · 왼쪽 열림 · ~4.7초)</span>
            <div class="bc-beat-chips">
              ${BEATS.filter((b) => b.track === 'A')
                .map((b) => {
                  const prom = Boolean(st.promotedBeats[b.id]);
                  const hasTakes = (runtimeAssets.takes[b.id] || []).length > 0;
                  return `<button type="button" class="bc-beat-chip ${b.id === beat.id ? 'active' : ''} ${prom ? 'promoted' : ''}" data-select-beat="${b.id}">
                    <strong>${b.id}</strong>
                    <span>${prom ? '✓ 승격' : hasTakes ? '검수중' : '대기'}</span>
                  </button>`;
                })
                .join('')}
            </div>
          </div>
          <div class="bc-track-group">
            <span class="bc-track-label d">방어 D트랙 (노랑 만타노나 POV · 남색 머리 오른쪽 · ~3.4초)</span>
            <div class="bc-beat-chips">
              ${BEATS.filter((b) => b.track === 'D')
                .map((b) => {
                  const prom = Boolean(st.promotedBeats[b.id]);
                  const hasTakes = (runtimeAssets.takes[b.id] || []).length > 0;
                  return `<button type="button" class="bc-beat-chip ${b.id === beat.id ? 'active' : ''} ${prom ? 'promoted' : ''}" data-select-beat="${b.id}">
                    <strong>${b.id}</strong>
                    <span>${prom ? '✓ 승격' : hasTakes ? '검수중' : '대기'}</span>
                  </button>`;
                })
                .join('')}
            </div>
          </div>
        </div>

        <div class="bc-active-grid">
          <!-- LEFT: Beat Spec + Prompt + Keyframe Chain -->
          <div class="bc-pane">
            <div class="bc-pane-head">
              <div>
                <span class="branch-pill ${beat.track === 'A' ? 'reality' : 'whatif'}">${beat.track === 'A' ? '공격 A트랙 · 남색 웰시 POV' : '방어 D트랙 · 노랑 만타노나 POV'}</span>
                <h3 class="card-title" style="margin-top:6px;">${esc(beat.title)}</h3>
              </div>
              <span class="bc-sync-badge">${esc(beat.syncWord)}</span>
            </div>

            <div class="bc-spec-box">
              <div><strong>동작:</strong> ${esc(beat.action)}</div>
              <div><strong>끝 자세:</strong> ${esc(beat.endPose)}</div>
              <div style="color:#fda4af;"><strong>금지 (FAIL):</strong> ${esc(beat.forbid)}</div>
            </div>

            <!-- Start & End Ref Keyframes -->
            <div class="bc-kf-pair">
              <div class="bc-kf-card">
                <div class="bc-kf-label">시작 이미지 (Input) · <code>${esc(beat.startRef)}</code></div>
                <label class="drop-box" style="min-height:165px;">
                  ${
                    activeStartUrl
                      ? `<img src="${activeStartUrl}" alt="${beat.id} 시작 이미지" style="object-fit:contain; max-height:220px;" />`
                      : `<span class="drop-hint"><strong>${esc(beat.startRef)}</strong><br/>이전 비트 통과 테이크 끝 프레임이 자동 연결됩니다</span>`
                  }
                  <input type="file" accept="image/*" id="bc-input-start-img" />
                </label>
                ${
                  activeStartUrl
                    ? `<button type="button" class="btn btn-sm btn-primary" data-bc-dl-url="${esc(activeStartUrl)}" data-bc-dl-name="${esc(beat.startRef)}" style="width:100%;">⬇ ${beat.id} 시작 이미지 다운로드</button>`
                    : ''
                }
              </div>

              <div class="bc-kf-card">
                <div class="bc-kf-label">끝 목표 참조 (후보) · <code>${esc(beat.endRef)}</code></div>
                <label class="drop-box" style="min-height:165px;">
                  ${
                    activeEndUrl
                      ? `<img src="${activeEndUrl}" alt="${beat.id} 끝 목표" style="object-fit:contain; max-height:220px;" />`
                      : `<span class="drop-hint"><strong>${esc(beat.endRef)}</strong><br/>비교용 목표 이미지 드롭 (선택)</span>`
                  }
                  <input type="file" accept="image/*" id="bc-input-end-ref" />
                </label>
                ${
                  activeEndUrl
                    ? `<button type="button" class="btn btn-sm" data-bc-dl-url="${esc(activeEndUrl)}" data-bc-dl-name="${esc(beat.endRef)}" style="width:100%;">⬇ ${beat.id} 끝 목표 이미지 다운로드</button>`
                    : ''
                }
              </div>
            </div>

            <!-- Full Combined Prompt -->
            <div class="bridge-prompt-block">
              <div class="bridge-prompt-top">
                <span>확정 생성 프롬프트 (공통 접두 + ${beat.track}트랙 + ${beat.id} + 공통 접미)</span>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-sm btn-primary" id="bc-copy-prompt">📋 프롬프트 복사</button>
                  <button type="button" class="btn btn-sm btn-orange" id="bc-copy-open-flow">📋 복사 + Flow 열기</button>
                </div>
              </div>
              <pre style="max-height:175px;">${esc(fullPrompt)}</pre>
            </div>
          </div>

          <!-- RIGHT: Takes (max 4) + 0.25s Frame Extractor + 10-Rule Rejection Checklist -->
          <div class="bc-pane">
            <div class="bc-pane-head">
              <div>
                <h3 class="card-title">${beat.id} 테이크 검수 (최대 4테이크 · 0.25초 프레임 확인)</h3>
                <p class="card-desc">체크리스트 10개 중 <strong>하나라도 FAIL이면 즉시 기각</strong>. 10/10 통과 시 끝 프레임을 추출해 ${nextBeat ? `<strong>${nextBeat.id} 시작 이미지</strong>` : '최종 조립'}로 자동 넘깁니다.</p>
              </div>
              <label class="btn btn-sm btn-cyan" style="cursor:pointer;">
                + 테이크 영상 올리기 (${takes.length}/4)
                <input type="file" accept="video/*" id="bc-upload-take" style="display:none;" ${takes.length >= 4 ? 'disabled' : ''} />
              </label>
            </div>

            ${
              takes.length === 0
                ? `<div class="deliv-empty" style="border:1px dashed var(--border-strong); border-radius:10px; padding:26px;">
                    <strong>아직 ${beat.id}에 올린 테이크가 없습니다.</strong><br/>
                    <span>왼쪽 프롬프트를 복사해 생성한 영상(MP4/WEBM)을 올리면 <strong>0.25초 간격 프레임 추출</strong>과 <strong>10항목 기각 체크리스트</strong>로 즉시 판정할 수 있습니다.</span>
                  </div>`
                : takes
                    .map((tk, tIdx) => {
                      const failIds = CHECKLIST_10.filter((c) => tk.checks[c.id] === 'fail').map((c) => c.label);
                      const passCount = CHECKLIST_10.filter((c) => tk.checks[c.id] === 'pass').length;
                      const allPass = passCount === CHECKLIST_10.length && failIds.length === 0;
                      const isPromoted = st.promotedBeats[beat.id]?.takeId === tk.id;
                      return `
                        <div class="bc-take-card ${isPromoted ? 'promoted' : failIds.length ? 'rejected' : ''}">
                          <div class="bc-take-head">
                            <div>
                              <strong>Take #${tIdx + 1} · ${esc(tk.name)}</strong>
                              <span class="bc-verdict-pill ${isPromoted ? 'pass' : failIds.length ? 'fail' : 'pending'}">
                                ${isPromoted ? '✓ 승격됨' : failIds.length ? `✕ 기각 (${failIds.length}개 FAIL)` : `검수 중 (${passCount}/10 PASS)`}
                              </span>
                            </div>
                            <div class="btn-row">
                              <button type="button" class="btn btn-sm" data-extract-frames="${tk.id}">🎞 0.25초 프레임 뽑기</button>
                              <button type="button" class="btn btn-sm btn-primary" data-promote-take="${tk.id}" ${allPass ? '' : 'disabled'}>
                                ${nextBeat ? `✓ 승격 → ${nextBeat.id} 시작 추출` : '✓ 최종 승격'}
                              </button>
                              <button type="button" class="btn btn-sm" data-reject-take="${tk.id}">✕ 기각 기록</button>
                            </div>
                          </div>

                          <video src="${tk.url}" controls playsinline class="bc-take-video"></video>

                          ${
                            tk.frames.length
                              ? `<div class="bc-frame-strip">
                                  ${tk.frames
                                    .map(
                                      (fr) => `
                                    <div class="bc-frame-item">
                                      <img src="${fr.dataUrl}" alt="${fr.t}s" />
                                      <span>${fr.t.toFixed(2)}s</span>
                                    </div>
                                  `
                                    )
                                    .join('')}
                                </div>`
                              : ''
                          }

                          <div class="bc-checklist-grid">
                            ${CHECKLIST_10.map((c) => {
                              const val = tk.checks[c.id] || '';
                              return `
                                <div class="bc-chk-row ${val}">
                                  <div class="bc-chk-text">
                                    <strong>${esc(c.label)}</strong>
                                    <span>${esc(c.rule)}</span>
                                  </div>
                                  <div class="bc-chk-btns">
                                    <button type="button" class="bc-chk-btn pass ${val === 'pass' ? 'on' : ''}" data-chk-take="${tk.id}" data-chk-id="${c.id}" data-chk-val="pass">PASS</button>
                                    <button type="button" class="bc-chk-btn fail ${val === 'fail' ? 'on' : ''}" data-chk-take="${tk.id}" data-chk-id="${c.id}" data-chk-val="fail">FAIL</button>
                                  </div>
                                </div>
                              `;
                            }).join('')}
                          </div>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
        </div>
      </section>

      <!-- SECTION 3: 30.5s CONFIRMED VO/SUBTITLE SCRIPT + SRT DOWNLOADS -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📝 EP02 확정 자막 / VO 대본 (30.5초 · 한/영 이중자막 · −14 LUFS 목표)</h2>
            <p class="card-desc">단어와 접촉 타이밍이 잠겨 있습니다. 아래에서 바로 수정하거나 표준 <code>.srt</code> 자막 파일로 내려받으세요.</p>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-sm btn-primary" id="bc-dl-srt-both">⬇ 한/영 이중자막 (.srt)</button>
            <button type="button" class="btn btn-sm" id="bc-dl-srt-ko">⬇ 한국어 (.srt)</button>
            <button type="button" class="btn btn-sm" id="bc-dl-srt-en">⬇ 영어 (.srt)</button>
          </div>
        </div>

        <div class="bc-script-table">
          ${st.script
            .map(
              (r, i) => `
            <div class="bc-script-row">
              <div class="bc-script-time"><strong>${r.start.toFixed(1)}–${r.end.toFixed(1)}s</strong><span>${esc(r.stage)}</span></div>
              <input type="text" data-sc-idx="${i}" data-sc-field="ko" value="${esc(r.ko)}" />
              <input type="text" data-sc-idx="${i}" data-sc-field="en" value="${esc(r.en)}" />
              <div class="bc-script-sync">${esc(r.sync)}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <!-- SECTION 4: OPEN DECISIONS & HONEST SNS GATE -->
      <section class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">🛡 최종 SNS 게시 판정 & 미확정 체크 항목</h2>
            <p class="card-desc">원본 방송 영상 권리, VO 결정, 11개 비트 전체 승격이 완료되기 전에는 SNS 게시 가능으로 표시하지 않습니다.</p>
          </div>
          <button type="button" class="btn btn-sm" id="bc-dl-report">⬇ 검수 리포트 (.json)</button>
        </div>
        <div class="grid-3">
          <div class="bc-gate-box">
            <strong>비트 체인 승격 현황</strong>
            <div class="bc-gate-val">${promotedCount} / ${BEATS.length} 비트 승격</div>
            <p>A2–A7 (공격) + D1–D5 (방어) 전부 10/10 통과 필요</p>
          </div>
          <div class="bc-gate-box">
            <strong>VO 방식 결정</strong>
            <select id="bc-vo-choice" style="margin-top:6px;">
              <option value="undecided" ${st.voChoice === 'undecided' ? 'selected' : ''}>미결정 (본인 녹음 vs 임시 TTS)</option>
              <option value="owner" ${st.voChoice === 'owner' ? 'selected' : ''}>사용자 본인 목소리 녹음 (채널 IP 추천)</option>
              <option value="tts" ${st.voChoice === 'tts' ? 'selected' : ''}>임시 TTS로 타이밍 먼저 잠금</option>
            </select>
          </div>
          <div class="bc-gate-box">
            <strong>원본 방송 영상 권리</strong>
            <label class="check-row ${st.rightsCleared ? 'checked' : ''}" style="margin-top:6px;">
              <input type="checkbox" id="bc-rights-chk" ${st.rightsCleared ? 'checked' : ''} />
              <span class="check-text" style="font-size:12px;">원본 영상 게시/사용 권리 확인 완료</span>
            </label>
          </div>
        </div>
      </section>
    `;

    // --- Event bindings ---
    container.querySelectorAll('[data-select-beat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        st.selectedBeat = btn.dataset.selectBeat;
        saveEp02State();
        renderEp02BeatChainStage(container, ctx);
      });
    });

    container.querySelectorAll('[data-bc-brief]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        st.brief[e.target.dataset.bcBrief] = e.target.value;
        saveEp02State();
      });
    });

    container.querySelector('#bc-copy-prompt')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(fullPrompt); } catch (_) {}
      ctx.showToast(`${beat.id} 확정 프롬프트를 복사했습니다!`);
    });

    container.querySelector('#bc-copy-open-flow')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(fullPrompt); } catch (_) {}
      ctx.showToast(`${beat.id} 프롬프트 복사 완료 — 내 Google Flow 프로젝트를 엽니다!`);
      window.open(flowUrl, '_blank', 'noopener');
    });

    container.querySelector('#bc-input-start-img')?.addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      runtimeAssets.startImages[beat.id] = URL.createObjectURL(f);
      ctx.showToast(`${beat.id} 시작 이미지 로드 완료: ${f.name}`);
      renderEp02BeatChainStage(container, ctx);
    });

    container.querySelectorAll('[data-bc-dl-url]').forEach((btn) => {
      btn.addEventListener('click', () => {
        downloadUrl(btn.dataset.bcDlUrl, btn.dataset.bcDlName || 'download');
        ctx.showToast(`다운로드 시작: ${btn.dataset.bcDlName}`);
      });
    });

    container.querySelector('#bc-input-end-ref')?.addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      runtimeAssets.endRefImages[beat.id] = URL.createObjectURL(f);
      ctx.showToast(`${beat.id} 끝 목표 참조 이미지 로드 완료`);
      renderEp02BeatChainStage(container, ctx);
    });

    container.querySelector('#bc-upload-take')?.addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      if (!runtimeAssets.takes[beat.id]) runtimeAssets.takes[beat.id] = [];
      if (runtimeAssets.takes[beat.id].length >= 4) {
        ctx.showToast('비트당 최대 4테이크까지 검수할 수 있습니다.');
        return;
      }
      runtimeAssets.takes[beat.id].push({
        id: `tk_${Date.now()}`,
        name: f.name,
        url: URL.createObjectURL(f),
        frames: [],
        checks: {}
      });
      ctx.showToast(`${beat.id} 테이크 추가: ${f.name} — 0.25초 프레임을 뽑아 검수하세요.`);
      renderEp02BeatChainStage(container, ctx);
    });

    container.querySelectorAll('[data-extract-frames]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const tk = (runtimeAssets.takes[beat.id] || []).find((t) => t.id === btn.dataset.extractFrames);
        if (!tk) return;
        btn.disabled = true;
        btn.textContent = '추출 중...';
        try {
          tk.frames = await extractFramesEveryQuarterSec(tk.url);
          ctx.showToast(`0.25초 간격 프레임 ${tk.frames.length}장 추출 완료!`);
          renderEp02BeatChainStage(container, ctx);
        } catch (err) {
          btn.disabled = false;
          btn.textContent = '🎞 0.25초 프레임 뽑기';
          ctx.showToast(err.message || '프레임 추출 실패');
        }
      });
    });

    container.querySelectorAll('[data-chk-take]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tk = (runtimeAssets.takes[beat.id] || []).find((t) => t.id === btn.dataset.chkTake);
        if (!tk) return;
        tk.checks[btn.dataset.chkId] = btn.dataset.chkVal;
        renderEp02BeatChainStage(container, ctx);
      });
    });

    container.querySelectorAll('[data-promote-take]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const tk = (runtimeAssets.takes[beat.id] || []).find((t) => t.id === btn.dataset.promoteTake);
        if (!tk) return;
        btn.disabled = true;
        btn.textContent = '끝 프레임 추출 중...';
        try {
          const lastPng = await extractLastFramePng(tk.url);
          st.promotedBeats[beat.id] = { takeId: tk.id, takeName: tk.name, promotedAt: new Date().toISOString() };
          if (nextBeat) {
            runtimeAssets.startImages[nextBeat.id] = lastPng;
            st.selectedBeat = nextBeat.id;
            ctx.showToast(`${beat.id} 승격 완료! 끝 프레임을 ${nextBeat.id} 시작 이미지에 자동 연결했습니다.`);
          } else {
            ctx.showToast(`${beat.id} 최종 승격 완료!`);
          }
          saveEp02State();
          renderEp02BeatChainStage(container, ctx);
        } catch (err) {
          btn.disabled = false;
          ctx.showToast(err.message || '끝 프레임 추출 실패');
        }
      });
    });

    container.querySelectorAll('[data-reject-take]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tk = (runtimeAssets.takes[beat.id] || []).find((t) => t.id === btn.dataset.rejectTake);
        if (!tk) return;
        const failed = CHECKLIST_10.filter((c) => tk.checks[c.id] === 'fail').map((c) => c.label);
        st.rejectLog.push({ beatId: beat.id, takeName: tk.name, failedRules: failed, at: new Date().toISOString() });
        if (st.promotedBeats[beat.id]?.takeId === tk.id) delete st.promotedBeats[beat.id];
        saveEp02State();
        ctx.showToast(`${beat.id} (${tk.name}) 기각 기록 저장됨 (${failed.length ? failed.join(', ') : '수동 기각'})`);
        renderEp02BeatChainStage(container, ctx);
      });
    });

    container.querySelectorAll('[data-sc-idx]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = Number(e.target.dataset.scIdx);
        st.script[idx][e.target.dataset.scField] = e.target.value;
        saveEp02State();
      });
    });

    container.querySelector('#bc-dl-prompts')?.addEventListener('click', () => {
      downloadText('EP02_11beats_prompts.txt', buildAllPromptsTxt());
      ctx.showToast('EP02 전체 11비트 프롬프트(.txt) 다운로드 완료!');
    });
    container.querySelector('#bc-dl-ffmpeg')?.addEventListener('click', () => {
      downloadText('EP02_assemble_1080x1920.sh', buildEp02FfmpegScript());
      ctx.showToast('EP02 1080×1920 FFmpeg 조립 스크립트(.sh) 다운로드 완료!');
    });
    container.querySelector('#bc-dl-srt-both')?.addEventListener('click', () => {
      downloadText('EP02_subtitles_ko_en.srt', buildSrt('both'));
      ctx.showToast('한/영 이중자막(.srt) 다운로드 완료!');
    });
    container.querySelector('#bc-dl-srt-ko')?.addEventListener('click', () => {
      downloadText('EP02_subtitles_ko.srt', buildSrt('ko'));
      ctx.showToast('한국어 자막(.srt) 다운로드 완료!');
    });
    container.querySelector('#bc-dl-srt-en')?.addEventListener('click', () => {
      downloadText('EP02_subtitles_en.srt', buildSrt('en'));
      ctx.showToast('영어 보조자막(.srt) 다운로드 완료!');
    });
    container.querySelector('#bc-dl-report')?.addEventListener('click', () => {
      downloadText('EP02_production_report.json', JSON.stringify(st, null, 2));
      ctx.showToast('EP02 검수 리포트(.json) 다운로드 완료!');
    });

    container.querySelector('#bc-vo-choice')?.addEventListener('change', (e) => {
      st.voChoice = e.target.value;
      saveEp02State();
      renderEp02BeatChainStage(container, ctx);
    });
    container.querySelector('#bc-rights-chk')?.addEventListener('change', (e) => {
      st.rightsCleared = e.target.checked;
      saveEp02State();
      renderEp02BeatChainStage(container, ctx);
    });
  }

  window.WhatIfEp02BeatChain = {
    renderEp02BeatChainStage
  };
})();
