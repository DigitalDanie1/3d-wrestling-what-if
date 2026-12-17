// WHAT IF 자동 제작 레시피 — WHAT IF #01 실사판(웰시 vs 만타노나)에서 검증한 방식을
// 5단계 화면마다 카드로 덧붙인다. app.js는 건드리지 않고, 단계가 다시 그려질 때마다 붙인다.
(() => {
  const STORAGE_KEY = 'wrestling_3d_whatif_os_ko_v2';
  const CARD_ID = 'autopilot-card';

  // 38초 템플릿: 비트 길이와 나레이션 최대 길이(초)
  const BEATS = [
    { label: '01 실제 경기 훅', sec: 8.6, voMax: 8.0 },
    { label: '02 공격자 POV (Veo)', sec: 7.4, voMax: 7.0 },
    { label: '03 수비자 POV (Veo)', sec: 7.2, voMax: 6.8 },
    { label: '04 WHAT IF (Veo)', sec: 7.8, voMax: 7.4 },
    { label: '05 리플레이 + 엔드카드', sec: 7.0, voMax: 5.4 }
  ];
  // InJoon 음성 +32% 속도, 앞뒤 무음 제거 기준으로 한국어 약 8.1자/초 (WHAT IF #01 실측)
  const CHARS_PER_SEC = 8.1;

  const POV_LOCK =
    'The camera IS the eyes of the wrestler; never show my face, only my forearms at the bottom of the frame. ' +
    'Ultra wide body-cam lens, handheld shake, motion blur on contact, no cuts, no third-person shots, ' +
    'never look down at my own body from above. Vertical 9:16, 8 seconds, photorealistic.';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const shq = (s) => `'${String(s ?? '').replace(/'/g, `'\\''`)}'`;
  const slug = (s) => String(s || '').split('(')[0].trim().split(/\s+/).pop() || 'X';

  function readState() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; } catch (_) { return null; }
  }

  function activeEpisode(st) {
    const id = document.querySelector('.episode-item.active')?.dataset.epId || st?.activeEpisodeId;
    return st?.episodes?.find((e) => e.id === id) || null;
  }

  function activeStage(st) {
    return document.querySelector('.stage-btn.active')?.dataset.stageId || st?.activeStage || 'setup';
  }

  function block(title, text) {
    return `
      <div style="margin-top:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:13px;">${esc(title)}</strong>
          <button class="btn btn-sm" data-ap-copy>복사</button>
        </div>
        <pre style="margin:6px 0 0;padding:10px;white-space:pre-wrap;word-break:break-all;font-size:12px;line-height:1.5;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.08);border-radius:8px;max-height:260px;overflow:auto;">${esc(text)}</pre>
      </div>`;
  }

  function list(items) {
    return `<ul style="margin:8px 0 0;padding-left:18px;font-size:12.5px;line-height:1.7;">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  }

  function epFolder(ep) {
    const n = String(ep.code || '').match(/\d+/)?.[0]?.padStart(2, '0') || 'NN';
    return `$HOME/Movies/FIELDNOTE/whatif${n}_${slug(ep.attackerName)}_${slug(ep.defenderName)}`;
  }

  function sections(stage, ep) {
    const D = epFolder(ep);
    const scenes = Array.isArray(ep.scenes) ? ep.scenes : [];

    if (stage === 'setup') {
      return [
        list([
          '실제 경기는 <strong>비트 1(훅)과 비트 5(리플레이)</strong>에서만 씁니다. 첫 프레임은 가장 센 순간(들어 올리는 장면)부터 시작해요.',
          '받은 원본은 0.5초 간격 접사(contact sheet)로 보고, 결정적 동작이 몇 초에 있는지 적어 둡니다.'
        ]),
        block('원본 구간 받기 + 접사', [
          `mkdir -p "${D}/원본"`,
          `yt-dlp --download-sections "*${ep.startTime || '00:00'}-${ep.endTime || '00:10'}" -f "bv*[height<=720]+ba/b" --merge-output-format mp4 -o "${D}/원본/source.mp4" ${shq(ep.youtubeUrl || '<유튜브 URL>')}`,
          `ffmpeg -i "${D}/원본/source.mp4" -vf "fps=2,scale=240:-1,tile=6x4" "${D}/원본/sheet.png"`
        ].join('\n'))
      ];
    }

    if (stage === 'script') {
      const rows = BEATS.map((b, i) => {
        const text = scenes[i]?.narration || '';
        const est = text.replace(/\s/g, '').length / CHARS_PER_SEC;
        const over = est > b.voMax;
        return `<tr>
          <td style="padding:4px 8px;">${esc(b.label)}</td>
          <td style="padding:4px 8px;text-align:right;">${b.sec.toFixed(1)}s</td>
          <td style="padding:4px 8px;text-align:right;color:${over ? '#f87171' : '#86efac'};">${est.toFixed(1)}s / ${b.voMax}s${over ? ' · 줄이기' : ''}</td>
        </tr>`;
      }).join('');
      return [
        list([
          '38초 고정 템플릿: 비트마다 나레이션 한 줄. 사람이 녹음하지 않으니 <strong>문장 길이가 곧 타이밍</strong>입니다.',
          '자막은 한 줄 16자 이내, 최대 2줄. 화면 텍스트는 위아래 안전 영역(168–1330px) 안에 둡니다.'
        ]),
        `<table style="margin-top:10px;font-size:12.5px;border-collapse:collapse;width:100%;">
          <thead><tr style="opacity:.7;"><th style="text-align:left;padding:4px 8px;">비트</th><th style="text-align:right;padding:4px 8px;">화면</th><th style="text-align:right;padding:4px 8px;">나레이션 예상 / 최대</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>`
      ];
    }

    if (stage === 'render') {
      const r = ep.renders || {};
      const prompts = ['attacker_pov', 'defender_fail', 'whatif_branch']
        .map((k, i) => `## ${i + 1}. ${r[k]?.title || k}\n${(r[k]?.i2vPrompt || '').trim()} ${POV_LOCK}`)
        .join('\n\n');
      return [
        list([
          'Google Flow(Veo)에서 9:16, 8초로 3개를 만듭니다. 클립 하나에 크레딧이 들어요(WHAT IF #01 기준 24).',
          '모든 프롬프트 끝에 <strong>POV 고정 문장</strong>을 붙입니다. 없으면 중간에 3인칭으로 튀는 일이 잦아요.',
          '<strong>받은 뒤 꼭 검수</strong>: 0.5초 접사로 ① 내 몸을 위에서 내려다보는 3인칭 ② 제3의 선수 ③ 싱글렛 색 바뀜 ④ 얼굴 노출을 찾습니다. WHAT IF #01 수비자 클립은 3.6초부터 깨졌어요.',
          '깨진 구간은 잘라내고 핵심 동작을 0.3배 슬로모션으로 늘려 슬롯을 채웁니다. 살릴 구간이 1/3도 안 될 때만 다시 생성합니다.'
        ]),
        block('Veo 프롬프트 3개 (POV 고정 포함)', prompts),
        block('검수 접사 + 슬로모션 보정 (예: 수비자 클립)', [
          `for f in "${D}"/veo/*.mp4; do ffmpeg -y -i "$f" -vf "fps=2,scale=180:-1,tile=8x2" "\${f%.mp4}_sheet.png"; done`,
          '',
          '# 0.4–2.0s 원속도 + 2.0–3.5s 0.3배 슬로모션 + 마지막 프레임 홀드 = 7.2s',
          `ffmpeg -y -i "${D}/veo/v2_defender.mp4" -filter_complex "[0:v]trim=0.4:2.0,setpts=PTS-STARTPTS[a];[0:v]trim=2.0:3.5,setpts=(PTS-STARTPTS)/0.3,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:vsbmc=1[b];[a][b]concat=n=2:v=1:a=0,tpad=stop_mode=clone:stop_duration=1[v];[0:a]atrim=0.4:2.0,asetpts=PTS-STARTPTS,apad,afade=t=out:st=1.3:d=0.4[au]" -map "[v]" -map "[au]" -t 7.2 -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac "${D}/veo/v2_defender_fixed.mp4"`
        ].join('\n'))
      ];
    }

    if (stage === 'audio') {
      const lines = scenes.slice(0, 5).map((s, i) => [
        `edge-tts -v ko-KR-InJoonNeural --rate=+32% -t ${shq(s.narration)} --write-media "${D}/vo/b${i + 1}.mp3"`,
        `ffmpeg -y -i "${D}/vo/b${i + 1}.mp3" -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.15,loudnorm=I=-16:TP=-1.5" -ar 48000 -ac 2 "${D}/vo/b${i + 1}.wav"`
      ].join('\n')).join('\n\n');
      return [
        list([
          '녹음 없이 무료 뉴럴 음성(Microsoft Edge TTS, <code>ko-KR-InJoonNeural</code>)을 씁니다. macOS 기본 음성(Yuna)보다 훨씬 자연스러워요.',
          '앞뒤 무음을 자르고 음량을 −16 LUFS로 맞춘 뒤, 각 비트 시작 +0.2초에 얹습니다.',
          '효과음: 되감기·슬로모션 시작에 whoosh, 착지·슬램에 thud. 클립 자체 소리는 0.6 볼륨으로 깔아 둡니다.'
        ]),
        block('나레이션 5줄 생성 (터미널)', [
          `mkdir -p "${D}/vo"`,
          '# 처음 한 번: python3 -m venv ~/Movies/FIELDNOTE/.venv && ~/Movies/FIELDNOTE/.venv/bin/pip install edge-tts',
          'export PATH="$HOME/Movies/FIELDNOTE/.venv/bin:$PATH"',
          '',
          lines
        ].join('\n'))
      ];
    }

    if (stage === 'export') {
      const ask = `/whatif-shorts ${ep.youtubeUrl || '<유튜브 URL>'} ${ep.startTime || ''}-${ep.endTime || ''} ` +
        `A=${ep.attackerName || ''}(${ep.attackerSinglet || ''}) B=${ep.defenderName || ''}(${ep.defenderSinglet || ''}) ` +
        `분기점="${ep.whatIfQuestion || ''}"`;
      return [
        list([
          '합본은 브라우저 녹화 대신 <strong>HyperFrames</strong>로 프레임 단위 렌더합니다(창이 가려져도 멈추지 않음).',
          '템플릿: <code>~/Movies/FIELDNOTE/whatif01_웰시_만타노나/whatifreal/</code> 를 복사하고 assets와 문구만 바꿉니다.',
          '결과: 1080×1920, 38.0초, 평균 음량 −20~−14 dB. 업로드 설명에 원본 출처와 "AI 재현 장면"을 적습니다.'
        ]),
        block('Claude Code에 한 번에 맡기기', ask),
        block('직접 렌더할 때', [
          `cp -R ~/Movies/FIELDNOTE/whatif01_웰시_만타노나/whatifreal "${D}/whatifreal"`,
          `cd "${D}/whatifreal"`,
          '# assets/source.mp4, v1_attacker.mp4, v2_defender_fixed.mp4, v3_whatif.mp4, n1~n5.wav 교체 후 index.html 문구 수정',
          'npx hyperframes check --json',
          'npx hyperframes snapshot',
          `npx hyperframes render --output "../${String(ep.code || 'WHATIF').replace(/[^0-9A-Za-z]+/g, '')}_실사.mp4"`
        ].join('\n'))
      ];
    }
    return [];
  }

  function mount() {
    const container = document.getElementById('stage-container');
    if (!container || document.getElementById(CARD_ID)) return;
    const st = readState();
    const ep = activeEpisode(st);
    if (!ep) return;
    const parts = sections(activeStage(st), ep);
    if (!parts.length) return;

    const card = document.createElement('div');
    card.className = 'card';
    card.id = CARD_ID;
    card.style.borderColor = 'rgba(6,182,212,.45)';
    card.innerHTML = `
      <div class="card-header">
        <div>
          <h2 class="card-title">⚡ 자동 제작 레시피 · WHAT IF #01 실사판에서 검증</h2>
          <p class="card-desc">사람이 녹음·편집하지 않고 끝까지 가는 방식입니다. 명령은 이 에피소드 값으로 채워져 있어요.</p>
        </div>
      </div>
      ${parts.join('')}`;
    card.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-ap-copy]');
      if (!btn) return;
      const text = btn.parentElement.nextElementSibling?.textContent || '';
      try { await navigator.clipboard.writeText(text); btn.textContent = '복사됨'; } catch (_) { btn.textContent = '복사 실패'; }
      setTimeout(() => { btn.textContent = '복사'; }, 1200);
    });
    container.appendChild(card);
  }

  function start() {
    const container = document.getElementById('stage-container');
    if (!container) return;
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      setTimeout(() => { queued = false; mount(); }, 0);
    }).observe(container, { childList: true });
    mount();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
