(() => {
  const STORAGE_KEY = 'wrestling_3d_whatif_os_ko_v3';

  const STAGES = [
    { id: 'coach', num: '🥋', title: '코치 5단 복기실 (9:16·16:9)' },
    { id: 'beatchain', num: '🎯', title: 'EP02 비트 체인 OS' },
    { id: 'deliverables', num: '📦', title: '전체 결과물 (01→05)' },
    { id: 'setup', num: '01', title: '경기 & What-If 설정' },
    { id: 'script', num: '02', title: '실제 vs What-If 대본' },
    { id: 'render', num: '03', title: '3D POV 렌더 스튜디오' },
    { id: 'audio', num: '04', title: '보이스오버 & 효과음' },
    { id: 'export', num: '05', title: '3D 미리보기 & 내보내기' }
  ];

  const STAGE_IO_GUIDE = {
    setup: {
      inputs: [
        '<strong>실제 경기 정보</strong>: 유튜브 링크, 핵심 구간(시작~종료), 공격·수비 선수명 및 싱글렛 색상',
        '<strong>분기 설정 2줄</strong>: 실제 결과(REALITY)와 0.몇 초 전 가상 반격(WHAT IF) 핵심 질문',
        '<strong>원본 경기 클립</strong>: 핵심 구간만 잘라낸 실제 경기 영상 (<code>source_clip.mp4</code>)'
      ],
      outputs: [
        '<strong>에피소드 기획 고정</strong> + 5단계 9:16 미리보기에 실제 경기 클립 자동 연결',
        '<strong>⚡ 대본 자동 반영</strong> 클릭 시 2단계 5비트 대본·자막과 3단계 3D 프롬프트에 즉시 반영'
      ]
    },
    script: {
      inputs: [
        '<strong>5개 비트별 길이(초)</strong>: 훅 → 공격자 3D → 수비자 3D → What-If 반격 3D → 실제 리플레이',
        '<strong>화면 자막 헤드라인 & 나레이션 대사</strong>: 시청자 몰입도에 맞게 문구 다듬기',
        '<strong>대본 확정 체크</strong>: 수정 완료 후 우측 상단 승인 체크박스 선택'
      ],
      outputs: [
        '<strong>총 러닝타임이 확정된 5비트 스토리보드</strong> (초 수정 시 상단 총 길이 실시간 계산)',
        '4단계 <strong>통합 나레이션 대본</strong>과 5단계 <strong>9:16 자막 오버레이·유튜브 업로드 킷</strong>에 자동 연동'
      ]
    },
    render: {
      inputs: [
        '<strong>3D 카메라 구도 선택</strong>: 1인칭 헤드캠 / 로우 매트 3D / 어깨너머 클로즈업 중 선택',
        '<strong>시작·끝 키프레임(선택)</strong>: JPG/PNG 기준 프레임 업로드',
        '<strong>완성된 3D AI 영상 3개</strong>: 영문 프롬프트를 복사해 Google Flow(Veo 3.1)·Dreamina·Kling에서 생성 후 <strong>MP4 3개</strong> 드롭'
      ],
      outputs: [
        '<strong>3D 1인칭 시점 클립 3종 확보</strong> (<code>pov_attacker_3d.mp4</code>, <code>pov_defender_fail.mp4</code>, <code>whatif_counter_3d.mp4</code>)',
        '카드 안에서 즉시 루프 재생 확인 + 5단계 <strong>9:16 폰 프리뷰</strong>와 <strong>FFmpeg 합본 스크립트</strong>에 바로 연결'
      ]
    },
    audio: {
      inputs: [
        '<strong>통합 나레이션 대본 복사</strong> → TTS(ElevenLabs·클로바더빙 등) 생성 또는 직접 녹음',
        '<strong>완성된 음성 파일 업로드</strong> (<code>.wav</code> / <code>.mp3</code> / <code>.m4a</code>) 후 오디오 플레이어로 템포 확인',
        '<strong>효과음(SFX) 메모 & 체크</strong>: 리와인드 글리치·분기 전환음 믹싱 여부 체크'
      ],
      outputs: [
        '<strong>검수 완료된 나레이션 오디오 트랙</strong> + 장면 전환 SFX 믹싱 가이드 완성',
        '최종 영상 편집(CapCut / Premiere / FFmpeg)에 바로 얹을 수 있는 사운드 패키지 준비 완료'
      ]
    },
    export: {
      inputs: [
        '<strong>비율 & 만두귀 대리 설정</strong>: <strong>16:9 롱폼 복기</strong> 또는 <strong>9:16 쇼츠</strong> 선택 + 우측 하단 <strong>만두귀 대리 해설석 LIVE</strong> ON/OFF',
        '<strong>▶ 5비트 연속 재생 검수</strong>: 실제 경기 클립·외부 AI 영상이 없으면 <strong>내장 3D 전술 엔진(₩0)</strong>이 공격자/방어자/반격 POV를 실시간 렌더링'
      ],
      outputs: [
        '<strong>브라우저 원클릭 영상 녹화 · 다운로드</strong>: 외부 프로그램 없이 3D POV + 만두귀 대리 + 자막 + 효과음 합체 영상을 바로 저장',
        '<strong>FFmpeg 합본 스크립트 (.sh)</strong> (16:9 / 9:16 자동 대응) + <strong>유튜브 업로드 킷 (.md)</strong> + <strong>명세 (.json)</strong>'
      ]
    }
  };

  const EXTERNAL_AI_TOOLS = [
    {
      name: 'Sume',
      url: 'https://www.sume.com',
      tag: '멀티모델 통합',
      tagClass: 'multi',
      input: '키프레임 + 프롬프트 (+ 대본/음성)',
      output: 'Veo·Seedance·Kling·Wan 등 여러 모델의 MP4를 한 곳에서 비교 생성 + TTS/BGM/자막까지 일괄 제작 (종량제·0% 마크업)',
      bestFor: '추천: 여러 모델 결과물 A/B 비교 & 영상+오디오 원스톱 테스트'
    },
    {
      name: 'Dreamina',
      url: 'https://dreamina.capcut.com/',
      tag: 'CapCut · 멀티프레임',
      tagClass: 'multi',
      input: '멀티 키프레임 + 동작 레퍼런스 + 프롬프트',
      output: '9:16 HD(유료 60fps) MP4 + 주변 효과음·오디오 동시 생성, CapCut 편집 타임라인 즉시 연동',
      bestFor: '추천: 실제 경기 클립과 자연스럽게 이어지는 공격/수비 시점 전환'
    },
    {
      name: 'Higgsfield',
      url: 'https://higgsfield.ai/',
      tag: '카메라 제어 특화',
      tagClass: 'cam',
      input: '기준 이미지 + 카메라 프리셋(FPV·Bullet Time·Snorricam) + 렌즈 설정',
      output: '카메라 궤적·가속·초점이 영화처럼 고정된 2~5초 고임팩트 1인칭/슬로모션 MP4 (최대 4K 업스케일)',
      bestFor: '추천: 0.8초 리와인드 Bullet Time, 수비자가 들릴 때 확 꺾이는 FPV 충격 샷'
    },
    {
      name: 'Google Flow (내 프로젝트)',
      url: 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d',
      tag: '무료 Veo 3.1 · 직링크',
      tagClass: 'free',
      input: '시작/끝 키프레임 + 영문 3D POV 프롬프트',
      output: '경기장 조명·땀·싱글렛 질감이 사실적인 실사 MP4 (매일 무료 크레딧으로 ₩0 테스트 가능)',
      bestFor: '추천: 내 Flow 프로젝트로 바로 이동해 시작 이미지 + Veo 3.1 영상 생성'
    },
    {
      name: 'Kling AI',
      url: 'https://klingai.com/',
      tag: '신체 물리 강점',
      tagClass: '',
      input: 'Start + End 키프레임 2장 + 영문 동작 프롬프트',
      output: '두 선수가 밀착해 넘어지는 복잡한 격투·레슬링 동작에서 팔·다리 뭉개짐이 적은 5~10초 MP4',
      bestFor: '추천: 팔꿈치 클리어 → 힙 진입, 헤드 프레스 → 스프롤 반격 등 밀착 물리 씬'
    }
  ];

  const BRANCH_LABEL = {
    match: '실제 경기',
    reality: '현실 (REALITY)',
    whatif: '가상 반격 (WHAT IF)'
  };

  function createStarterEpisodes() {
    return [createBlankEpisode(1)];
  }

  function _unusedLegacyEpisodes() {
    return [
      {
        id: 'ms-01',
        code: 'MAT STORY #01',
        title: '30대 직장인 손목 잡힘 · 3초 컷 탈출 1:1 복기',
        whatIfQuestion: '상대 손목에 잡힌 순간 힘으로 버티지 않고 팔꿈치를 닫고 스텝 아웃했다면?',
        event: 'MAT STORY · 생활체육 1:1 정밀 복기',
        youtubeUrl: '',
        startTime: '00:00',
        endTime: '00:12',
        attackerName: '상대 선수',
        attackerSinglet: '빨간색 싱글렛',
        defenderName: '시청자 (루키부)',
        defenderSinglet: '파란색 싱글렛',
        realOutcome: '손목 잡힌 상태에서 팔꿈치가 벌어지며 힘으로 버티다 3초 만에 싱글렉 허용',
        altOutcome: '팔꿈치 닫기 → 옆으로 스텝 아웃 + 언더훅 리프트 → 이마 압박으로 중심 붕괴',
        tasks: {
          sourceClipReady: true,
          whatIfLocked: true,
          scriptApproved: true,
          attackerFramesReady: true,
          attackerVideoReady: true,
          defenderFramesReady: true,
          defenderVideoReady: true,
          whatIfFramesReady: true,
          whatIfVideoReady: true,
          narrationReady: false,
          sfxReady: true,
          exported: false
        },
        scenes: [
          {
            id: 'w1',
            code: '01 · FREEZE 전술 분석',
            branch: 'match',
            source: 'source_clip.mp4',
            durationSec: 6,
            headline: '승부처 디테일 ① 언더훅 & 머리 위치',
            narration: '자, 여기서 상대 손목 잡힌 거 보이시죠? 30대 직장인은 여기서 힘으로 버티면 3초 만에 깔립니다!'
          },
          {
            id: 'w2',
            code: '02 · 현실 · 공격자 3D POV',
            branch: 'reality',
            source: 'pov_attacker_3d.mp4',
            durationSec: 7,
            headline: '공격자 시점: 팔꿈치 벌어지자 빈틈 노출',
            narration: '먼저 공격자 시점으로 들어가 볼게요. 상대 팔꿈치가 벌어지자마자 다리랑 몸통이 훤히 열려 보이거든요. 그대로 파고듭니다!'
          },
          {
            id: 'w3',
            code: '03 · 현실 · 방어자 실패 3D POV',
            branch: 'reality',
            source: 'pov_defender_fail.mp4',
            durationSec: 7,
            headline: '방어자 시점: 힘으로 버티다 3초 컷',
            narration: '이번엔 방어자, 내 시점입니다. 손목 잡히고 당황해서 힘으로 버티는 순간, 시야가 꽉 막히면서 그대로 매트에 꽂힙니다!'
          },
          {
            id: 'w4',
            code: '04 · WHAT IF · 3D 반격 분기',
            branch: 'whatif',
            source: 'whatif_counter_3d.mp4',
            durationSec: 9,
            headline: 'WHAT IF · 팔꿈치 닫기 + 스텝 아웃 + 언더훅',
            narration: '잠깐, 되감아 볼게요! 만약 여기서 팔꿈치를 딱 닫고 옆으로 스텝 아웃하면서 언더훅을 파고 이마를 꽂았다면? 상대 중심이 바로 무너집니다!'
          },
          {
            id: 'w5',
            code: '05 · 3D 리플레이 & 핵심 요약',
            branch: 'match',
            source: 'source_clip.mp4',
            durationSec: 6,
            headline: '① 팔꿈치 닫기 · ② 스텝 아웃 · ③ 이마 압박',
            narration: '기억하세요. 팔꿈치 닫기, 스텝 아웃, 이마 압박. 퇴근 후 매트에서 바로 써먹으세요!'
          }
        ],
        renders: {
          attacker_pov: {
            title: '공격자 3D 1인칭 시점 (현실)',
            badge: '현실 · 공격자 시선',
            filename: 'pov_attacker_3d.mp4',
            cameraStyle: '1st-Person Headcam',
            why: '방어자의 팔꿈치가 벌어지며 몸통·앞다리가 훤히 열리는 공격자 시선입니다.',
            i2vPrompt:
              "Ultra-wide 105-degree GoPro headcam first-person POV wrestling footage inside a bright wrestling gym (blue & orange Olympic mat, overhead fluorescent ceiling lights). Viewer's own taped hands and muscular forearms frame the bottom-left and bottom-right in an active guard while facing the full-body blue-singlet opponent head-to-toe 1.8m away. Left hand snaps the opponent's wrist wide, camera drops violently in an explosive level change and shoots forward into the opponent's lead leg with handheld footwork bounce, raw action-cam realism, zero morphing."
          },
          defender_fail: {
            title: '방어자 실패 3D 시점 (현실)',
            badge: '현실 · 방어자 시선',
            filename: 'pov_defender_fail.mp4',
            cameraStyle: '1st-Person Headcam',
            why: '당황해서 팔을 뻗고 힘으로 버티다 3초 만에 매트에 꽂히는 체감 시점입니다.',
            i2vPrompt:
              "Ultra-wide 105-degree GoPro headcam first-person POV wrestling footage inside a bright wrestling gym from the defending wrestler's eyes. Viewer's own forearms frame the bottom corners nervously while facing the full-body red-singlet attacker head-to-toe on the blue mat. The attacker drops low and lunges straight into the lens filling the frame, triggering a violent 80-degree camera tilt backward toward the overhead fluorescent gym ceiling lights and crashing onto the mat with dramatic tunnel-vision impact blur."
          },
          whatif_branch: {
            title: 'WHAT-IF 반격 3D 분기 (가상)',
            badge: 'WHAT IF · 가상 반격 결과',
            filename: 'whatif_counter_3d.mp4',
            cameraStyle: '1st-Person Headcam',
            why: '팔꿈치 닫기 → 스텝 아웃 → 언더훅 + 이마 압박으로 상대를 무너뜨리는 반격입니다.',
            i2vPrompt:
              "Ultra-wide 105-degree GoPro headcam first-person POV wrestling footage inside a bright wrestling gym from the defending wrestler's eyes. Viewer's own right forearm snaps tight to ribs breaking the grip, the wide-angle camera whips rapidly in a lateral step-out circling the red-singlet opponent's flank while the viewer's left arm thrusts upward in a deep underhook lift, driving forward and collapsing the opponent face-down onto the blue mat. Authentic GoPro action-cam motion, crisp physics."
          }
        },
        audio: {
          voice: '만두귀 대리 (MAT STORY)',
          filename: 'matstory_ep01_narration.wav',
          sfxNotes: 'FREEZE 서브베이스 임팩트, 방어자 매트 슬램, 04씬 VHS 리와인드 + 시안 반격 쉬머.'
        }
      },
      {
        id: 'wi-01',
        code: 'WHAT IF #01',
        title: '웰시 vs 만타노나 · 0.8초 빠른 스프롤 분기',
        whatIfQuestion: '만약 브록 만타노나가 0.8초만 더 빨리 머리를 누르고 스프롤했다면?',
        event: '2026 NWCA 올스타 클래식',
        youtubeUrl: 'https://www.youtube.com/watch?v=p58s_Hj_HpI',
        startTime: '00:40',
        endTime: '00:50',
        attackerName: '로코 웰시 (Rocco Welsh)',
        attackerSinglet: '네이비 블루 싱글렛',
        defenderName: '브록 만타노나 (Brock Mantanona)',
        defenderSinglet: '노란색 싱글렛',
        realOutcome: '웰시가 핸드파이팅 중 팔꿈치를 걷어내고 그대로 폭발적인 리프트 테이크다운 성공',
        altOutcome: '만타노나가 웰시의 헤드기어를 눌러 힙을 뒤로 빼고, 뒤로 돌아 백포지션 2점 역전',
        tasks: {
          sourceClipReady: true,
          whatIfLocked: true,
          scriptApproved: true,
          attackerFramesReady: true,
          attackerVideoReady: false,
          defenderFramesReady: true,
          defenderVideoReady: false,
          whatIfFramesReady: true,
          whatIfVideoReady: false,
          narrationReady: false,
          sfxReady: false,
          exported: false
        },
        scenes: [
          {
            id: 'w1',
            code: '01 · 실제 경기 훅',
            branch: 'match',
            source: 'source_clip.mp4',
            durationSec: 5,
            headline: '0.8초만 빨리 스프롤했다면?',
            narration: '실제 경기에선 로코 웰시가 팔꿈치를 털어내고 그대로 들어올렸습니다. 두 선수의 눈으로 들어가 딱 0.8초 전으로 되감아 보죠.'
          },
          {
            id: 'w2',
            code: '02 · 현실 · 공격자 3D 시점',
            branch: 'reality',
            source: 'pov_attacker_3d.mp4',
            durationSec: 8,
            headline: '현실 · 공격자 시점: 왜 먹혔는가',
            narration: '웰시의 시선에서 왼손으로 팔꿈치를 걷어내는 순간, 노란 싱글렛의 힙과 앞다리가 완전히 열립니다.'
          },
          {
            id: 'w3',
            code: '03 · 현실 · 수비자 실패 3D 시점',
            branch: 'reality',
            source: 'pov_defender_fail.mp4',
            durationSec: 8,
            headline: '현실 · 수비자 시점: 왜 막지 못했나',
            narration: '손목 싸움에 시선이 묶인 만타노나는 어깨가 가슴에 꽂히기 직전까지 레벨 체인지를 놓칩니다.'
          },
          {
            id: 'w4',
            code: '04 · WHAT IF · 3D 반격 분기',
            branch: 'whatif',
            source: 'whatif_counter_3d.mp4',
            durationSec: 9,
            headline: 'WHAT IF · 머리 압박 & 힙 빼기',
            narration: '만약 0.8초만 일찍 헤드기어를 아래로 누르고 힙을 뒤로 뺐다면, 리프트 각도는 그 자리에서 무너집니다.'
          },
          {
            id: 'w5',
            code: '05 · 실제 경기 리플레이',
            branch: 'match',
            source: 'source_clip.mp4',
            durationSec: 6,
            headline: '실제 장면을 다시 보면',
            narration: '이제 그냥 들리는 장면이 아니라, 승부를 가른 단 0.8초의 핸드파이팅 분기점이 보일 겁니다.'
          }
        ],
        renders: {
          attacker_pov: {
            title: '공격자 3D 1인칭 시점 (현실)',
            badge: '현실 · 공격자 시선',
            filename: 'pov_attacker_3d.mp4',
            cameraStyle: '1st-Person Headcam',
            why: '팔꿈치를 걷어내자 샷 각도가 열리는 순간을 1인칭으로 보여줍니다.',
            i2vPrompt:
              "Photorealistic 3D first-person POV wrestling footage from the attacking wrestler's eyes (navy-blue singlet). Smooth explosive level-change downward as the viewer's left hand clears the yellow-singlet opponent's elbow aside and both hands shoot into the hips. Realistic arena spotlights, sweat droplets, natural handheld breathing, crisp focus, zero morphing."
          },
          defender_fail: {
            title: '수비자 실패 3D 시점 (현실)',
            badge: '현실 · 수비자 시선',
            filename: 'pov_defender_fail.mp4',
            cameraStyle: '1st-Person Headcam',
            why: '수비자가 왜 0.3초 늦게 반응할 수밖에 없었는지 체감시킵니다.',
            i2vPrompt:
              "Photorealistic 3D first-person POV wrestling footage from the defending wrestler's eyes (yellow singlet). During intense wrist-and-collar hand-fighting, the navy-blue-singlet opponent suddenly drops below the camera's sightline and drives his shoulder hard into the chest. Camera jolts upward and tilts as feet leave the mat, raw documentary realism, no extra limbs."
          },
          whatif_branch: {
            title: 'WHAT-IF 반격 3D 분기 (가상)',
            badge: 'WHAT IF · 가상 반격 결과',
            filename: 'whatif_counter_3d.mp4',
            cameraStyle: '1st-Person Headcam',
            why: '0.8초 일찍 헤드 프레스 + 스프롤로 카운터하는 가상 시나리오를 구현합니다.',
            i2vPrompt:
              "Photorealistic 3D first-person POV wrestling footage from the defending wrestler's eyes (yellow singlet) executing a sharp sprawl counter. As the navy-blue-singlet opponent lunges low, the camera snaps backward while the viewer's taped hands press forcefully down on the opponent's headgear and shoulder, stuffing the shot onto the dark mat and opening space to circle behind. Realistic physics, no distortion."
          }
        },
        audio: {
          voice: '다큐멘터리 내레이터 (한국어)',
          filename: 'whatif_ep01_narration.wav',
          sfxNotes: '0.8초 정지 시 서브베이스 임팩트, 04씬 진입 시 VHS 리와인드 글리치 + 시안 쉬머 효과음.'
        }
      },
      {
        id: 'wi-02',
        code: 'WHAT IF #02',
        title: '올림픽 결승 · 종료 6초 전 던지기 대신 발목 태클이었다면',
        whatIfQuestion: '만약 뒤지고 있던 선수가 무리한 상체 던지기 대신 훼이크 후 원거리 앵클픽을 걸었다면?',
        event: '올림픽 자유형 결승 (기획 초안)',
        youtubeUrl: '',
        startTime: '02:45',
        endTime: '02:56',
        attackerName: '홍 코너 선수',
        attackerSinglet: '빨간색 싱글렛',
        defenderName: '청 코너 선수',
        defenderSinglet: '파란색 싱글렛',
        realOutcome: '무리하게 상체 던지기를 시도하다 중심이 떠서 4점 역습 허용',
        altOutcome: '상체 훼이크로 고개를 당긴 뒤 원거리 발목(앵클픽)을 잡아 종료 4초 전 금메달 역전',
        tasks: {
          sourceClipReady: false,
          whatIfLocked: true,
          scriptApproved: false,
          attackerFramesReady: false,
          attackerVideoReady: false,
          defenderFramesReady: false,
          defenderVideoReady: false,
          whatIfFramesReady: false,
          whatIfVideoReady: false,
          narrationReady: false,
          sfxReady: false,
          exported: false
        },
        scenes: [
          { id: 'w1', code: '01 · 실제 경기 훅', branch: 'match', source: 'source_clip.mp4', durationSec: 5, headline: '던지지 않고 훼이크를 줬다면?', narration: '결승 종료 6초 전, 무리한 던지기 한 번이 금메달을 날렸습니다.' },
          { id: 'w2', code: '02 · 현실 · 공격자 3D 시점', branch: 'reality', source: 'pov_attacker_3d.mp4', durationSec: 8, headline: '현실 · 공격자 시점: 왜 실패했나', narration: '오버훅을 잡으려 팔을 뻗는 동안 힙이 너무 뒤에 남아 있었습니다.' },
          { id: 'w3', code: '03 · 현실 · 수비자 3D 시점', branch: 'reality', source: 'pov_defender_fail.mp4', durationSec: 8, headline: '현실 · 수비자 시점: 역습 포착', narration: '수비자는 높게 뜬 무게중심을 느끼자마자 안쪽으로 파고들었습니다.' },
          { id: 'w4', code: '04 · WHAT IF · 3D 반격 분기', branch: 'whatif', source: 'whatif_counter_3d.mp4', durationSec: 9, headline: 'WHAT IF · 칼라 훼이크 → 앵클픽', narration: '머리를 아래로 당기면 앞발 뒤꿈치에 체중이 실리며 발목이 그대로 열립니다.' },
          { id: 'w5', code: '05 · 실제 경기 리플레이', branch: 'match', source: 'source_clip.mp4', durationSec: 6, headline: '마지막 6초를 다시 보면', narration: '단 한 번의 레벨 체인지가 은메달과 올림픽 금메달을 갈랐습니다.' }
        ],
        renders: {
          attacker_pov: {
            title: '공격자 3D 1인칭 시점 (현실)',
            badge: '현실 · 공격자 시선',
            filename: 'pov_attacker_3d.mp4',
            cameraStyle: '1st-Person Headcam',
            why: '상체 중심이 과하게 높아지며 역습 각을 내주는 시점을 보여줍니다.',
            i2vPrompt: 'Photorealistic 3D first-person POV wrestling footage from red singlet wrestler eyes reaching high for an upper-body throw as the blue singlet defender steps inside and hip-tosses.'
          },
          defender_fail: {
            title: '상대 수비자 역습 3D 시점 (현실)',
            badge: '현실 · 수비자 시선',
            filename: 'pov_defender_fail.mp4',
            cameraStyle: '1st-Person Headcam',
            why: '수비자가 상대의 높은 힙을 읽고 4점 카운터를 넣는 순간입니다.',
            i2vPrompt: 'Photorealistic 3D first-person POV wrestling footage from blue singlet defender eyes feeling the high reach, dropping hips inside, and rotating through for a 4-point counter.'
          },
          whatif_branch: {
            title: 'WHAT-IF 앵클픽 3D 분기 (가상)',
            badge: 'WHAT IF · 가상 반격 결과',
            filename: 'whatif_counter_3d.mp4',
            cameraStyle: '1st-Person Headcam',
            why: '스냅다운 후 원거리 앵클픽으로 역전하는 가상 시나리오를 구현합니다.',
            i2vPrompt: 'Photorealistic 3D first-person POV wrestling footage from red singlet attacker eyes snapping the collar tie downward and shooting the right hand straight to the opponent’s lead ankle, driving him cleanly to the mat.'
          }
        },
        audio: {
          voice: '다큐멘터리 내레이터 (한국어)',
          filename: 'whatif_ep02_narration.wav',
          sfxNotes: '종료 카운트다운 초침 소리, 리와인드 스우시, 마지막 관중 함성.'
        }
      }
    ];
  }

  function createBlankEpisode(num) {
    return {
      id: `ep-${Date.now()}-${num}`,
      code: `EP${String(num).padStart(2, '0')}`,
      title: '새 레슬링 What-If 에피소드',
      whatIfQuestion: '',
      event: '',
      youtubeUrl: '',
      startTime: '00:00',
      endTime: '00:10',
      attackerName: '',
      attackerSinglet: '네이비 블루 싱글렛',
      defenderName: '',
      defenderSinglet: '노란색 싱글렛',
      realOutcome: '',
      altOutcome: '',
      tasks: {
        sourceClipReady: false,
        whatIfLocked: false,
        scriptApproved: false,
        attackerFramesReady: false,
        attackerVideoReady: false,
        defenderFramesReady: false,
        defenderVideoReady: false,
        whatIfFramesReady: false,
        whatIfVideoReady: false,
        narrationReady: false,
        sfxReady: false,
        exported: false
      },
      scenes: [
        { id: 'w1', code: '01 · 실제 경기 훅', branch: 'match', source: 'source_clip.mp4', durationSec: 5, headline: '', narration: '' },
        { id: 'w2', code: '02 · 현실 · 공격자 3D 시점', branch: 'reality', source: 'pov_attacker_3d.mp4', durationSec: 8, headline: '', narration: '' },
        { id: 'w3', code: '03 · 현실 · 수비자 실패 3D 시점', branch: 'reality', source: 'pov_defender_fail.mp4', durationSec: 8, headline: '', narration: '' },
        { id: 'w4', code: '04 · WHAT IF · 3D 반격 분기', branch: 'whatif', source: 'whatif_counter_3d.mp4', durationSec: 9, headline: '', narration: '' },
        { id: 'w5', code: '05 · 실제 경기 리플레이', branch: 'match', source: 'source_clip.mp4', durationSec: 6, headline: '', narration: '' }
      ],
      renders: {
        attacker_pov: {
          title: '공격자 3D 1인칭 시점 (현실)',
          badge: '현실 · 공격자 시선',
          filename: 'pov_attacker_3d.mp4',
          cameraStyle: '1st-Person Headcam',
          why: '상대 눈에서 왜 빈틈이 보였는지 1인칭으로 보여줍니다.',
          i2vPrompt: ''
        },
        defender_fail: {
          title: '수비자 실패 3D 시점 (현실)',
          badge: '현실 · 수비자 시선',
          filename: 'pov_defender_fail.mp4',
          cameraStyle: '1st-Person Headcam',
          why: '내가 왜 반응이 늦고 당했는지 체감시킵니다.',
          i2vPrompt: ''
        },
        whatif_branch: {
          title: 'WHAT-IF 반격 3D 분기 (가상)',
          badge: 'WHAT IF · 가상 반격 결과',
          filename: 'whatif_counter_3d.mp4',
          cameraStyle: '1st-Person Headcam',
          why: '되감기 후 올바른 순서로 반격하는 가상 시나리오를 보여줍니다.',
          i2vPrompt: ''
        }
      },
      audio: {
        voice: '다큐멘터리 내레이터 (한국어)',
        filename: `whatif_ep${String(num).padStart(2, '0')}_narration.wav`,
        sfxNotes: ''
      }
    };
  }

  const mediaStore = {};
  function getMedia(epId) {
    if (!mediaStore[epId]) {
      mediaStore[epId] = {
        sourceClipUrl: '',
        attacker_povStartUrl: '',
        attacker_povEndUrl: '',
        attacker_povVideoUrl: '',
        defender_failStartUrl: '',
        defender_failEndUrl: '',
        defender_failVideoUrl: '',
        whatif_branchStartUrl: '',
        whatif_branchEndUrl: '',
        whatif_branchVideoUrl: '',
        narrationUrl: ''
      };
    }
    return mediaStore[epId];
  }

  async function probeStarterClip() {
    // Clean-slate mode: do not auto-load demo clips
  }

  function loadState() {
    const defaultSettings = {
      mode: 'free',
      geminiKey: '',
      defaultLang: 'ko',
      aspect: '16:9',
      showAvatar: true,
      useRealClips: true,
      sfxEnabled: true,
      flowProjectUrl: 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d'
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.episodes) && parsed.episodes.length > 0) {
          parsed.settings = { ...defaultSettings, ...(parsed.settings || {}) };
          return parsed;
        }
      }
    } catch (_) {}
    const fresh = createStarterEpisodes();
    return {
      activeEpisodeId: fresh[0].id,
      activeStage: 'coach',
      settings: defaultSettings,
      episodes: fresh
    };
  }

  let state = loadState();
  let previewIndex = 0;
  let previewTimer = null;
  let isPlayingPreview = false;
  let activeEngine = null;
  let studio3dEngine = null;
  let studio3dBeat = 1;
  let isRecordingVideo = false;

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function getActiveEpisode() {
    return state.episodes.find((e) => e.id === state.activeEpisodeId) || state.episodes[0];
  }

  function calcProgress(ep) {
    const keys = Object.keys(ep.tasks);
    const done = keys.filter((k) => ep.tasks[k]).length;
    return { done, total: keys.length, pct: Math.round((done / keys.length) * 100) };
  }

  function stageStatus(ep, stageId) {
    if (stageId === 'deliverables' || stageId === 'beatchain' || stageId === 'coach') return 'done';
    const t = ep.tasks;
    if (stageId === 'setup') return t.sourceClipReady && t.whatIfLocked ? 'done' : (t.sourceClipReady || t.whatIfLocked ? 'in-progress' : 'idle');
    if (stageId === 'script') return t.scriptApproved ? 'done' : 'idle';
    if (stageId === 'render') {
      const vids = [t.attackerVideoReady, t.defenderVideoReady, t.whatIfVideoReady].filter(Boolean).length;
      if (vids === 3) return 'done';
      if (vids > 0 || t.attackerFramesReady || t.defenderFramesReady || t.whatIfFramesReady) return 'in-progress';
      return 'idle';
    }
    if (stageId === 'audio') return t.narrationReady && t.sfxReady ? 'done' : (t.narrationReady || t.sfxReady ? 'in-progress' : 'idle');
    if (stageId === 'export') return t.exported ? 'done' : 'idle';
    return 'idle';
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderIOBanner(stageId) {
    const g = STAGE_IO_GUIDE[stageId];
    if (!g) return '';
    return `
      <div class="io-banner">
        <div class="io-box input">
          <div class="io-badge">📥 이 단계에 넣을 것 (입력 · 준비물)</div>
          <ul class="io-list">
            ${g.inputs.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>
        <div class="io-arrow" aria-hidden="true">→</div>
        <div class="io-box output">
          <div class="io-badge">📤 이 단계의 결과물 (출력 · 다음 단계 연결)</div>
          <ul class="io-list">
            ${g.outputs.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  function syncLocalScriptFromSetup(ep) {
    const att = ep.attackerName || '공격자';
    const def = ep.defenderName || '수비자';
    ep.scenes[0].headline = ep.whatIfQuestion || ep.scenes[0].headline;
    ep.scenes[0].narration = `실제 경기에선 ${ep.realOutcome}. 두 선수의 3D 시선으로 들어가 결정적 분기점으로 되감아 보죠.`;
    ep.scenes[1].narration = `${att}의 시선에서 공격 각도가 열리는 순간, ${ep.realOutcome}.`;
    ep.scenes[2].narration = `${def}의 시선에서는 핸드파이팅에 시선이 묶여 반응이 한 박자 늦었습니다.`;
    ep.scenes[3].headline = `WHAT IF · ${ep.altOutcome}`;
    ep.scenes[3].narration = `만약 반대로 움직였다면? ${ep.altOutcome}.`;
    ep.scenes[4].narration = `이제 실제 경기를 다시 보면, 승부를 가른 단 한 번의 분기점이 선명하게 보일 겁니다.`;
  }

  function renderSidebar() {
    const epList = document.getElementById('episode-list');
    epList.innerHTML = state.episodes
      .map((ep) => {
        const { pct } = calcProgress(ep);
        return `
          <button class="episode-item ${ep.id === state.activeEpisodeId ? 'active' : ''}" data-ep-id="${ep.id}">
            <div class="episode-item-top">
              <span>${escapeHtml(ep.code)}</span>
              <span class="pct-pill ${pct === 100 ? 'done' : ''}">${pct}%</span>
            </div>
            <div class="episode-item-sub">${escapeHtml(ep.title)}</div>
          </button>
        `;
      })
      .join('');

    epList.querySelectorAll('[data-ep-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopPreview();
        state.activeEpisodeId = btn.dataset.epId;
        previewIndex = 0;
        saveState();
        renderAll();
      });
    });

    const ep = getActiveEpisode();
    const stageNav = document.getElementById('stage-nav');
    stageNav.innerHTML = STAGES.map((st) => {
      const status = stageStatus(ep, st.id);
      return `
        <button class="stage-btn ${state.activeStage === st.id ? 'active' : ''} ${status}" data-stage-id="${st.id}">
          <span class="stage-dot"></span>
          <span>${st.num} · ${st.title}</span>
          <span class="stage-meta">${status === 'done' ? '✓' : status === 'in-progress' ? '●' : ''}</span>
        </button>
      `;
    }).join('');

    stageNav.querySelectorAll('[data-stage-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopPreview();
        state.activeStage = btn.dataset.stageId;
        saveState();
        renderAll();
      });
    });
  }

  function renderTopbar() {
    const ep = getActiveEpisode();
    const { done, total, pct } = calcProgress(ep);
    document.getElementById('topbar-episode-title').textContent = `3D Wrestling what if — ${ep.code}: ${ep.title}`;
    document.getElementById('progress-fill').style.width = `${pct}%`;
    document.getElementById('progress-label').textContent = `${pct}% · ${done}/${total} 완료`;

    const badge = document.getElementById('mode-badge');
    badge.textContent = state.settings.mode === 'api' ? 'API 자동화 모드' : '무료 수동 모드 (₩0)';
    badge.className = state.settings.mode === 'api' ? 'mode-badge api' : 'mode-badge';

    const topFlow = document.getElementById('btn-topbar-flow');
    if (topFlow && state.settings.flowProjectUrl) topFlow.href = state.settings.flowProjectUrl;

    const idx = STAGES.findIndex((s) => s.id === state.activeStage);
    document.getElementById('btn-prev-stage').disabled = idx <= 0;
    document.getElementById('btn-next-stage').textContent =
      idx === STAGES.length - 1 ? '최종 완료 표시 ✓' : `다음: ${STAGES[idx + 1].title} →`;
  }

  function getDeliverablesCtx() {
    return {
      aspect: state.settings.aspect || '16:9',
      episodes: state.episodes,
      buildStitcher,
      buildYtKit,
      showToast,
      rerender: () => renderAll(),
      goToStage: (stageId) => {
        stopPreview();
        state.activeStage = stageId;
        saveState();
        renderAll();
      },
      switchEpisode: (epId) => {
        stopPreview();
        state.activeEpisodeId = epId;
        previewIndex = 0;
        saveState();
        renderAll();
      }
    };
  }

  function appendInlineDeliverables(container, stageId, ep) {
    if (!window.WhatIfDeliverables) return;
    const media = getMedia(ep.id);
    const ctx = getDeliverablesCtx();
    const wrap = document.createElement('div');
    wrap.innerHTML = window.WhatIfDeliverables.renderInlineStageDeliverables(stageId, ep, media, ctx);
    container.appendChild(wrap);
    window.WhatIfDeliverables.bindDeliverableActions(wrap, ep, media, ctx);
  }

  function renderStage() {
    destroyEngines();
    const ep = getActiveEpisode();
    const container = document.getElementById('stage-container');
    if (state.activeStage === 'coach' && window.WhatIfCoachStudio) {
      window.WhatIfCoachStudio.renderCoachStudio(container, {
        getFlowUrl: () => state.settings.flowProjectUrl,
        showToast
      });
    } else if (state.activeStage === 'beatchain' && window.WhatIfEp02BeatChain) {
      window.WhatIfEp02BeatChain.renderEp02BeatChainStage(container, {
        getFlowUrl: () => state.settings.flowProjectUrl,
        showToast
      });
    } else if (state.activeStage === 'deliverables' && window.WhatIfDeliverables) {
      window.WhatIfDeliverables.renderDeliverablesHub(container, ep, getMedia(ep.id), getDeliverablesCtx());
    } else if (state.activeStage === 'setup') {
      renderSetupStage(container, ep);
      appendInlineDeliverables(container, 'setup', ep);
    } else if (state.activeStage === 'script') {
      renderScriptStage(container, ep);
      appendInlineDeliverables(container, 'script', ep);
    } else if (state.activeStage === 'render') {
      render3dStudioStage(container, ep);
      if (window.WhatIfPovBridge) {
        window.WhatIfPovBridge.renderBridgePanel(container, ep, getMedia(ep.id), {
          getFlowUrl: () => state.settings.flowProjectUrl,
          setFlowUrl: (url) => {
            state.settings.flowProjectUrl = url;
            saveState();
            const topFlow = document.getElementById('btn-topbar-flow');
            if (topFlow) topFlow.href = url;
          },
          showToast,
          saveAndRefresh: (msg) => {
            saveState();
            showToast(msg);
            renderAll();
          }
        });
      }
      appendInlineDeliverables(container, 'render', ep);
    } else if (state.activeStage === 'audio') {
      renderAudioStage(container, ep);
      appendInlineDeliverables(container, 'audio', ep);
    } else {
      renderExportStage(container, ep);
      appendInlineDeliverables(container, 'export', ep);
    }
  }

  function destroyEngines() {
    if (activeEngine) { activeEngine.dispose(); activeEngine = null; }
    if (studio3dEngine) { studio3dEngine.dispose(); studio3dEngine = null; }
  }

  function renderSetupStage(container, ep) {
    const media = getMedia(ep.id);
    container.innerHTML = `
      ${renderIOBanner('setup')}
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">01 · 실제 경기 & What-If 분기 설정</h2>
              <p class="card-desc">실제 경기의 핵심 공방과 0.몇 초 전 가상 반격 분기점을 정의합니다 (실사 3D 1인칭 POV 기준).</p>
            </div>
            <button class="btn btn-coral btn-sm" id="btn-gen-whatif">⚡ 대본 자동 반영</button>
          </div>

          <div class="field">
            <label>What-If 핵심 질문 (메인 제목 / 첫 화면 훅)</label>
            <input type="text" id="f-whatif" value="${escapeHtml(ep.whatIfQuestion)}" />
          </div>

          <div class="grid-2">
            <div class="field">
              <label>에피소드 제목</label>
              <input type="text" id="f-title" value="${escapeHtml(ep.title)}" />
            </div>
            <div class="field">
              <label>대회 / 경기명</label>
              <input type="text" id="f-event" value="${escapeHtml(ep.event)}" />
            </div>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>유튜브 원본 경기 링크</label>
              <input type="url" id="f-yt" value="${escapeHtml(ep.youtubeUrl)}" placeholder="https://www.youtube.com/watch?v=..." />
            </div>
            <div class="field">
              <label>핵심 구간 (시작 – 종료)</label>
              <div style="display:flex; gap:6px;">
                <input type="text" id="f-start" value="${escapeHtml(ep.startTime)}" />
                <input type="text" id="f-end" value="${escapeHtml(ep.endTime)}" />
              </div>
            </div>
          </div>

          <div class="grid-2">
            <div class="field">
              <label>공격 선수 이름 & 싱글렛 색상</label>
              <input type="text" id="f-att-name" value="${escapeHtml(ep.attackerName)}" style="margin-bottom:6px;" />
              <input type="text" id="f-att-singlet" value="${escapeHtml(ep.attackerSinglet)}" />
            </div>
            <div class="field">
              <label>수비 선수 이름 & 싱글렛 색상</label>
              <input type="text" id="f-def-name" value="${escapeHtml(ep.defenderName)}" style="margin-bottom:6px;" />
              <input type="text" id="f-def-singlet" value="${escapeHtml(ep.defenderSinglet)}" />
            </div>
          </div>

          <div class="field">
            <label>현실 결과 (REALITY · 실제 일어난 장면)</label>
            <input type="text" id="f-real" value="${escapeHtml(ep.realOutcome)}" />
          </div>

          <div class="field" style="margin-bottom:0;">
            <label>가상 결과 (WHAT IF · 3D 반격 시나리오)</label>
            <input type="text" id="f-alt" value="${escapeHtml(ep.altOutcome)}" />
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">실제 경기 원본 클립 (source_clip.mp4)</h2>
              <p class="card-desc">핵심 구간만 자른 실제 경기 영상을 넣으면 5단계 9:16 미리보기에서 바로 재생됩니다.</p>
            </div>
          </div>

          <div class="drop-box video-box" style="margin-bottom:10px; cursor:default;">
            ${
              media.sourceClipUrl
                ? `<video src="${media.sourceClipUrl}" controls muted playsinline preload="metadata"></video>`
                : `<label style="width:100%; height:100%; display:grid; place-items:center; cursor:pointer;" for="input-source-clip"><div class="drop-hint"><strong>클릭해서 source_clip.mp4 불러오기</strong><br/>서버 업로드 없이 내 브라우저 안에서만 재생됩니다</div></label>`
            }
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:14px; flex-wrap:wrap;">
            <span style="font-size:11.5px; color:var(--text-muted);">${media.sourceClipUrl ? '✅ 실제 경기 클립 로드됨 (5단계 9:16 미리보기 자동 연동)' : '아직 로드된 원본 클립이 없습니다.'}</span>
            <label class="btn btn-sm" style="cursor:pointer;">
              ${media.sourceClipUrl ? '🔄 다른 클립으로 교체' : '📂 source_clip.mp4 선택'}
              <input type="file" id="input-source-clip" accept="video/*" style="display:none;" />
            </label>
          </div>

          <div class="checklist">
            <label class="check-row ${ep.tasks.whatIfLocked ? 'checked' : ''}">
              <input type="checkbox" data-task="whatIfLocked" ${ep.tasks.whatIfLocked ? 'checked' : ''} />
              <span class="check-text">What-If 분기점 및 가상 반격 시나리오 확정</span>
            </label>
            <label class="check-row ${ep.tasks.sourceClipReady ? 'checked' : ''}">
              <input type="checkbox" data-task="sourceClipReady" ${ep.tasks.sourceClipReady ? 'checked' : ''} />
              <span class="check-text">실제 경기 원본 클립 구간 편집 완료 (${escapeHtml(ep.startTime)}–${escapeHtml(ep.endTime)})</span>
            </label>
          </div>
        </div>
      </div>
    `;

    const bind = (id, key) => {
      document.getElementById(id).addEventListener('input', (e) => {
        ep[key] = e.target.value;
        saveState();
        renderTopbar();
        renderSidebar();
      });
    };
    bind('f-whatif', 'whatIfQuestion');
    bind('f-title', 'title');
    bind('f-event', 'event');
    bind('f-yt', 'youtubeUrl');
    bind('f-start', 'startTime');
    bind('f-end', 'endTime');
    bind('f-att-name', 'attackerName');
    bind('f-att-singlet', 'attackerSinglet');
    bind('f-def-name', 'defenderName');
    bind('f-def-singlet', 'defenderSinglet');
    bind('f-real', 'realOutcome');
    bind('f-alt', 'altOutcome');

    document.getElementById('input-source-clip').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      media.sourceClipUrl = URL.createObjectURL(file);
      ep.tasks.sourceClipReady = true;
      saveState();
      showToast(`${file.name} 불러오기 완료`);
      renderAll();
    });

    bindTaskCheckboxes(container, ep);

    document.getElementById('btn-gen-whatif').addEventListener('click', async () => {
      if (state.settings.mode !== 'api') {
        syncLocalScriptFromSetup(ep);
        saveState();
        showToast('입력한 경기·What-If 내용을 2단계 대본에 반영했습니다!');
        state.activeStage = 'script';
        renderAll();
        return;
      }

      const btn = document.getElementById('btn-gen-whatif');
      btn.textContent = '생성 중...';
      btn.disabled = true;
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (state.settings.geminiKey) headers['x-gemini-key'] = state.settings.geminiKey;
        const res = await fetch('/api/generate-whatif', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            title: ep.title,
            whatIfQuestion: ep.whatIfQuestion,
            attackerName: ep.attackerName,
            attackerSinglet: ep.attackerSinglet,
            defenderName: ep.defenderName,
            defenderSinglet: ep.defenderSinglet,
            realOutcome: ep.realOutcome,
            altOutcome: ep.altOutcome,
            language: state.settings.defaultLang
          })
        });
        if (!res.ok) throw new Error();
        const json = await res.json();
        if (json.data?.scenes) {
          ep.scenes = json.data.scenes;
          if (json.data.renders) {
            ['attacker_pov', 'defender_fail', 'whatif_branch'].forEach((k) => {
              if (json.data.renders[k]?.i2vPrompt) ep.renders[k].i2vPrompt = json.data.renders[k].i2vPrompt;
            });
          }
          saveState();
          showToast(json.mode === 'gemini' ? 'Gemini API로 대본 생성 완료!' : 'What-If 대본 생성 완료!');
          state.activeStage = 'script';
          renderAll();
          return;
        }
        throw new Error();
      } catch (_) {
        syncLocalScriptFromSetup(ep);
        saveState();
        showToast('API 미연결 상태 — 로컬 대본으로 자동 반영했습니다!');
        state.activeStage = 'script';
        renderAll();
      }
    });
  }

  function renderScriptStage(container, ep) {
    const totalSec = ep.scenes.reduce((acc, s) => acc + Number(s.durationSec || 0), 0);
    container.innerHTML = `
      ${renderIOBanner('script')}
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">02 · 실제 vs What-If 5비트 스토리보드 (<span id="stage2-total-sec">총 ${totalSec}초</span>)</h2>
            <p class="card-desc">각 비트는 실제 일어난 장면과 3D What-If 반격 분기를 대비시켜 보여줍니다.</p>
          </div>
          <label class="check-row ${ep.tasks.scriptApproved ? 'checked' : ''}" style="padding:6px 12px;">
            <input type="checkbox" data-task="scriptApproved" ${ep.tasks.scriptApproved ? 'checked' : ''} />
            <span class="check-text" style="font-size:12px; font-weight:600;">대본 확정</span>
          </label>
        </div>

        <div class="scene-list">
          ${ep.scenes
            .map(
              (sc, i) => `
            <div class="scene-card ${sc.branch}">
              <div class="scene-head">
                <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                  <span class="branch-pill ${sc.branch}">${escapeHtml(BRANCH_LABEL[sc.branch] || sc.branch)}</span>
                  <strong style="font-size:12.5px;">${escapeHtml(sc.code)}</strong>
                  <span style="font-size:11.5px; color:var(--text-dim);">연결 파일: ${escapeHtml(sc.source)}</span>
                </div>
                <div style="display:flex; align-items:center; gap:6px;">
                  <span style="font-size:11px; color:var(--text-dim);">길이(초)</span>
                  <input type="number" min="2" max="20" value="${sc.durationSec}" data-scene-idx="${i}" data-field="durationSec" style="width:66px; padding:4px 8px;" />
                </div>
              </div>
              <div class="grid-2">
                <div class="field" style="margin-bottom:0;">
                  <label>화면 자막 헤드라인</label>
                  <input type="text" value="${escapeHtml(sc.headline)}" data-scene-idx="${i}" data-field="headline" />
                </div>
                <div class="field" style="margin-bottom:0;">
                  <label>나레이션 대사</label>
                  <input type="text" value="${escapeHtml(sc.narration)}" data-scene-idx="${i}" data-field="narration" />
                </div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    container.querySelectorAll('[data-scene-idx]').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        const idx = Number(e.target.dataset.sceneIdx);
        const field = e.target.dataset.field;
        ep.scenes[idx][field] = field === 'durationSec' ? Number(e.target.value || 0) : e.target.value;
        saveState();
        if (field === 'durationSec') {
          const updatedTotal = ep.scenes.reduce((acc, s) => acc + Number(s.durationSec || 0), 0);
          const totalEl = document.getElementById('stage2-total-sec');
          if (totalEl) totalEl.textContent = `총 ${updatedTotal}초`;
        }
      });
    });

    bindTaskCheckboxes(container, ep);
  }

  function render3dStudioStage(container, ep) {
    const media = getMedia(ep.id);
    const cards = [
      { key: 'attacker_pov', frameTask: 'attackerFramesReady', videoTask: 'attackerVideoReady' },
      { key: 'defender_fail', frameTask: 'defenderFramesReady', videoTask: 'defenderVideoReady' },
      { key: 'whatif_branch', frameTask: 'whatIfFramesReady', videoTask: 'whatIfVideoReady' }
    ];

    container.innerHTML = `
      ${renderIOBanner('render')}
      <div class="card studio-3d-card" style="padding:18px;">
        <div class="card-header" style="margin-bottom:12px;">
          <div>
            <span class="branch-pill whatif">NEW · ₩0 내장 3D 전술 엔진</span>
            <h2 class="card-title" style="margin-top:6px;">🎮 브라우저 실시간 3D POV 엔진 (공격자 · 방어자 · WHAT IF 반격)</h2>
            <p class="card-desc">외부 AI 툴(Veo·Kling) 없이도 지금 바로 공격자·방어자·반격 1인칭 3D POV를 미리 보고, 3개 POV 클립을 원클릭 자동 생성해 아래 카드에 채울 수 있습니다.</p>
          </div>
          <button class="btn btn-orange" id="btn-auto-render-3d">🎬 3D POV 클립 3개 자동 생성 (₩0)</button>
        </div>
        <div class="studio-3d-grid">
          <div class="studio-3d-canvas-wrap">
            <canvas id="studio-3d-canvas"></canvas>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <div style="font-size:12px; color:var(--text-muted);">시점을 선택하면 아래 에피소드 설정(<strong>${escapeHtml(ep.attackerSinglet)}</strong> vs <strong>${escapeHtml(ep.defenderSinglet)}</strong>)에 맞춰 3D POV가 실시간 재생됩니다.</div>
            <div class="btn-row">
              <button class="btn btn-sm ${studio3dBeat === 1 ? 'btn-coral' : ''}" data-studio-beat="1">🔴 공격자 1인칭 POV</button>
              <button class="btn btn-sm ${studio3dBeat === 2 ? 'btn-orange' : ''}" data-studio-beat="2">🟠 방어자 실패 POV</button>
              <button class="btn btn-sm ${studio3dBeat === 3 ? 'btn-cyan' : ''}" data-studio-beat="3">⚡ WHAT IF 반격 POV</button>
            </div>
            <div id="studio-3d-status" style="font-size:12px; color:#67e8f9; min-height:18px;">실시간 3D 전술 프리뷰 준비됨 (외부 실사 AI MP4를 올리면 실사 클립이 우선 적용됩니다)</div>
          </div>
        </div>
      </div>

      <div class="card" style="padding:16px 18px;">
        <div class="tool-deck-header">
          <div>
            <strong style="font-size:14.5px;">03 · 3D POV & What-If 렌더 스튜디오 — AI 영상 툴별 결과물 비교</strong>
            <div style="font-size:12px; color:var(--text-muted); margin-top:2px;">각 툴을 클릭해 바로 열고, <strong>뭘 넣으면 어떤 결과물이 나오는지</strong> 비교한 뒤 완성된 MP4를 아래 3개 카드에 드롭하세요.</div>
          </div>
        </div>
        <div class="tool-grid">
          ${EXTERNAL_AI_TOOLS.map(
            (t) => `
            <div class="tool-card">
              <div class="tool-card-top">
                <span class="tool-name">${escapeHtml(t.name)}</span>
                <span class="tool-tag ${t.tagClass}">${escapeHtml(t.tag)}</span>
              </div>
              <div class="tool-meta">
                <div><strong>넣을 것:</strong> ${escapeHtml(t.input)}</div>
                <div><strong>나오는 결과:</strong> ${escapeHtml(t.output)}</div>
              </div>
              <div class="tool-best">${escapeHtml(t.bestFor)}</div>
              <a class="btn btn-sm btn-cyan" href="${t.url}" target="_blank" rel="noopener" style="width:100%;">↗ ${escapeHtml(t.name)} 열기</a>
            </div>
          `
          ).join('')}
        </div>
      </div>

      <div class="grid-3">
        ${cards
          .map(({ key, frameTask, videoTask }) => {
            const r = ep.renders[key];
            const startUrl = media[`${key}StartUrl`];
            const endUrl = media[`${key}EndUrl`];
            const vidUrl = media[`${key}VideoUrl`];
            return `
            <div class="pov-card ${key}">
              <div>
                <span class="branch-pill ${key === 'whatif_branch' ? 'whatif' : 'reality'}">${escapeHtml(r.badge)}</span>
                <h3 class="card-title" style="margin-top:6px;">${escapeHtml(r.title)}</h3>
                <p class="card-desc">${escapeHtml(r.why)}</p>
              </div>

              <div class="field" style="margin-bottom:0;">
                <label>3D 카메라 구도</label>
                <select data-cam-key="${key}">
                  <option value="1st-Person Headcam" ${r.cameraStyle === '1st-Person Headcam' ? 'selected' : ''}>1인칭 핸드파이팅 헤드캠 (Headcam)</option>
                  <option value="Low Mat-Level 3D" ${r.cameraStyle === 'Low Mat-Level 3D' ? 'selected' : ''}>로우 매트 3D 트래킹 (Low Mat-Level)</option>
                  <option value="Over-the-Shoulder 3D" ${r.cameraStyle === 'Over-the-Shoulder 3D' ? 'selected' : ''}>어깨너머 3D 클로즈업 (OTS)</option>
                </select>
              </div>

              <div class="frame-pair">
                <label class="drop-box">
                  ${startUrl ? `<img src="${startUrl}" alt="시작 프레임" />` : `<span class="drop-hint"><strong>시작 프레임</strong><br/>JPG / PNG</span>`}
                  <input type="file" accept="image/*" data-media-slot="${key}StartUrl" data-auto-task="${frameTask}" />
                </label>
                <label class="drop-box">
                  ${endUrl ? `<img src="${endUrl}" alt="끝 프레임" />` : `<span class="drop-hint"><strong>끝 프레임</strong><br/>JPG / PNG</span>`}
                  <input type="file" accept="image/*" data-media-slot="${key}EndUrl" data-auto-task="${frameTask}" />
                </label>
              </div>

              <div class="field" style="margin-bottom:0;">
                <label>3D 이미지→영상 영문 프롬프트 (${escapeHtml(r.filename)})</label>
                <textarea class="prompt-box" data-prompt-key="${key}">${escapeHtml(r.i2vPrompt)}</textarea>
              </div>

              <div class="btn-row">
                <button class="btn btn-sm btn-primary" data-copy-prompt="${key}">프롬프트 복사</button>
                <button class="btn btn-sm" data-run-api="${key}">⚡ API / 모드 확인</button>
              </div>

              <label class="drop-box video-box">
                ${
                  vidUrl
                    ? `<video src="${vidUrl}" controls loop muted playsinline></video>`
                    : `<span class="drop-hint"><strong>${escapeHtml(r.filename)} 드롭/선택</strong><br/>여기와 5단계 9:16 미리보기에서 바로 재생됩니다</span>`
                }
                <input type="file" accept="video/*" data-media-slot="${key}VideoUrl" data-auto-task="${videoTask}" />
              </label>

              <div class="checklist">
                <label class="check-row ${ep.tasks[frameTask] ? 'checked' : ''}" style="padding:7px 10px;">
                  <input type="checkbox" data-task="${frameTask}" ${ep.tasks[frameTask] ? 'checked' : ''} />
                  <span class="check-text" style="font-size:12px;">시작·끝 키프레임 준비 완료</span>
                </label>
                <label class="check-row ${ep.tasks[videoTask] ? 'checked' : ''}" style="padding:7px 10px;">
                  <input type="checkbox" data-task="${videoTask}" ${ep.tasks[videoTask] ? 'checked' : ''} />
                  <span class="check-text" style="font-size:12px;">${escapeHtml(r.filename)} 렌더 완료</span>
                </label>
              </div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;

    container.querySelectorAll('[data-cam-key]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        ep.renders[e.target.dataset.camKey].cameraStyle = e.target.value;
        saveState();
      });
    });

    container.querySelectorAll('[data-prompt-key]').forEach((ta) => {
      ta.addEventListener('input', (e) => {
        ep.renders[e.target.dataset.promptKey].i2vPrompt = e.target.value;
        saveState();
      });
    });

    container.querySelectorAll('[data-copy-prompt]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const key = btn.dataset.copyPrompt;
        const text = `[${ep.renders[key].cameraStyle}] ${ep.renders[key].i2vPrompt}`;
        try {
          await navigator.clipboard.writeText(text);
          showToast(`${ep.renders[key].filename} 프롬프트를 복사했습니다!`);
        } catch (_) {
          showToast('프롬프트 입력창에서 직접 복사해 주세요.');
        }
      });
    });

    container.querySelectorAll('[data-run-api]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (state.settings.mode !== 'api') {
          showToast('무료 수동 모드: 프롬프트 복사 → Google Flow에서 생성 → MP4를 여기에 넣으세요.');
          return;
        }
        const key = btn.dataset.runApi;
        try {
          const res = await fetch('/api/generate-3d-pov', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ slot: key, prompt: ep.renders[key].i2vPrompt, cameraStyle: ep.renders[key].cameraStyle })
          });
          if (!res.ok) throw new Error();
          const data = await res.json();
          showToast(data.message || 'API 렌더 요청 완료!');
        } catch (_) {
          showToast('API 미연결 상태: 무료 수동 모드처럼 Google Flow에서 생성 후 MP4를 넣어주세요.');
        }
      });
    });

    container.querySelectorAll('[data-media-slot]').forEach((inp) => {
      inp.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        media[inp.dataset.mediaSlot] = URL.createObjectURL(file);
        if (inp.dataset.autoTask) ep.tasks[inp.dataset.autoTask] = true;
        saveState();
        showToast(`${file.name} 불러오기 완료`);
        renderAll();
      });
    });

    bindTaskCheckboxes(container, ep);

    // Mount live Stage 03 Three.js 3D preview engine
    const studioCanvas = document.getElementById('studio-3d-canvas');
    if (studioCanvas && window.MatStory3DEngine) {
      studio3dEngine = new window.MatStory3DEngine(studioCanvas, {
        aspect: '16:9',
        showAvatar: state.settings.showAvatar,
        useRealClips: false
      });
      studio3dEngine.setConfig({ sfxEnabled: false });
      studio3dEngine.setEpisode(ep, media);
      studio3dEngine.beatIndex = studio3dBeat;
      studio3dEngine.startLoop((nextIdx) => {
        if (nextIdx !== studio3dBeat && studio3dEngine) {
          studio3dEngine.beatIndex = studio3dBeat;
          studio3dEngine.beatTime = 0;
        }
      });

      container.querySelectorAll('[data-studio-beat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          studio3dBeat = Number(btn.dataset.studioBeat);
          if (studio3dEngine) {
            studio3dEngine.beatIndex = studio3dBeat;
            studio3dEngine.beatTime = 0;
          }
          container.querySelectorAll('[data-studio-beat]').forEach((b) => {
            b.className = 'btn btn-sm';
          });
          btn.className = studio3dBeat === 1 ? 'btn btn-sm btn-coral' : (studio3dBeat === 2 ? 'btn btn-sm btn-orange' : 'btn btn-sm btn-cyan');
        });
      });

      const autoBtn = document.getElementById('btn-auto-render-3d');
      const statusEl = document.getElementById('studio-3d-status');
      autoBtn?.addEventListener('click', async () => {
        if (isRecordingVideo) return;
        isRecordingVideo = true;
        autoBtn.disabled = true;
        const targets = [
          { beatIdx: 1, slot: 'attacker_povVideoUrl', task: 'attackerVideoReady', label: '공격자 3D POV' },
          { beatIdx: 2, slot: 'defender_failVideoUrl', task: 'defenderVideoReady', label: '방어자 실패 POV' },
          { beatIdx: 3, slot: 'whatif_branchVideoUrl', task: 'whatIfVideoReady', label: 'WHAT IF 반격 POV' }
        ];
        try {
          for (let i = 0; i < targets.length; i++) {
            const tg = targets[i];
            autoBtn.textContent = `녹화 중 (${i + 1}/3) · ${tg.label}...`;
            const res = await studio3dEngine.recordVideo({
              singleBeatIdx: tg.beatIdx,
              onProgress: (p) => {
                if (statusEl) statusEl.textContent = `🎬 ${tg.label} 3D 렌더링 중... ${Math.round(p * 100)}%`;
              }
            });
            media[tg.slot] = res.url;
            ep.tasks[tg.task] = true;
          }
          saveState();
          showToast('3D POV 클립 3개 자동 생성 완료! 5단계 미리보기에도 자동 연결됐습니다.');
          isRecordingVideo = false;
          renderAll();
        } catch (err) {
          isRecordingVideo = false;
          autoBtn.disabled = false;
          autoBtn.textContent = '🎬 3D POV 클립 3개 자동 생성 (₩0)';
          showToast(err.message || '녹화 중 오류가 발생했습니다.');
        }
      });
    }
  }

  function renderAudioStage(container, ep) {
    const media = getMedia(ep.id);
    const fullNarration = ep.scenes.map((s) => `[${s.code}] ${s.narration}`).join('\n');
    container.innerHTML = `
      ${renderIOBanner('audio')}
      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">04 · 통합 나레이션 대본</h2>
              <p class="card-desc">2단계 대본이 자동으로 합쳐집니다. 복사해서 TTS에 넣거나 직접 녹음하세요.</p>
            </div>
            <button class="btn btn-sm btn-primary" id="btn-copy-narr">대본 복사</button>
          </div>
          <textarea class="prompt-box" style="min-height:200px;" readonly>${escapeHtml(fullNarration)}</textarea>
          <div class="field" style="margin-top:12px; margin-bottom:0;">
            <label>효과음(SFX) 및 분기 전환 사운드 메모</label>
            <input type="text" id="f-sfx" value="${escapeHtml(ep.audio.sfxNotes)}" />
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">보이스오버 오디오 트랙 (${escapeHtml(ep.audio.filename)})</h2>
              <p class="card-desc">생성·녹음한 .wav / .mp3 파일을 올려 호흡과 템포를 미리 들어보세요.</p>
            </div>
          </div>
          <label class="drop-box" style="margin-bottom:14px; min-height:120px;">
            ${
              media.narrationUrl
                ? `<audio src="${media.narrationUrl}" controls style="width:100%;"></audio>`
                : `<span class="drop-hint"><strong>클릭해서 나레이션 오디오 불러오기</strong><br/>.wav, .mp3, .m4a 지원</span>`
            }
            <input type="file" id="input-audio" accept="audio/*" />
          </label>
          <div class="checklist">
            <label class="check-row ${ep.tasks.narrationReady ? 'checked' : ''}">
              <input type="checkbox" data-task="narrationReady" ${ep.tasks.narrationReady ? 'checked' : ''} />
              <span class="check-text">나레이션 녹음 / TTS 생성 완료</span>
            </label>
            <label class="check-row ${ep.tasks.sfxReady ? 'checked' : ''}">
              <input type="checkbox" data-task="sfxReady" ${ep.tasks.sfxReady ? 'checked' : ''} />
              <span class="check-text">리와인드 글리치 + What-If 분기 효과음(SFX) 믹싱 완료</span>
            </label>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-copy-narr').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(fullNarration);
        showToast('통합 나레이션 대본을 복사했습니다!');
      } catch (_) {
        showToast('대본 상자에서 직접 복사해 주세요.');
      }
    });

    document.getElementById('f-sfx').addEventListener('input', (e) => {
      ep.audio.sfxNotes = e.target.value;
      saveState();
    });

    document.getElementById('input-audio').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      media.narrationUrl = URL.createObjectURL(file);
      ep.audio.filename = file.name;
      ep.tasks.narrationReady = true;
      saveState();
      showToast(`${file.name} 불러오기 완료`);
      renderAll();
    });

    bindTaskCheckboxes(container, ep);
  }

  function renderExportStage(container, ep) {
    const media = getMedia(ep.id);
    const aspect = state.settings.aspect || '16:9';
    const showAvatar = state.settings.showAvatar !== false;
    const useRealClips = state.settings.useRealClips !== false;
    const sfxEnabled = state.settings.sfxEnabled !== false;
    const isLandscape = aspect === '16:9';
    const totalSec = ep.scenes.reduce((acc, s) => acc + Number(s.durationSec || 0), 0);

    container.innerHTML = `
      ${renderIOBanner('export')}

      <div class="stage-toolbar">
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          <div class="toggle-group" role="group" aria-label="화면 비율">
            <button class="toggle-pill ${isLandscape ? 'active-orange' : ''}" id="btn-aspect-16x9">📺 16:9 MAT STORY 롱폼</button>
            <button class="toggle-pill ${!isLandscape ? 'active' : ''}" id="btn-aspect-9x16">📱 9:16 유튜브 쇼츠</button>
          </div>

          <button class="toggle-pill ${showAvatar ? 'active-orange' : ''}" id="btn-toggle-avatar" style="border:1px solid var(--border-strong);">
            ${showAvatar ? '🧑‍💼 만두귀 대리 ON' : '🧑‍💼 만두귀 대리 OFF'}
          </button>

          <button class="toggle-pill ${!useRealClips ? 'active' : ''}" id="btn-toggle-source" style="border:1px solid var(--border-strong);">
            ${useRealClips ? '🎬 실제 클립 + 3D 자동 혼합' : '🎮 내장 3D 전술 엔진 전용'}
          </button>

          <button class="toggle-pill ${sfxEnabled ? 'active' : ''}" id="btn-toggle-sfx" style="border:1px solid var(--border-strong);">
            ${sfxEnabled ? '🔊 효과음 ON' : '🔇 효과음 OFF'}
          </button>
        </div>

        <button class="btn btn-orange" id="btn-record-full">⏺ 완성 영상 바로 녹화 · 다운로드 (${totalSec}초)</button>
      </div>

      <div class="preview-layout ${isLandscape ? 'landscape' : ''}">
        <div>
          <div class="stage-canvas-frame ${isLandscape ? 'aspect-16x9' : 'aspect-9x16'}">
            <canvas id="export-3d-canvas"></canvas>
          </div>

          ${media.narrationUrl ? `<audio id="export-narration-audio" src="${media.narrationUrl}" style="display:none;"></audio>` : ''}

          <div class="btn-row" style="justify-content:center; margin-top:12px;">
            <button class="btn btn-coral btn-sm" id="btn-toggle-play">${isPlayingPreview ? '⏸ 일시정지' : '▶ 5비트 연속 재생'}</button>
            <button class="btn btn-sm" id="btn-step-next">다음 비트 →</button>
            <span id="record-progress-label" style="font-size:12px; color:#67e8f9; align-self:center; margin-left:6px;"></span>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:16px;">
          <div class="card">
            <div class="card-header">
              <div>
                <h2 class="card-title">05 · ${isLandscape ? '16:9 MAT STORY 롱폼 복기' : '9:16 쇼츠'} 미리보기 & 내보내기 킷</h2>
                <p class="card-desc">비트를 클릭해 3D 공격자/방어자/반격 POV와 만두귀 대리 리액션을 확인하고, 상단 버튼으로 완성 영상을 바로 저장하거나 FFmpeg 킷을 내려받으세요.</p>
              </div>
            </div>

            <div class="timeline-strip">
              ${ep.scenes
                .map(
                  (s, idx) => `
                <button class="timeline-seg ${idx === previewIndex ? 'active' : ''}" data-preview-idx="${idx}">
                  <div>0${idx + 1} · ${s.durationSec}s</div>
                  <div style="font-size:10px; opacity:0.85;">${escapeHtml(BRANCH_LABEL[s.branch] || s.branch)}</div>
                </button>
              `
                )
                .join('')}
            </div>

            <div class="btn-row" style="margin-top:16px;">
              <button class="btn btn-primary" id="btn-dl-sh">⬇ FFmpeg 합본 스크립트 (${aspect} .sh)</button>
              <button class="btn btn-cyan" id="btn-dl-yt">⬇ 유튜브 업로드 킷 (.md)</button>
              <button class="btn" id="btn-dl-json">⬇ 에피소드 명세 (.json)</button>
            </div>
          </div>

          <div class="card">
            <h3 class="card-title" style="margin-bottom:10px;">최종 완료 체크</h3>
            <div class="checklist">
              <label class="check-row ${ep.tasks.exported ? 'checked' : ''}">
                <input type="checkbox" data-task="exported" ${ep.tasks.exported ? 'checked' : ''} />
                <span class="check-text">${aspect} MAT STORY 3D What-If + 만두귀 대리 최종 영상 준비 완료</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('export-3d-canvas');
    const audioEl = document.getElementById('export-narration-audio');
    if (canvas && window.MatStory3DEngine) {
      activeEngine = new window.MatStory3DEngine(canvas, { aspect, showAvatar, useRealClips });
      activeEngine.setConfig({ sfxEnabled });
      activeEngine.setEpisode(ep, media);
      if (audioEl) activeEngine.attachAudioElement(audioEl);

      if (isPlayingPreview) {
        activeEngine.beatIndex = previewIndex;
        activeEngine.startLoop((newIdx) => {
          previewIndex = newIdx;
          container.querySelectorAll('[data-preview-idx]').forEach((b) => {
            b.classList.toggle('active', Number(b.dataset.previewIdx) === previewIndex);
          });
        });
      } else {
        activeEngine.renderStaticBeat(previewIndex, previewIndex === 0 ? 0.55 : (previewIndex === 2 ? 0.85 : 0.52));
        setTimeout(() => {
          if (activeEngine && !activeEngine.isPlaying) {
            activeEngine.renderStaticBeat(previewIndex, previewIndex === 0 ? 0.55 : (previewIndex === 2 ? 0.85 : 0.52));
          }
        }, 280);
      }
    }

    document.getElementById('btn-aspect-16x9').addEventListener('click', () => {
      if (state.settings.aspect === '16:9') return;
      state.settings.aspect = '16:9';
      saveState();
      renderStage();
    });
    document.getElementById('btn-aspect-9x16').addEventListener('click', () => {
      if (state.settings.aspect === '9:16') return;
      state.settings.aspect = '9:16';
      saveState();
      renderStage();
    });
    document.getElementById('btn-toggle-avatar').addEventListener('click', () => {
      state.settings.showAvatar = !showAvatar;
      saveState();
      renderStage();
    });
    document.getElementById('btn-toggle-source').addEventListener('click', () => {
      state.settings.useRealClips = !useRealClips;
      saveState();
      renderStage();
    });
    document.getElementById('btn-toggle-sfx').addEventListener('click', () => {
      state.settings.sfxEnabled = !sfxEnabled;
      saveState();
      renderStage();
    });

    container.querySelectorAll('[data-preview-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopPreview();
        previewIndex = Number(btn.dataset.previewIdx);
        container.querySelectorAll('[data-preview-idx]').forEach((b) => {
          b.classList.toggle('active', Number(b.dataset.previewIdx) === previewIndex);
        });
        const playBtn = document.getElementById('btn-toggle-play');
        if (playBtn) playBtn.textContent = '▶ 5비트 연속 재생';
        if (activeEngine) {
          activeEngine.renderStaticBeat(previewIndex, previewIndex === 0 ? 0.55 : (previewIndex === 2 ? 0.85 : 0.52));
        }
      });
    });

    document.getElementById('btn-step-next').addEventListener('click', () => {
      stopPreview();
      previewIndex = (previewIndex + 1) % ep.scenes.length;
      container.querySelectorAll('[data-preview-idx]').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.previewIdx) === previewIndex);
      });
      const playBtn = document.getElementById('btn-toggle-play');
      if (playBtn) playBtn.textContent = '▶ 5비트 연속 재생';
      if (activeEngine) {
        activeEngine.renderStaticBeat(previewIndex, previewIndex === 0 ? 0.55 : (previewIndex === 2 ? 0.85 : 0.52));
      }
    });

    document.getElementById('btn-toggle-play').addEventListener('click', () => {
      const playBtn = document.getElementById('btn-toggle-play');
      if (isPlayingPreview) {
        stopPreview();
        if (audioEl) audioEl.pause();
        if (playBtn) playBtn.textContent = '▶ 5비트 연속 재생';
      } else {
        isPlayingPreview = true;
        if (playBtn) playBtn.textContent = '⏸ 일시정지';
        if (audioEl) { audioEl.currentTime = 0; audioEl.play().catch(() => {}); }
        if (activeEngine) {
          activeEngine.beatIndex = previewIndex;
          activeEngine.beatTime = 0;
          activeEngine.startLoop((newIdx) => {
            previewIndex = newIdx;
            container.querySelectorAll('[data-preview-idx]').forEach((b) => {
              b.classList.toggle('active', Number(b.dataset.previewIdx) === previewIndex);
            });
          });
        }
      }
    });

    const recBtn = document.getElementById('btn-record-full');
    const progLabel = document.getElementById('record-progress-label');
    recBtn.addEventListener('click', async () => {
      if (isRecordingVideo || !activeEngine) return;
      isRecordingVideo = true;
      recBtn.disabled = true;
      recBtn.textContent = '⏺ 3D + 만두귀 영상 녹화 중...';
      if (audioEl) { audioEl.currentTime = 0; audioEl.play().catch(() => {}); }
      try {
        const res = await activeEngine.recordVideo({
          singleBeatIdx: null,
          onProgress: (p, curIdx) => {
            if (progLabel) progLabel.textContent = `녹화 진행 ${Math.round(p * 100)}% (비트 0${curIdx + 1}/05)`;
            container.querySelectorAll('[data-preview-idx]').forEach((b) => {
              b.classList.toggle('active', Number(b.dataset.previewIdx) === curIdx);
            });
          }
        });
        if (audioEl) audioEl.pause();
        media.finalVideoUrl = res.url;
        media.finalVideoExt = res.ext;
        const a = document.createElement('a');
        a.href = res.url;
        a.download = `MATSTORY_${ep.id}_${aspect.replace(':', 'x')}.${res.ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        ep.tasks.exported = true;
        saveState();
        showToast(`완성 영상 다운로드 완료! (MATSTORY_${ep.id}_${aspect.replace(':', 'x')}.${res.ext})`);
      } catch (err) {
        showToast(err.message || '녹화 중 오류가 발생했습니다.');
      } finally {
        isRecordingVideo = false;
        recBtn.disabled = false;
        recBtn.textContent = `⏺ 완성 영상 바로 녹화 · 다운로드 (${totalSec}초)`;
        if (progLabel) progLabel.textContent = '';
      }
    });

    document.getElementById('btn-dl-sh').addEventListener('click', () => {
      downloadFile(`assemble_whatif_${ep.id}_${aspect.replace(':', 'x')}.sh`, buildStitcher(ep));
      showToast('FFmpeg 자동 합본 스크립트를 내려받았습니다!');
    });
    document.getElementById('btn-dl-yt').addEventListener('click', () => {
      downloadFile(`youtube_whatif_kit_${ep.id}.md`, buildYtKit(ep));
      showToast('유튜브 업로드 킷(.md)을 내려받았습니다!');
    });
    document.getElementById('btn-dl-json').addEventListener('click', () => {
      downloadFile(`${ep.id}_whatif_spec.json`, JSON.stringify(ep, null, 2));
      showToast('에피소드 명세(.json)를 내려받았습니다!');
    });

    bindTaskCheckboxes(container, ep);
  }

  function stopPreview() {
    isPlayingPreview = false;
    clearTimeout(previewTimer);
    previewTimer = null;
    if (activeEngine) activeEngine.stopLoop();
  }

  function bindTaskCheckboxes(container, ep) {
    container.querySelectorAll('input[data-task]').forEach((cb) => {
      cb.addEventListener('change', (e) => {
        ep.tasks[e.target.dataset.task] = e.target.checked;
        saveState();
        renderTopbar();
        renderSidebar();
        e.target.closest('.check-row')?.classList.toggle('checked', e.target.checked);
      });
    });
  }

  function downloadFile(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function buildStitcher(ep) {
    const is16x9 = (state.settings.aspect || '16:9') === '16:9';
    const W = is16x9 ? 1920 : 1080;
    const H = is16x9 ? 1080 : 1920;
    const tag = is16x9 ? '16x9' : '9x16';
    return `#!/usr/bin/env bash
# MAT STORY × 3D 레슬링 What-If 제작 OS 자동 생성 (${ep.code} — ${ep.title} · ${W}x${H})
set -euo pipefail
FFMPEG="\${FFMPEG:-ffmpeg}"

for f in source_clip.mp4 pov_attacker_3d.mp4 pov_defender_fail.mp4 whatif_counter_3d.mp4; do
  [[ -f "$f" ]] || { echo "필수 클립이 없습니다: $f"; exit 1; }
done

"$FFMPEG" -y \\
  -i source_clip.mp4 -i pov_attacker_3d.mp4 -i pov_defender_fail.mp4 -i whatif_counter_3d.mp4 \\
  -filter_complex "\\
    [0:v]trim=0:${ep.scenes[0].durationSec},setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v0];\\
    [1:v]trim=0:${ep.scenes[1].durationSec},setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v1];\\
    [2:v]trim=0:${ep.scenes[2].durationSec},setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v2];\\
    [3:v]trim=0:${ep.scenes[3].durationSec},setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v3];\\
    [0:v]trim=0:${ep.scenes[4].durationSec},setpts=PTS-STARTPTS,scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30[v4];\\
    [v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[vout]" \\
  -map "[vout]" -c:v libx264 -pix_fmt yuv420p -crf 18 -r 30 "FINAL_MATSTORY_${ep.id}_${tag}.mp4"
echo "완료 -> FINAL_MATSTORY_${ep.id}_${tag}.mp4"
`;
  }

  function buildYtKit(ep) {
    return `# 3D 레슬링 What-If — ${ep.code}: ${ep.title}

## 유튜브 제목
3D 레슬링 What If: ${ep.whatIfQuestion} #레슬링 #쇼츠

## 설명란
- 경기: ${ep.event} (${ep.startTime}–${ep.endTime})
- 실제 결과(REALITY): ${ep.realOutcome}
- 가상 반격(WHAT IF): ${ep.altOutcome}
- 원본 경기 링크: ${ep.youtubeUrl}

#레슬링 #3D레슬링 #whatif #올림픽레슬링 #핸드파이팅 #shorts

## 5비트 대본 구성
${ep.scenes.map((s) => `- **${s.code} (${s.durationSec}초)** | ${s.headline} — ${s.narration}`).join('\n')}
`;
  }

  function renderAll() {
    renderSidebar();
    renderTopbar();
    renderStage();
  }

  document.getElementById('btn-new-episode').addEventListener('click', () => {
    stopPreview();
    const ep = createBlankEpisode(state.episodes.length + 1);
    state.episodes.push(ep);
    state.activeEpisodeId = ep.id;
    state.activeStage = 'setup';
    saveState();
    showToast(`${ep.code} 생성 완료`);
    renderAll();
  });

  document.getElementById('btn-open-beatchain')?.addEventListener('click', () => {
    stopPreview();
    state.activeStage = 'beatchain';
    saveState();
    renderAll();
  });

  document.getElementById('btn-open-deliverables')?.addEventListener('click', () => {
    stopPreview();
    state.activeStage = 'deliverables';
    saveState();
    renderAll();
  });

  document.getElementById('btn-prev-stage').addEventListener('click', () => {
    stopPreview();
    const topFlow = document.getElementById('btn-topbar-flow');
    if (topFlow && state.settings.flowProjectUrl) topFlow.href = state.settings.flowProjectUrl;

    const idx = STAGES.findIndex((s) => s.id === state.activeStage);
    if (idx > 0) { state.activeStage = STAGES[idx - 1].id; saveState(); renderAll(); }
  });

  document.getElementById('btn-next-stage').addEventListener('click', () => {
    stopPreview();
    const topFlow = document.getElementById('btn-topbar-flow');
    if (topFlow && state.settings.flowProjectUrl) topFlow.href = state.settings.flowProjectUrl;

    const idx = STAGES.findIndex((s) => s.id === state.activeStage);
    if (idx < STAGES.length - 1) {
      state.activeStage = STAGES[idx + 1].id;
      saveState();
      renderAll();
    } else {
      getActiveEpisode().tasks.exported = true;
      saveState();
      showToast('에피소드 최종 완료로 표시했습니다!');
      renderAll();
    }
  });

  const modal = document.getElementById('settings-modal');
  document.getElementById('btn-open-settings').addEventListener('click', () => {
    document.getElementById('setting-mode').value = state.settings.mode;
    document.getElementById('setting-gemini-key').value = state.settings.geminiKey || '';
    document.getElementById('setting-flow-url').value = state.settings.flowProjectUrl || 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d';
    document.getElementById('setting-default-lang').value = state.settings.defaultLang || 'ko';
    modal.classList.add('open');
  });
  document.getElementById('btn-close-settings').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

  document.getElementById('btn-save-settings').addEventListener('click', () => {
    state.settings.mode = document.getElementById('setting-mode').value;
    state.settings.geminiKey = document.getElementById('setting-gemini-key').value.trim();
    state.settings.flowProjectUrl = document.getElementById('setting-flow-url').value.trim() || 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d';
    state.settings.defaultLang = document.getElementById('setting-default-lang').value;
    saveState();
    modal.classList.remove('open');
    showToast('설정이 저장되었습니다');
    renderTopbar();
  });

  function resetAllWork() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('wrestling_coach_studio_v2');
    localStorage.removeItem('wrestling_ep02_beatchain_v2');
    localStorage.removeItem('wrestling_pov_bridge_v1');
    Object.keys(mediaStore).forEach((k) => delete mediaStore[k]);
    window.WhatIfCoachStudio?.resetCoachStudio?.();
    const fresh = createStarterEpisodes();
    state.episodes = fresh;
    state.activeEpisodeId = fresh[0].id;
    state.activeStage = 'coach';
    saveState();
    showToast('모든 작업본을 초기화했습니다. 새 작업을 시작하세요!');
    renderAll();
  }

  document.getElementById('btn-clear-all')?.addEventListener('click', resetAllWork);

  document.getElementById('btn-reset-demo').addEventListener('click', () => {
    modal.classList.remove('open');
    resetAllWork();
  });

  document.getElementById('btn-export-json').addEventListener('click', () => {
    downloadFile('3d-wrestling-what-if-backup.json', JSON.stringify(state, null, 2));
    showToast('JSON 백업 파일을 내려받았습니다');
  });

  document.getElementById('input-import-json').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed && Array.isArray(parsed.episodes)) {
          state = parsed;
          saveState();
          showToast('백업 파일을 불러왔습니다!');
          renderAll();
        }
      } catch (_) { showToast('올바른 JSON 파일이 아닙니다'); }
    };
    reader.readAsText(file);
  });

  renderAll();
  probeStarterClip();
})();
