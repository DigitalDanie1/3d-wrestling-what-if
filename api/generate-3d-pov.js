export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const {
    slot = 'whatif_branch',
    prompt = '',
    cameraStyle = '1st-Person Headcam',
    startFrameUrl = '',
    endFrameUrl = '',
    model = 'fal-ai/kling-video/v2.1/standard/image-to-video'
  } = req.body || {};

  const falKey = process.env.FAL_KEY || req.headers['x-fal-key'];

  if (!falKey) {
    return res.status(200).json({
      mode: 'manual_free',
      slot,
      cameraStyle,
      message:
        '무료 수동 모드(₩0): 프롬프트를 복사해 Google Flow(Veo 3.1 무료 일일 크레딧), Dreamina 또는 Kling에서 생성한 뒤 MP4를 카드에 드롭하세요.'
    });
  }

  if (!startFrameUrl || !/^https?:\/\//.test(startFrameUrl)) {
    return res.status(200).json({
      mode: 'ready_for_worker',
      slot,
      cameraStyle,
      model,
      message:
        'FAL_KEY 연결 확인됨. 자동 큐 제출에는 공개 HTTPS startFrameUrl이 필요하며, 로컬 키프레임은 Google Flow 무료 수동 모드를 권장합니다.'
    });
  }

  try {
    const payload = {
      prompt: `[${cameraStyle}] ${prompt}`,
      image_url: startFrameUrl,
      duration: '5',
      aspect_ratio: '9:16'
    };
    if (endFrameUrl && /^https?:\/\//.test(endFrameUrl)) {
      payload.tail_image_url = endFrameUrl;
    }

    const response = await fetch(`https://queue.fal.run/${model}`, {
      method: 'POST',
      headers: {
        Authorization: `Key ${falKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(502).json({ error: 'fal.ai submission failed', details: data });
    }

    return res.status(200).json({
      mode: 'fal_queued',
      slot,
      requestId: data.request_id,
      statusUrl: data.status_url,
      message: `fal.ai 3D POV 렌더 작업 제출 완료 (request_id: ${data.request_id})`
    });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to submit fal.ai job', details: err.message });
  }
}
