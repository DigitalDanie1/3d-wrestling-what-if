(() => {
  const sfxCache = {};
  const snapshotCache = {};

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatSrtTime(totalSec) {
    const msTotal = Math.max(0, Math.round(totalSec * 1000));
    const hrs = Math.floor(msTotal / 3600000);
    const mins = Math.floor((msTotal % 3600000) / 60000);
    const secs = Math.floor((msTotal % 60000) / 1000);
    const ms = msTotal % 1000;
    const pad = (n, w = 2) => String(n).padStart(w, '0');
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)},${pad(ms, 3)}`;
  }

  function buildStep1BriefMd(ep) {
    return `# [1단계 결과물] 에피소드 기획 & What-If 분기 명세서

- **에피소드 코드**: ${ep.code}
- **제목**: ${ep.title}
- **대회 / 출처**: ${ep.event || '-'}
- **핵심 구간**: ${ep.startTime || '00:00'} ~ ${ep.endTime || '00:10'}
- **원본 유튜브 URL**: ${ep.youtubeUrl || '(미입력)'}

## 출전 선수 설정
- **공격자**: ${ep.attackerName} (${ep.attackerSinglet})
- **수비자**: ${ep.defenderName} (${ep.defenderSinglet})

## 핵심 분기 (REALITY vs WHAT IF)
- **What-If 후킹 질문**: ${ep.whatIfQuestion}
- **실제 결과 (REALITY)**: ${ep.realOutcome}
- **가상 반격 (WHAT IF)**: ${ep.altOutcome}
`;
  }

  function buildStep2StoryboardMd(ep) {
    const totalSec = ep.scenes.reduce((acc, s) => acc + Number(s.durationSec || 0), 0);
    let cursor = 0;
    const rows = ep.scenes.map((s, idx) => {
      const start = cursor;
      const dur = Number(s.durationSec || 5);
      cursor += dur;
      return `### Beat 0${idx + 1} · ${s.code} (${start}s ~ ${cursor}s / ${dur}초)
- **분기**: ${s.branch.toUpperCase()}
- **연결 클립**: \`${s.source}\`
- **화면 자막 헤드라인**: ${s.headline}
- **나레이션 대사**: ${s.narration}`;
    });
    return `# [2단계 결과물] 5비트 스토리보드 & 대본 (${ep.code} · 총 ${totalSec}초)

${rows.join('\n\n')}
`;
  }

  function buildStep2Srt(ep) {
    let cursor = 0;
    return ep.scenes
      .map((s, idx) => {
        const start = cursor;
        const dur = Math.max(1, Number(s.durationSec || 5));
        cursor += dur;
        return `${idx + 1}\n${formatSrtTime(start)} --> ${formatSrtTime(cursor)}\n${s.headline}\n${s.narration}`;
      })
      .join('\n\n') + '\n';
  }

  function buildStep3PromptsTxt(ep) {
    const keys = [
      { key: 'attacker_pov', label: 'SCENE 02 · 공격자 3D 1인칭 시점 (현실)' },
      { key: 'defender_fail', label: 'SCENE 03 · 수비자 실패 3D 시점 (현실)' },
      { key: 'whatif_branch', label: 'SCENE 04 · WHAT-IF 반격 3D 분기 (가상)' }
    ];
    return keys
      .map(({ key, label }) => {
        const r = ep.renders[key];
        return `============================================================
${label}
파일명: ${r.filename}
카메라 구도: ${r.cameraStyle}
연출 의도: ${r.why}
------------------------------------------------------------
[English I2V Prompt]
[${r.cameraStyle}] ${r.i2vPrompt}`;
      })
      .join('\n\n') + '\n';
  }

  function buildStep4NarrationTxt(ep) {
    const totalSec = ep.scenes.reduce((acc, s) => acc + Number(s.durationSec || 0), 0);
    const lines = ep.scenes.map((s) => `[${s.code} · ${s.durationSec}초]\n${s.narration}`).join('\n\n');
    return `# [4단계 결과물] 통합 나레이션 대본 & SFX 큐시트 (${ep.code} · 총 ${totalSec}초)
추천 보이스: ${ep.audio.voice || '한국어 내레이터'}
오디오 파일명: ${ep.audio.filename || 'narration.wav'}

------------------------------------------------------------
[통합 나레이션 대본 — TTS / 녹음용]
------------------------------------------------------------
${lines}

------------------------------------------------------------
[효과음(SFX) 믹싱 큐시트]
------------------------------------------------------------
${ep.audio.sfxNotes || '0.8초 정지 임팩트 + VHS 리와인드 + WHAT-IF 시안 쉬머'}
`;
  }

  // Pure JS 16-bit PCM WAV encoder for built-in downloadable SFX pack
  function encodeWavFromSamples(samples, sampleRate = 44100) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, samples.length * 2, true);
    let offset = 44;
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
    return new Blob([buffer], { type: 'audio/wav' });
  }

  function getSfxPack() {
    if (sfxCache.pack) return sfxCache.pack;
    const sr = 44100;

    // 1. Sub-bass impact (1.2s)
    const impactLen = Math.floor(sr * 1.2);
    const impact = new Float32Array(impactLen);
    let phase = 0;
    for (let i = 0; i < impactLen; i++) {
      const t = i / sr;
      const freq = 140 * Math.exp(-t * 6.5) + 38;
      phase += (2 * Math.PI * freq) / sr;
      const env = Math.exp(-t * 3.8) * Math.min(1, t / 0.008);
      const click = t < 0.03 ? (Math.random() * 2 - 1) * (1 - t / 0.03) * 0.35 : 0;
      impact[i] = Math.sin(phase) * env * 0.85 + click;
    }

    // 2. VHS rewind glitch (0.9s)
    const rewindLen = Math.floor(sr * 0.9);
    const rewind = new Float32Array(rewindLen);
    let rPhase = 0;
    for (let i = 0; i < rewindLen; i++) {
      const t = i / sr;
      const freq = 260 + t * 1450 + Math.sin(t * 70) * 180;
      rPhase += (2 * Math.PI * freq) / sr;
      const gate = Math.sin(t * 95) > -0.25 ? 1 : 0.2;
      const env = Math.sin((Math.PI * t) / 0.9) * gate;
      const grit = (Math.random() * 2 - 1) * 0.14 * env;
      rewind[i] = (Math.sin(rPhase) * 0.45 + Math.sin(rPhase * 2.02) * 0.2) * env + grit;
    }

    // 3. What-If cyan shimmer (1.4s)
    const shimmerLen = Math.floor(sr * 1.4);
    const shimmer = new Float32Array(shimmerLen);
    const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    for (let i = 0; i < shimmerLen; i++) {
      const t = i / sr;
      const env = Math.min(1, t / 0.12) * Math.exp(-Math.max(0, t - 0.15) * 2.4);
      let v = 0;
      for (let fIdx = 0; fIdx < freqs.length; fIdx++) {
        const f = freqs[fIdx] * (1 + 0.015 * Math.sin(t * (4 + fIdx)));
        v += Math.sin(2 * Math.PI * f * t) / freqs.length;
      }
      shimmer[i] = v * env * 0.7;
    }

    sfxCache.pack = [
      {
        id: 'sfx_impact',
        filename: 'sfx_01_sub_impact.wav',
        title: '0.8초 정지 임팩트 (서브베이스)',
        desc: '실제 경기에서 승부가 갈리는 결정적 순간을 멈출 때 넣는 묵직한 저음 타격음입니다.',
        url: URL.createObjectURL(encodeWavFromSamples(impact, sr))
      },
      {
        id: 'sfx_rewind',
        filename: 'sfx_02_vhs_rewind.wav',
        title: 'VHS 리와인드 글리치',
        desc: '현실(REALITY)에서 0.8초 전 WHAT-IF 분기점으로 시간을 되감을 때 쓰는 전환음입니다.',
        url: URL.createObjectURL(encodeWavFromSamples(rewind, sr))
      },
      {
        id: 'sfx_shimmer',
        filename: 'sfx_03_whatif_shimmer.wav',
        title: 'WHAT-IF 분기 시안 쉬머',
        desc: '가상 반격 시나리오가 성공하는 순간 화면이 밝아지며 들어가는 상승 효과음입니다.',
        url: URL.createObjectURL(encodeWavFromSamples(shimmer, sr))
      }
    ];
    return sfxCache.pack;
  }

  function getSnapshotCacheKey(ep) {
    return `${ep.id}|${ep.attackerSinglet}|${ep.defenderSinglet}|${ep.scenes.map((s) => s.headline).join('|')}`;
  }

  function ensurePovSnapshots(ep, media) {
    const cacheKey = getSnapshotCacheKey(ep);
    if (snapshotCache[cacheKey]) return snapshotCache[cacheKey];
    if (!window.MatStory3DEngine) return {};

    try {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 360;
      const engine = new window.MatStory3DEngine(canvas, {
        aspect: '16:9',
        showAvatar: false,
        useRealClips: false
      });
      engine.setConfig({ sfxEnabled: false });
      engine.setEpisode(ep, media);

      const snaps = {};
      const targets = [
        { key: 'attacker_pov', beatIdx: 1, frac: 0.52 },
        { key: 'defender_fail', beatIdx: 2, frac: 0.72 },
        { key: 'whatif_branch', beatIdx: 3, frac: 0.56 }
      ];
      targets.forEach(({ key, beatIdx, frac }) => {
        engine.renderStaticBeat(beatIdx, frac);
        snaps[key] = canvas.toDataURL('image/png');
      });
      engine.dispose();
      snapshotCache[cacheKey] = snaps;
      return snaps;
    } catch (_) {
      return {};
    }
  }

  function triggerUrlDownload(url, filename) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function triggerTextDownload(filename, content) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerUrlDownload(url, filename);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const AVATAR_PACK = [
    { file: '01_idle.png', label: '기본 대기 (Idle)', desc: '해설석 기본 대기 표정' },
    { file: '02_talk.png', label: '해설 말하기 (Talk)', desc: '나레이션 진행 시 입모양' },
    { file: '03_blink.png', label: '눈 깜빡임 (Blink)', desc: '자연스러운 눈 깜빡임 프레임' },
    { file: '04_talk_blink.png', label: '말하며 깜빡임', desc: '해설 중 눈 깜빡임 프레임' },
    { file: '05_glasses_flash.png', label: '안경 번쩍 (핵심 분석)', desc: 'WHAT-IF 핵심 분기 강조 시 표정' },
    { file: '06_shock.png', label: '충격 반응 (Shock)', desc: '실제 경기 결정적 실수 순간 표정' }
  ];

  // Build HTML for one stage's deliverable cards
  function buildStageCardsHtml(stageId, ep, media, ctx) {
    const aspect = ctx.aspect || '16:9';
    const snaps = stageId === 'render' ? ensurePovSnapshots(ep, media) : {};

    if (stageId === 'setup') {
      const briefMd = buildStep1BriefMd(ep);
      const hasClip = Boolean(media.sourceClipUrl);
      return `
        <div class="deliv-grid">
          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type video">MP4 영상</span>
                <span class="deliv-status ${hasClip ? 'ready' : 'pending'}">${hasClip ? '✓ 바로 다운로드 가능' : '업로드 필요'}</span>
              </div>
              <div class="deliv-filename">source_clip.mp4</div>
            </div>
            <h4 class="deliv-title">원본 경기 핵심 구간 클립</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 실제 경기에서 승부가 갈린 5~10초 핵심 구간 영상입니다. 최종 합본 영상의 <strong>01번 도입부(훅)</strong>와 <strong>05번 리플레이</strong>에 그대로 들어갑니다.
            </div>
            <div class="deliv-preview media">
              ${
                hasClip
                  ? `<video src="${media.sourceClipUrl}" controls playsinline preload="metadata"></video>`
                  : `<div class="deliv-empty">아직 이 에피소드에 연결된 원본 영상이 없습니다.<br/><span>WHAT IF #01 에피소드에는 샘플 <code>source_clip.mp4</code>가 기본 탑재되어 있습니다.</span></div>`
              }
            </div>
            <div class="deliv-actions">
              ${
                hasClip
                  ? `<button class="btn btn-sm btn-primary" data-dl-url="${esc(media.sourceClipUrl)}" data-dl-name="${ep.id}_source_clip.mp4">⬇ MP4 다운로드</button>`
                  : `<button class="btn btn-sm" data-goto-stage="setup">📂 1단계에서 영상 넣기</button>`
              }
            </div>
          </div>

          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type doc">MD 기획서</span>
                <span class="deliv-status ready">✓ 바로 다운로드 가능</span>
              </div>
              <div class="deliv-filename">step01_brief_${ep.id}.md</div>
            </div>
            <h4 class="deliv-title">에피소드 기획 & What-If 분기 명세서</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 경기 정보, 공격·수비 선수, 실제 결과(REALITY)와 가상 반격(WHAT IF)을 한 장에 정리한 기획서입니다. 2단계 대본과 3단계 3D 프롬프트의 기준 문서가 됩니다.
            </div>
            <pre class="deliv-preview code">${esc(briefMd)}</pre>
            <div class="deliv-actions">
              <button class="btn btn-sm btn-primary" data-dl-gen="step1_brief">⬇ 기획서 (.md) 다운로드</button>
              <button class="btn btn-sm" data-copy-gen="step1_brief">📋 내용 복사</button>
            </div>
          </div>
        </div>
      `;
    }

    if (stageId === 'script') {
      const sbMd = buildStep2StoryboardMd(ep);
      const srtText = buildStep2Srt(ep);
      return `
        <div class="deliv-grid">
          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type doc">MD 스토리보드</span>
                <span class="deliv-status ready">✓ 바로 다운로드 가능</span>
              </div>
              <div class="deliv-filename">step02_storyboard_${ep.id}.md</div>
            </div>
            <h4 class="deliv-title">5비트 스토리보드 & 나레이션 대본</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 1번(도입 훅)부터 5번(리플레이)까지 각 장면의 초 단위 길이, 화면 자막 헤드라인, 나레이션 대사를 순서대로 정리한 촬영·편집 대본입니다.
            </div>
            <pre class="deliv-preview code">${esc(sbMd)}</pre>
            <div class="deliv-actions">
              <button class="btn btn-sm btn-primary" data-dl-gen="step2_storyboard">⬇ 스토리보드 (.md) 다운로드</button>
              <button class="btn btn-sm" data-copy-gen="step2_storyboard">📋 대본 복사</button>
            </div>
          </div>

          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type sub">SRT 자막 파일</span>
                <span class="deliv-status ready">✓ 바로 다운로드 가능</span>
              </div>
              <div class="deliv-filename">step02_subtitles_${ep.id}.srt</div>
            </div>
            <h4 class="deliv-title">타임코드 자막 파일 (.srt)</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 5개 비트의 초 길이에 맞춰 타임코드(<code>00:00:00,000</code>)가 자동 계산된 표준 자막 파일입니다. <strong>CapCut·Premiere Pro·유튜브</strong>에 그대로 불러오면 자막이 자동 배치됩니다.
            </div>
            <pre class="deliv-preview code">${esc(srtText)}</pre>
            <div class="deliv-actions">
              <button class="btn btn-sm btn-primary" data-dl-gen="step2_srt">⬇ 자막 (.srt) 다운로드</button>
              <button class="btn btn-sm" data-copy-gen="step2_srt">📋 SRT 복사</button>
            </div>
          </div>
        </div>
      `;
    }

    if (stageId === 'render') {
      const povItems = [
        { key: 'attacker_pov', beatIdx: 1, slot: 'attacker_povVideoUrl', task: 'attackerVideoReady', tag: '현실 · 공격자 시선' },
        { key: 'defender_fail', beatIdx: 2, slot: 'defender_failVideoUrl', task: 'defenderVideoReady', tag: '현실 · 수비자 시선' },
        { key: 'whatif_branch', beatIdx: 3, slot: 'whatif_branchVideoUrl', task: 'whatIfVideoReady', tag: 'WHAT IF · 가상 반격' }
      ];
      const promptsTxt = buildStep3PromptsTxt(ep);

      const povCards = povItems
        .map(({ key, beatIdx, slot, tag }) => {
          const r = ep.renders[key];
          const vidUrl = media[slot];
          const snapUrl = snaps[key] || '';
          const baseName = r.filename.replace(/\.mp4$/i, '');
          return `
            <div class="deliv-card">
              <div class="deliv-head">
                <div class="deliv-badges">
                  <span class="deliv-type ${key === 'whatif_branch' ? 'cyan' : 'video'}">${vidUrl ? '3D 영상 준비됨' : '3D 키프레임 · 녹화 가능'}</span>
                  <span class="deliv-status ready">${esc(tag)}</span>
                </div>
                <div class="deliv-filename">${esc(r.filename)}</div>
              </div>
              <h4 class="deliv-title">${esc(r.title)}</h4>
              <div class="deliv-explain">
                <strong>이게 뭔가요?</strong> ${esc(r.why)} ${vidUrl ? '업로드/생성된 3D 영상을 바로 재생하고 내려받을 수 있습니다.' : '내장 3D 엔진으로 캡처한 시점 이미지(.png)를 바로 다운받거나, 클릭 한 번으로 이 시점의 3D 영상(.webm)을 녹화해 내려받을 수 있습니다.'}
              </div>
              <div class="deliv-preview media">
                ${
                  vidUrl
                    ? `<video src="${vidUrl}" controls loop muted playsinline></video>`
                    : snapUrl
                      ? `<img src="${snapUrl}" alt="${esc(r.title)} 3D 프리뷰" />`
                      : `<div class="deliv-empty">3D 엔진 프리뷰를 준비 중입니다.</div>`
                }
              </div>
              <div class="deliv-actions">
                ${
                  vidUrl
                    ? `<button class="btn btn-sm btn-primary" data-dl-url="${esc(vidUrl)}" data-dl-name="${ep.id}_${baseName}.webm">⬇ 3D 영상 다운로드</button>`
                    : `<button class="btn btn-sm btn-orange" data-rec-single-beat="${beatIdx}" data-rec-slot="${slot}" data-rec-filename="${ep.id}_${baseName}">🎬 3D 영상 녹화·다운로드</button>`
                }
                ${
                  snapUrl
                    ? `<button class="btn btn-sm" data-dl-url="${esc(snapUrl)}" data-dl-name="${ep.id}_${baseName}_keyframe.png">📷 키프레임 (.png)</button>`
                    : ''
                }
              </div>
            </div>
          `;
        })
        .join('');

      return `
        <div class="deliv-grid deliv-grid-3">${povCards}</div>
        <div class="deliv-card" style="margin-top:12px;">
          <div class="deliv-head">
            <div class="deliv-badges">
              <span class="deliv-type doc">TXT 프롬프트 3종</span>
              <span class="deliv-status ready">✓ 바로 다운로드 가능</span>
            </div>
            <div class="deliv-filename">step03_3d_prompts_${ep.id}.txt</div>
          </div>
          <h4 class="deliv-title">외부 AI 영상 툴용 영문 3D POV 프롬프트 합본</h4>
          <div class="deliv-explain">
            <strong>이게 뭔가요?</strong> Google Flow(Veo 3.1)·Dreamina·Kling·Higgsfield 같은 실사 AI 영상 툴에 그대로 붙여넣어 고화질 1인칭 레슬링 영상을 생성하기 위한 영문 프롬프트 3종 묶음입니다.
          </div>
          <pre class="deliv-preview code">${esc(promptsTxt)}</pre>
          <div class="deliv-actions">
            <button class="btn btn-sm btn-primary" data-dl-gen="step3_prompts">⬇ 프롬프트 (.txt) 다운로드</button>
            <button class="btn btn-sm" data-copy-gen="step3_prompts">📋 전체 프롬프트 복사</button>
          </div>
        </div>
      `;
    }

    if (stageId === 'audio') {
      const narrTxt = buildStep4NarrationTxt(ep);
      const hasAudio = Boolean(media.narrationUrl);
      const sfxPack = getSfxPack();
      return `
        <div class="deliv-grid">
          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type doc">TXT 나레이션+SFX</span>
                <span class="deliv-status ready">✓ 바로 다운로드 가능</span>
              </div>
              <div class="deliv-filename">step04_narration_sfx_${ep.id}.txt</div>
            </div>
            <h4 class="deliv-title">통합 나레이션 대본 & SFX 믹싱 큐시트</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 5개 비트의 대사를 한 번에 이어 붙인 녹음/TTS용 텍스트와 효과음 삽입 타이밍 메모입니다. ElevenLabs·클로바더빙 등에 바로 붙여넣어 음성을 뽑을 수 있습니다.
            </div>
            <pre class="deliv-preview code">${esc(narrTxt)}</pre>
            <div class="deliv-actions">
              <button class="btn btn-sm btn-primary" data-dl-gen="step4_narration">⬇ 대본+큐시트 (.txt) 다운로드</button>
              <button class="btn btn-sm" data-copy-gen="step4_narration">📋 복사</button>
            </div>
          </div>

          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type audio">WAV 오디오</span>
                <span class="deliv-status ${hasAudio ? 'ready' : 'pending'}">${hasAudio ? '✓ 바로 다운로드 가능' : '업로드 필요'}</span>
              </div>
              <div class="deliv-filename">${esc(ep.audio.filename || 'narration.wav')}</div>
            </div>
            <h4 class="deliv-title">보이스오버 나레이션 트랙</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 직접 녹음하거나 TTS로 생성해 올린 완성 보이스오버 파일입니다. 5단계 최종 영상 합본 시 배경 음성으로 함께 녹화됩니다.
            </div>
            <div class="deliv-preview audio-box">
              ${
                hasAudio
                  ? `<audio src="${media.narrationUrl}" controls></audio>`
                  : `<div class="deliv-empty">아직 업로드된 나레이션 음성이 없습니다.<br/><span>4단계에서 <code>.wav / .mp3</code> 파일을 올리면 여기서 바로 재생·다운로드됩니다.</span></div>`
              }
            </div>
            <div class="deliv-actions">
              ${
                hasAudio
                  ? `<button class="btn btn-sm btn-primary" data-dl-url="${esc(media.narrationUrl)}" data-dl-name="${esc(ep.audio.filename || 'narration.wav')}">⬇ 음성 파일 다운로드</button>`
                  : `<button class="btn btn-sm" data-goto-stage="audio">🎙 4단계에서 음성 올리기</button>`
              }
            </div>
          </div>
        </div>

        <div class="deliv-card" style="margin-top:12px;">
          <div class="deliv-head">
            <div class="deliv-badges">
              <span class="deliv-type audio">내장 WAV 효과음 3종</span>
              <span class="deliv-status ready">✓ 무료 · 바로 들어보고 다운로드</span>
            </div>
            <div class="deliv-filename">sfx_01 ~ 03 (.wav)</div>
          </div>
          <h4 class="deliv-title">What-If 전환 효과음(SFX) 3종 팩</h4>
          <div class="deliv-explain">
            <strong>이게 뭔가요?</strong> 브라우저에서 직접 합성한 고음질 무손실 <code>.wav</code> 효과음 3개입니다. 아래 플레이어로 바로 들어보고 편집 프로그램(CapCut·Premiere)에 넣을 파일만 골라 다운받으세요.
          </div>
          <div class="deliv-sfx-list">
            ${sfxPack
              .map(
                (sfx) => `
              <div class="deliv-sfx-row">
                <div class="deliv-sfx-info">
                  <div class="deliv-sfx-title">${esc(sfx.title)} <code>${esc(sfx.filename)}</code></div>
                  <div class="deliv-sfx-desc">${esc(sfx.desc)}</div>
                </div>
                <audio src="${sfx.url}" controls preload="metadata"></audio>
                <button class="btn btn-sm btn-primary" data-dl-url="${sfx.url}" data-dl-name="${sfx.filename}">⬇ WAV</button>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    if (stageId === 'export') {
      const shCode = ctx.buildStitcher(ep);
      const ytMd = ctx.buildYtKit(ep);
      const jsonStr = JSON.stringify(ep, null, 2);
      const hasFinal = Boolean(media.finalVideoUrl);
      const aspectTag = aspect.replace(':', 'x');

      return `
        <div class="deliv-grid">
          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type video">최종 완성 영상 (${aspect})</span>
                <span class="deliv-status ${hasFinal ? 'ready' : 'pending'}">${hasFinal ? '✓ 녹화 완료 · 다운로드 가능' : '5단계 원클릭 녹화'}</span>
              </div>
              <div class="deliv-filename">MATSTORY_${ep.id}_${aspectTag}.${media.finalVideoExt || 'webm'}</div>
            </div>
            <h4 class="deliv-title">5비트 최종 합본 영상 (3D POV + 만두귀 + 자막)</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 1~4단계의 실제 경기 클립, 3D 1인칭 POV 3종, 만두귀 대리 해설 아바타, 자막, 효과음을 하나로 합친 최종 업로드용 영상입니다.
            </div>
            <div class="deliv-preview media">
              ${
                hasFinal
                  ? `<video src="${media.finalVideoUrl}" controls playsinline></video>`
                  : `<div class="deliv-empty">아직 녹화된 최종 영상이 없습니다.<br/><span>아래 버튼을 눌러 5단계 미리보기에서 원클릭 녹화하면 여기에서 바로 재생·다운로드됩니다.</span></div>`
              }
            </div>
            <div class="deliv-actions">
              ${
                hasFinal
                  ? `<button class="btn btn-sm btn-primary" data-dl-url="${esc(media.finalVideoUrl)}" data-dl-name="MATSTORY_${ep.id}_${aspectTag}.${media.finalVideoExt || 'webm'}">⬇ 최종 영상 다운로드</button>`
                  : `<button class="btn btn-sm btn-orange" data-goto-stage="export">🎬 5단계에서 최종 영상 녹화하기</button>`
              }
            </div>
          </div>

          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type doc">MD 업로드 킷</span>
                <span class="deliv-status ready">✓ 바로 다운로드 가능</span>
              </div>
              <div class="deliv-filename">youtube_whatif_kit_${ep.id}.md</div>
            </div>
            <h4 class="deliv-title">유튜브 제목 · 설명란 · 해시태그 패키지</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 유튜브·쇼츠 업로드 화면에 그대로 복사해서 붙여넣을 수 있도록 정리된 제목, 설명, 해시태그, 5비트 타임라인 문서입니다.
            </div>
            <pre class="deliv-preview code">${esc(ytMd)}</pre>
            <div class="deliv-actions">
              <button class="btn btn-sm btn-primary" data-dl-gen="step5_yt">⬇ 업로드 킷 (.md) 다운로드</button>
              <button class="btn btn-sm" data-copy-gen="step5_yt">📋 복사</button>
            </div>
          </div>

          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type code">SH 자동화 스크립트</span>
                <span class="deliv-status ready">✓ 바로 다운로드 가능</span>
              </div>
              <div class="deliv-filename">assemble_whatif_${ep.id}_${aspectTag}.sh</div>
            </div>
            <h4 class="deliv-title">FFmpeg 고화질 MP4 자동 합본 스크립트</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 4개 MP4 클립(<code>source_clip</code> + 3D POV 3종)을 한 번에 ${aspect === '16:9' ? '1920×1080' : '1080×1920'} 30fps 고화질 MP4로 이어 붙여주는 터미널 실행 스크립트입니다.
            </div>
            <pre class="deliv-preview code">${esc(shCode)}</pre>
            <div class="deliv-actions">
              <button class="btn btn-sm btn-primary" data-dl-gen="step5_sh">⬇ 스크립트 (.sh) 다운로드</button>
              <button class="btn btn-sm" data-copy-gen="step5_sh">📋 코드 복사</button>
            </div>
          </div>

          <div class="deliv-card">
            <div class="deliv-head">
              <div class="deliv-badges">
                <span class="deliv-type json">JSON 원본 데이터</span>
                <span class="deliv-status ready">✓ 바로 다운로드 가능</span>
              </div>
              <div class="deliv-filename">${ep.id}_whatif_spec.json</div>
            </div>
            <h4 class="deliv-title">에피소드 전체 명세 데이터 (.json)</h4>
            <div class="deliv-explain">
              <strong>이게 뭔가요?</strong> 이 에피소드의 모든 설정, 5비트 대본, 3D 프롬프트, 오디오 정보를 담은 원본 JSON 파일입니다. 백업이나 외부 자동화 파이프라인 연동에 씁니다.
            </div>
            <pre class="deliv-preview code">${esc(jsonStr)}</pre>
            <div class="deliv-actions">
              <button class="btn btn-sm btn-primary" data-dl-gen="step5_json">⬇ 명세 (.json) 다운로드</button>
              <button class="btn btn-sm" data-copy-gen="step5_json">📋 JSON 복사</button>
            </div>
          </div>
        </div>
      `;
    }

    return '';
  }

  function bindDeliverableActions(root, ep, media, ctx) {
    const aspect = ctx.aspect || '16:9';
    const aspectTag = aspect.replace(':', 'x');

    const generators = {
      step1_brief: { name: `step01_brief_${ep.id}.md`, content: () => buildStep1BriefMd(ep) },
      step2_storyboard: { name: `step02_storyboard_${ep.id}.md`, content: () => buildStep2StoryboardMd(ep) },
      step2_srt: { name: `step02_subtitles_${ep.id}.srt`, content: () => buildStep2Srt(ep) },
      step3_prompts: { name: `step03_3d_prompts_${ep.id}.txt`, content: () => buildStep3PromptsTxt(ep) },
      step4_narration: { name: `step04_narration_sfx_${ep.id}.txt`, content: () => buildStep4NarrationTxt(ep) },
      step5_yt: { name: `youtube_whatif_kit_${ep.id}.md`, content: () => ctx.buildYtKit(ep) },
      step5_sh: { name: `assemble_whatif_${ep.id}_${aspectTag}.sh`, content: () => ctx.buildStitcher(ep) },
      step5_json: { name: `${ep.id}_whatif_spec.json`, content: () => JSON.stringify(ep, null, 2) }
    };

    root.querySelectorAll('[data-dl-gen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = generators[btn.dataset.dlGen];
        if (!g) return;
        triggerTextDownload(g.name, g.content());
        ctx.showToast(`다운로드 완료: ${g.name}`);
      });
    });

    root.querySelectorAll('[data-copy-gen]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const g = generators[btn.dataset.copyGen];
        if (!g) return;
        try {
          await navigator.clipboard.writeText(g.content());
          ctx.showToast(`클립보드에 복사했습니다 (${g.name})`);
        } catch (_) {
          ctx.showToast('미리보기 영역에서 직접 복사해 주세요.');
        }
      });
    });

    root.querySelectorAll('[data-dl-url]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const url = btn.dataset.dlUrl;
        const name = btn.dataset.dlName || 'download';
        if (!url) return;
        triggerUrlDownload(url, name);
        ctx.showToast(`다운로드 시작: ${name}`);
      });
    });

    root.querySelectorAll('[data-goto-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.goToStage(btn.dataset.gotoStage);
      });
    });

    root.querySelectorAll('[data-rec-single-beat]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.MatStory3DEngine) {
          ctx.showToast('3D 엔진이 로드되지 않았습니다.');
          return;
        }
        const beatIdx = Number(btn.dataset.recSingleBeat);
        const slot = btn.dataset.recSlot;
        const baseName = btn.dataset.recFilename || `pov_beat_${beatIdx}`;
        const origText = btn.textContent;
        btn.disabled = true;
        btn.textContent = '⏺ 3D 녹화 중... 0%';

        const offCanvas = document.createElement('canvas');
        offCanvas.width = 1280;
        offCanvas.height = 720;
        const eng = new window.MatStory3DEngine(offCanvas, {
          aspect: '16:9',
          showAvatar: false,
          useRealClips: false
        });
        eng.setConfig({ sfxEnabled: false });
        eng.setEpisode(ep, media);

        try {
          const res = await eng.recordVideo({
            singleBeatIdx: beatIdx,
            onProgress: (p) => {
              btn.textContent = `⏺ 3D 녹화 중... ${Math.round(p * 100)}%`;
            }
          });
          eng.dispose();
          media[slot] = res.url;
          const filename = `${baseName}.${res.ext}`;
          triggerUrlDownload(res.url, filename);
          ctx.showToast(`3D 영상 생성 및 다운로드 완료: ${filename}`);
          ctx.rerender();
        } catch (err) {
          eng.dispose();
          btn.disabled = false;
          btn.textContent = origText;
          ctx.showToast(err.message || '3D 영상 녹화 중 오류가 발생했습니다.');
        }
      });
    });
  }

  function renderInlineStageDeliverables(stageId, ep, media, ctx) {
    const labels = {
      setup: '1단계',
      script: '2단계',
      render: '3단계',
      audio: '4단계',
      export: '5단계'
    };
    return `
      <section class="deliv-inline-wrap">
        <div class="deliv-inline-header">
          <div>
            <span class="deliv-step-pill">📦 ${labels[stageId] || ''} 결과물 바로 보기 & 다운로드</span>
            <p class="deliv-inline-sub">이 단계에서 만들어지는 실제 결과물을 바로 확인하고, 어떤 파일인지 파악한 뒤 원하는 것만 골라 다운받을 수 있습니다.</p>
          </div>
          <button class="btn btn-sm btn-cyan" data-goto-stage="deliverables">📦 전체 1~5단계 결과물 한눈에 보기</button>
        </div>
        ${buildStageCardsHtml(stageId, ep, media, ctx)}
      </section>
    `;
  }

  function buildAgentGuideManifest(ep) {
    return {
      app: '3D Wrestling what if — 제작 OS',
      version: '2.0',
      purpose: '실제 레슬링 경기 클립(source_clip.mp4)과 3D 1인칭 POV 3종, 만두귀 해설 아바타, 자막(SRT), 효과음(WAV)을 5단계로 조합해 16:9 롱폼 또는 9:16 쇼츠를 제작하는 웹 OS',
      activeEpisode: {
        id: ep.id,
        code: ep.code,
        title: ep.title
      },
      connectedGoogleFlowProject: 'https://flow.google.com/project/8dee7fdc-126f-4b18-b096-8a35fa57a84d',
      integratedPovPromptMaker: '#pov-flow-bridge (inside Stage 03: render)',
      storageKey: 'wrestling_3d_whatif_os_ko_v2',
      stages: [
        { id: 'deliverables', order: 0, name: '전체 결과물 (01→05)', selector: '[data-stage-id="deliverables"]', role: '첫 화면 가이드 + 모든 단계 결과물 미리보기 및 다운로드 허브' },
        { id: 'setup', order: 1, name: '경기 & What-If 설정', selector: '[data-stage-id="setup"]', inputs: ['경기 정보', 'REALITY/WHAT-IF', 'source_clip.mp4'], outputs: ['source_clip.mp4', 'step01_brief_<id>.md'] },
        { id: 'script', order: 2, name: '실제 vs What-If 대본', selector: '[data-stage-id="script"]', inputs: ['5비트 길이(초)', '자막 헤드라인', '나레이션'], outputs: ['step02_storyboard_<id>.md', 'step02_subtitles_<id>.srt'] },
        { id: 'render', order: 3, name: '3D POV 렌더 스튜디오', selector: '[data-stage-id="render"]', inputs: ['카메라 구도', '키프레임/AI MP4 또는 내장 3D 엔진'], outputs: ['pov_attacker_3d.mp4/.webm', 'pov_defender_fail.mp4/.webm', 'whatif_counter_3d.mp4/.webm', 'step03_3d_prompts_<id>.txt'] },
        { id: 'audio', order: 4, name: '보이스오버 & 효과음', selector: '[data-stage-id="audio"]', inputs: ['나레이션 WAV/MP3', 'SFX 메모'], outputs: ['step04_narration_sfx_<id>.txt', 'narration.wav', 'sfx_01~03.wav'] },
        { id: 'export', order: 5, name: '3D 미리보기 & 내보내기', selector: '[data-stage-id="export"]', inputs: ['16:9 / 9:16 비율', '만두귀 아바타 ON/OFF'], outputs: ['MATSTORY_<id>_<aspect>.webm', 'youtube_whatif_kit_<id>.md', 'assemble_whatif_<id>_<aspect>.sh', '<id>_whatif_spec.json'] }
      ],
      botAutomationHooks: {
        switchEpisode: 'button[data-ep-id="<id>"] or button[data-switch-ep="<id>"]',
        switchStage: 'button[data-stage-id="deliverables|setup|script|render|audio|export"]',
        downloadGeneratedFile: 'button[data-dl-gen="step1_brief|step2_storyboard|step2_srt|step3_prompts|step4_narration|step5_yt|step5_sh|step5_json"]',
        recordSingle3dBeat: 'button[data-rec-single-beat="1|2|3"]',
        autoRecordAll3dClipsInStage3: '#btn-auto-render-3d',
        recordFullFinalVideoInStage5: '#btn-record-full',
        optionalApiEndpoints: ['/api/generate-whatif', '/api/generate-3d-pov']
      }
    };
  }

  function renderFirstScreenGuide(ep) {
    const manifestJson = JSON.stringify(buildAgentGuideManifest(ep), null, 2);
    const botPromptSample = `이 웹사이트(3D Wrestling what if 제작 OS)에서 ${ep.code} 에피소드 작업을 진행해줘.
1) 1단계(setup)에서 경기 정보와 REALITY/WHAT-IF 설정을 확인하고
2) 2단계(script) 5비트 대본과 자막(.srt)을 점검한 뒤
3) 3단계(render)에서 3D POV 클립 3개(공격자/수비자/WHAT-IF 반격)를 생성하고
4) 5단계(export)에서 최종 합본 영상과 유튜브 업로드 킷(.md)을 준비해줘.`;

    return `
      <section class="guide-shell" id="first-screen-guide" data-agent-guide="true" aria-label="사람 및 AI 봇 공용 사용 가이드">
        <script type="application/json" id="agent-guide-manifest">${manifestJson.replace(/</g, '\\u003c')}</script>

        <div class="guide-topbar">
          <div>
            <div class="guide-badges">
              <span class="guide-pill human">👤 나(사용자)용 가이드</span>
              <span class="guide-pill bot">🤖 AI 봇 · 에이전트용 명세</span>
              <span class="guide-pill free">₩0 무료 내장 3D 엔진 지원</span>
            </div>
            <h2 class="guide-title">처음 오셨나요? 이 웹사이트 사용법 & AI 봇 작동 가이드</h2>
            <p class="guide-lead">
              <strong>3D Wrestling what if 제작 OS</strong>는 실제 레슬링 경기 클립에 <strong>3D 1인칭 시점(POV)</strong>과 <strong>만두귀 해설·자막·효과음</strong>을 붙여
              <strong>16:9 롱폼 / 9:16 쇼츠</strong>를 5단계로 완성하는 작업실입니다.
            </p>
          </div>
          <div class="guide-top-actions" style="display:flex; gap:6px; flex-wrap:wrap;">
            <button class="btn btn-sm btn-orange" data-goto-stage="render">🔗 POV 지시서 · 내 Flow · MP4 연결 열기</button>
            <button class="btn btn-sm" id="btn-toggle-guide" aria-expanded="true">가이드 접기 ▲</button>
          </div>
        </div>

        <div class="guide-body" id="guide-body">
          <!-- 5-step visual pipeline -->
          <div class="guide-flow">
            <button class="guide-step-card" data-goto-stage="setup">
              <div class="guide-step-num">STEP 01</div>
              <div class="guide-step-name">경기 & What-If 설정</div>
              <div class="guide-step-io"><strong>넣기:</strong> 경기 정보 · 원본 MP4<br/><strong>결과:</strong> 기획서(.md) · 원본 클립</div>
            </button>
            <button class="guide-step-card" data-goto-stage="script">
              <div class="guide-step-num">STEP 02</div>
              <div class="guide-step-name">실제 vs What-If 대본</div>
              <div class="guide-step-io"><strong>넣기:</strong> 5비트 초·자막·대사<br/><strong>결과:</strong> 대본(.md) · 자막(.srt)</div>
            </button>
            <button class="guide-step-card" data-goto-stage="render">
              <div class="guide-step-num">STEP 03</div>
              <div class="guide-step-name">3D POV 렌더 스튜디오</div>
              <div class="guide-step-io"><strong>넣기:</strong> 내장 3D 녹화 또는 AI MP4<br/><strong>결과:</strong> 3D POV 3종 · 프롬프트</div>
            </button>
            <button class="guide-step-card" data-goto-stage="audio">
              <div class="guide-step-num">STEP 04</div>
              <div class="guide-step-name">보이스오버 & 효과음</div>
              <div class="guide-step-io"><strong>넣기:</strong> 녹음/TTS 음성 파일<br/><strong>결과:</strong> 나레이션 대본 · WAV 3종</div>
            </button>
            <button class="guide-step-card" data-goto-stage="export">
              <div class="guide-step-num">STEP 05</div>
              <div class="guide-step-name">3D 미리보기 & 내보내기</div>
              <div class="guide-step-io"><strong>넣기:</strong> 16:9/9:16 · 아바타 선택<br/><strong>결과:</strong> 최종 영상 · FFmpeg · YT킷</div>
            </button>
          </div>

          <!-- Dual-column Human + Bot Guide -->
          <div class="guide-dual">
            <div class="guide-panel human">
              <div class="guide-panel-head">
                <span class="guide-panel-icon">👤</span>
                <div>
                  <h3>사람(나)을 위한 3가지 추천 사용 코스</h3>
                  <p>목적에 맞는 코스를 고르면 헤매지 않고 바로 결과물을 뽑을 수 있습니다.</p>
                </div>
              </div>
              <ol class="guide-list">
                <li>
                  <strong>결과물부터 빠르게 확인·다운로드 (지금 화면)</strong><br/>
                  바로 아래로 스크롤하면 <strong>1~5단계의 모든 결과물</strong>(영상·3D 이미지·자막 SRT·효과음 WAV·FFmpeg 스크립트·유튜브 킷)을 미리 보고 원하는 파일만 골라 내려받을 수 있습니다.
                </li>
                <li>
                  <strong>₩0 무료 즉시 완성 코스 (외부 AI 툴 없이)</strong><br/>
                  <code>01</code> 경기 설정 → <code>02</code> 대본 확인 → <code>03</code> <strong>[🎬 3D POV 클립 3개 자동 생성]</strong> → <code>05</code> <strong>[⏺ 완성 영상 바로 녹화]</strong> 순서로 클릭하면 브라우저만으로 완성 영상이 저장됩니다.
                </li>
                <li>
                  <strong>고화질 실사 AI 영상 코스 (Veo · Kling · Dreamina)</strong><br/>
                  <code>03</code> 단계의 영문 프롬프트(또는 키프레임 PNG)를 복사해 외부 AI 툴에서 실사 MP4 3개를 만든 뒤 카드에 드롭하고, <code>05</code> 단계의 FFmpeg 스크립트(<code>.sh</code>)로 무손실 합본합니다.
                </li>
              </ol>
            </div>

            <div class="guide-panel bot">
              <div class="guide-panel-head">
                <span class="guide-panel-icon">🤖</span>
                <div>
                  <h3>AI 봇 · 에이전트를 위한 작동 가이드 & 명세</h3>
                  <p>브라우저 봇이나 코딩 에이전트가 이 페이지의 구조·선택자·파일 규격을 즉시 파악할 수 있습니다.</p>
                </div>
              </div>
              <ul class="guide-kv">
                <li><span>데이터 저장소</span><code>localStorage["wrestling_3d_whatif_os_ko_v2"]</code></li>
                <li><span>단계 이동 셀렉터</span><code>[data-stage-id="deliverables|setup|script|render|audio|export"]</code></li>
                <li><span>에피소드 전환</span><code>[data-ep-id]</code> / <code>[data-switch-ep]</code> (현재: <code>${esc(ep.id)}</code>)</li>
                <li><span>원클릭 다운로드 훅</span><code>[data-dl-gen]</code>, <code>[data-dl-url]</code>, <code>[data-rec-single-beat="1|2|3"]</code></li>
                <li><span>머신 리더블 명세</span><code>script#agent-guide-manifest[type="application/json"]</code></li>
              </ul>

              <div class="guide-bot-prompt">
                <div class="guide-bot-prompt-label">💬 AI 봇에게 그대로 복사해서 시키는 지시문 예시</div>
                <pre>${esc(botPromptSample)}</pre>
              </div>

              <div class="deliv-actions" style="margin-top:8px;">
                <button class="btn btn-sm btn-cyan" id="btn-copy-bot-prompt">📋 봇 지시문 복사</button>
                <button class="btn btn-sm" id="btn-dl-agent-manifest">⬇ 봇용 명세 (agent-guide.json)</button>
                <button class="btn btn-sm" id="btn-copy-agent-manifest">📋 JSON 명세 복사</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderDeliverablesHub(container, ep, media, ctx) {
    const sections = [
      { id: 'setup', num: '01', title: '경기 & What-If 설정 결과물', desc: '원본 경기 핵심 구간 영상(MP4)과 에피소드 기획·분기 명세서(MD)입니다.' },
      { id: 'script', num: '02', title: '실제 vs What-If 대본 결과물', desc: '5비트 스토리보드 대본(MD)과 편집 프로그램에 바로 넣는 타임코드 자막(SRT)입니다.' },
      { id: 'render', num: '03', title: '3D POV 렌더 스튜디오 결과물', desc: '공격자·수비자·WHAT-IF 반격 3D 1인칭 시점 이미지(PNG)/영상(WEBM)과 외부 AI 툴용 영문 프롬프트(TXT)입니다.' },
      { id: 'audio', num: '04', title: '보이스오버 & 효과음 결과물', desc: 'TTS/녹음용 통합 나레이션 대본(TXT), 보이스오버 트랙, 그리고 바로 쓸 수 있는 전환 효과음 3종(WAV)입니다.' },
      { id: 'export', num: '05', title: '최종 합본 & 업로드 결과물', desc: '최종 합본 영상, 유튜브 업로드 킷(MD), FFmpeg 자동 합본 스크립트(SH), 에피소드 원본 명세(JSON)입니다.' }
    ];

    container.innerHTML = `
      ${renderFirstScreenGuide(ep)}

      <div class="card deliv-hero">
        <div class="deliv-hero-top">
          <div>
            <span class="branch-pill whatif">📦 STEP 01 → 05 전체 결과물 센터</span>
            <h2 class="card-title" style="margin-top:8px; font-size:18px;">각 단계의 결과물을 한눈에 보고, 바로 파악해서 다운로드하세요</h2>
            <p class="card-desc" style="margin-top:4px;">현재 선택된 에피소드: <strong>${esc(ep.code)} · ${esc(ep.title)}</strong> — 모든 결과물이 실제 미리보기와 함께 표시됩니다.</p>
          </div>
          <div class="deliv-ep-pills">
            ${ctx.episodes
              .map(
                (item) => `
              <button class="btn btn-sm ${item.id === ep.id ? 'btn-primary' : ''}" data-switch-ep="${item.id}">${esc(item.code)}</button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="deliv-jump-bar">
          ${sections.map((s) => `<a class="deliv-jump-pill" href="#deliv-sec-${s.id}">${s.num} · ${esc(s.title.replace(' 결과물', ''))}</a>`).join('')}
          <a class="deliv-jump-pill" href="#deliv-sec-avatar">보너스 · 만두귀 아바타 6종</a>
        </div>
      </div>

      ${sections
        .map(
          (sec) => `
        <section class="deliv-section" id="deliv-sec-${sec.id}">
          <div class="deliv-section-head">
            <div>
              <div class="deliv-section-kicker">STEP ${sec.num}</div>
              <h3 class="deliv-section-title">${esc(sec.title)}</h3>
              <p class="deliv-section-desc">${esc(sec.desc)}</p>
            </div>
            <button class="btn btn-sm" data-goto-stage="${sec.id}">↗ ${sec.num}단계에서 수정하기</button>
          </div>
          ${buildStageCardsHtml(sec.id, ep, media, ctx)}
        </section>
      `
        )
        .join('')}

      <section class="deliv-section" id="deliv-sec-avatar">
        <div class="deliv-section-head">
          <div>
            <div class="deliv-section-kicker">BONUS ASSET</div>
            <h3 class="deliv-section-title">만두귀 대리 해설 아바타 표정팩 (6종 PNG)</h3>
            <p class="deliv-section-desc">5단계 영상 우측 하단 해설석에 들어가는 만두귀 대리 캐릭터 PNG 소스입니다. 썸네일이나 편집 소스로 바로 다운받을 수 있습니다.</p>
          </div>
        </div>
        <div class="deliv-avatar-grid">
          ${AVATAR_PACK.map(
            (av) => `
            <div class="deliv-avatar-card">
              <img src="./assets/avatar/${av.file}" alt="${esc(av.label)}" loading="lazy" />
              <div class="deliv-avatar-name">${esc(av.label)}</div>
              <div class="deliv-avatar-desc">${esc(av.desc)}</div>
              <button class="btn btn-sm" style="width:100%;" data-dl-url="./assets/avatar/${av.file}" data-dl-name="mandugwi_${av.file}">⬇ PNG 다운로드</button>
            </div>
          `
          ).join('')}
        </div>
      </section>
    `;

    container.querySelectorAll('[data-switch-ep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.switchEpisode(btn.dataset.switchEp);
      });
    });

    const toggleGuideBtn = container.querySelector('#btn-toggle-guide');
    const guideBody = container.querySelector('#guide-body');
    if (toggleGuideBtn && guideBody) {
      toggleGuideBtn.addEventListener('click', () => {
        const collapsed = guideBody.classList.toggle('collapsed');
        toggleGuideBtn.setAttribute('aria-expanded', String(!collapsed));
        toggleGuideBtn.textContent = collapsed ? '가이드 펼치기 ▼' : '가이드 접기 ▲';
      });
    }

    container.querySelector('#btn-copy-bot-prompt')?.addEventListener('click', async () => {
      const pre = container.querySelector('.guide-bot-prompt pre');
      if (!pre) return;
      try {
        await navigator.clipboard.writeText(pre.textContent || '');
        ctx.showToast('AI 봇 지시문 예시를 클립보드에 복사했습니다!');
      } catch (_) {
        ctx.showToast('예시 상자에서 직접 복사해 주세요.');
      }
    });

    container.querySelector('#btn-dl-agent-manifest')?.addEventListener('click', () => {
      const manifest = JSON.stringify(buildAgentGuideManifest(ep), null, 2);
      triggerTextDownload('agent-guide.json', manifest);
      ctx.showToast('다운로드 완료: agent-guide.json');
    });

    container.querySelector('#btn-copy-agent-manifest')?.addEventListener('click', async () => {
      const manifest = JSON.stringify(buildAgentGuideManifest(ep), null, 2);
      try {
        await navigator.clipboard.writeText(manifest);
        ctx.showToast('봇용 JSON 명세를 클립보드에 복사했습니다!');
      } catch (_) {
        ctx.showToast('agent-guide.json 파일로 다운로드해 사용해 주세요.');
      }
    });

    bindDeliverableActions(container, ep, media, ctx);
  }

  window.WhatIfDeliverables = {
    renderDeliverablesHub,
    renderInlineStageDeliverables,
    bindDeliverableActions,
    buildStep1BriefMd,
    buildStep2StoryboardMd,
    buildStep2Srt,
    buildStep3PromptsTxt,
    buildStep4NarrationTxt
  };
})();
