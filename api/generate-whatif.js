export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    title = 'New What-If Episode',
    whatIfQuestion = 'What if the defender sprawled 0.8 seconds earlier?',
    attackerName = 'Attacker',
    attackerSinglet = 'navy-blue singlet',
    defenderName = 'Defender',
    defenderSinglet = 'yellow singlet',
    realOutcome = 'Attacker clears elbow and finishes lift takedown',
    altOutcome = 'Defender stuffs headgear, shoots hips back, and counters to go-behind',
    language = 'en'
  } = req.body || {};

  const apiKey = process.env.GEMINI_API_KEY || req.headers['x-gemini-key'];

  if (!apiKey) {
    return res.status(200).json({
      mode: 'template',
      message: 'Generated structured 3D Wrestling what if script locally (no GEMINI_API_KEY set).',
      data: buildWhatIfTemplate({
        whatIfQuestion,
        attackerName,
        attackerSinglet,
        defenderName,
        defenderSinglet,
        realOutcome,
        altOutcome,
        language
      })
    });
  }

  const prompt = `Create a 5-scene "3D Wrestling what if" short-form script combining real match footage with hyper-realistic 3D/1st-person POV shots (NO stickmen).
Match: ${title}
What-If Question: ${whatIfQuestion}
Attacker: ${attackerName} (${attackerSinglet}) | Defender: ${defenderName} (${defenderSinglet})
Real Outcome: ${realOutcome}
Alternate What-If Outcome: ${altOutcome}
Language for headlines/narration: ${language === 'ko' ? 'Korean' : 'English'}.
Return ONLY valid JSON: { "scenes": [5 objects with id, code, branch ("reality"|"whatif"|"match"), source, durationSec, headline, narration], "renders": { "attacker_pov": { "i2vPrompt" }, "defender_fail": { "i2vPrompt" }, "whatif_branch": { "i2vPrompt" } } }`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.7 }
        })
      }
    );

    if (!response.ok) {
      const txt = await response.text();
      return res.status(502).json({ error: 'Gemini request failed', details: txt.slice(0, 300) });
    }

    const payload = await response.json();
    const parsed = JSON.parse(payload?.candidates?.[0]?.content?.parts?.[0]?.text || '{}');
    return res.status(200).json({ mode: 'gemini', data: parsed });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to generate What-If script', details: err.message });
  }
}

function buildWhatIfTemplate({
  whatIfQuestion,
  attackerName,
  attackerSinglet,
  defenderName,
  defenderSinglet,
  realOutcome,
  altOutcome,
  language
}) {
  const isKo = language === 'ko';
  return {
    scenes: [
      {
        id: 'w1',
        code: '01 · REAL MATCH HOOK',
        branch: 'match',
        source: 'source_clip.mp4',
        durationSec: 5,
        headline: whatIfQuestion,
        narration: isKo
          ? `실제 경기에서 ${realOutcome}. 그런데 0.8초 전에 다른 선택을 했다면 어떻게 됐을까?`
          : `In reality, ${realOutcome}. What if ${defenderName} made one different move 0.8 seconds earlier?`
      },
      {
        id: 'w2',
        code: '02 · REALITY · ATTACKER 3D POV',
        branch: 'reality',
        source: 'pov_attacker_3d.mp4',
        durationSec: 8,
        headline: isKo ? '실제 공격 시점: 왜 완벽히 먹혔나' : 'REALITY · Attacker Eyes: Why It Worked',
        narration: isKo
          ? `${attackerName} 시점에서는 팔꿈치를 밀어내는 순간 상대 골반과 앞다리가 완전히 열립니다.`
          : `From ${attackerName}'s eyes, clearing the elbow opens the hips and lead leg instantly.`
      },
      {
        id: 'w3',
        code: '03 · REALITY · DEFENDER FAIL POV',
        branch: 'reality',
        source: 'pov_defender_fail.mp4',
        durationSec: 8,
        headline: isKo ? '실제 방어 시점: 왜 반응이 늦었나' : 'REALITY · Defender Eyes: Why Defense Failed',
        narration: isKo
          ? `${defenderName}는 손목 싸움에 시선이 묶여 레벨 체인지를 놓친 채 그대로 들립니다.`
          : `Locked onto wrist control, ${defenderName} loses sight of the level change and gets lifted.`
      },
      {
        id: 'w4',
        code: '04 · WHAT IF · 3D BRANCH',
        branch: 'whatif',
        source: 'whatif_counter_3d.mp4',
        durationSec: 9,
        headline: isKo ? 'WHAT IF · 0.8초 전 머리를 눌렀다면?' : 'WHAT IF · Stuffing the Head 0.8s Earlier',
        narration: isKo
          ? `만약 ${altOutcome} 했다면, 공격 각도가 무너지며 역전 기회가 열립니다.`
          : `If ${altOutcome}, the shot collapses into the mat and flips the entire exchange.`
      },
      {
        id: 'w5',
        code: '05 · REALITY REPLAY',
        branch: 'match',
        source: 'source_clip.mp4',
        durationSec: 6,
        headline: isKo ? '다시 보는 결정적 0.8초' : 'Watch the Real Exchange Again',
        narration: isKo
          ? `이제 결과가 아니라, 두 갈래로 갈렸던 0.8초의 손싸움이 보입니다.`
          : `Now you don't just see the takedown — you see the 0.8-second fork that decided it.`
      }
    ],
    renders: {
      attacker_pov: {
        i2vPrompt: `Cinematic 3D photorealistic first-person wrestling POV from ${attackerName}'s eyes (${attackerSinglet}). Smooth explosive level change as the viewer's left hand clears the ${defenderSinglet} opponent's elbow and drives forward into the hips. Realistic arena spotlighting, sweat particles, crisp fabric physics, zero morphing.`
      },
      defender_fail: {
        i2vPrompt: `Cinematic 3D photorealistic first-person wrestling POV from ${defenderName}'s eyes (${defenderSinglet}). Intense wrist-and-collar hand-fight as the ${attackerSinglet} opponent suddenly drops below the sightline and explodes upward into the chest, jolting the camera off balance. Realistic athletic weight and lighting, no distortion.`
      },
      whatif_branch: {
        i2vPrompt: `Cinematic 3D photorealistic first-person What-If counter POV from ${defenderName}'s eyes (${defenderSinglet}). As the ${attackerSinglet} opponent shoots low, the camera snaps backward in a sharp sprawl while taped hands press forcefully down on the opponent's headgear, stuffing the attack onto the mat and circling behind. Realistic physics and depth of field.`
      }
    }
  };
}
