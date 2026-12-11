# 3D Wrestling what if — Creator OS Dashboard

실제 레슬링 경기 클립과 실사 3D 1인칭 POV(공격자 시점 / 수비자 실패 시점 / What-If 반격 분기)를 결합해 **9:16 숏폼 영상**을 기획·제작·미리보기·내보내기하는 독립형 Creator OS 대시보드입니다.

- **Live (Vercel)**: https://3d-wrestling-what-if.vercel.app

## 5단계 워크플로우 (입력 → 결과물)
1. **01 · 경기 & What-If 설정**: 유튜브 경기 정보, 실제 결과 vs 가상 반격 분기점, 실제 경기 클립(`source_clip.mp4`) 로드
2. **02 · 실제 vs What-If 대본**: 5비트 스토리보드(실제 훅 → 공격자 3D → 수비자 3D → What-If 반격 3D → 실제 리플레이) 편집 및 총 길이 실시간 계산
3. **03 · 3D POV 렌더 스튜디오**: Sume · Dreamina · Higgsfield · Google Flow(Veo 3.1) · Kling AI 비교/런처 + 영문 I2V 프롬프트 복사 + MP4 3종 드롭
4. **04 · 보이스오버 & 효과음**: 통합 나레이션 대본 자동 생성·복사, 오디오 트랙 검수 및 SFX 메모
5. **05 · 9:16 미리보기 & 내보내기**: 5비트 연속 재생 폰 프리뷰 + FFmpeg 자동 합본 스크립트(`.sh`), 유튜브 업로드 킷(`.md`), 에피소드 명세(`.json`) 다운로드

## 실행 모드
- **무료 수동 모드 (₩0, 기본값)**: API 키 없이 프롬프트 복사 → Google Flow / Dreamina / Higgsfield / Kling / Sume에서 생성 → MP4 드롭
- **API 자동화 모드 (Vercel Serverless)**:
  - `POST /api/generate-whatif` (`GEMINI_API_KEY`)
  - `POST /api/generate-3d-pov` (`FAL_KEY`)

## 로컬 실행
```bash
npx serve -l 3000 .
# 또는
python3 -m http.server 8765
```
