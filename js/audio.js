/* ==========================================================================
   맹혜라 키우기 — Web Audio API 레트로 도트 효과음 및 오르골 배경음 엔진
   ========================================================================== */

// 1) 모듈 최상단: 상수 및 오디오 상태 변수 선언 구역
const BGM_NOTES = [
    659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 659.25, 493.88,
    523.25, 659.25, 783.99, 659.25, 587.33, 523.25, 493.88, 392.00
]; // 새벽 감성 8비트 오르골 루프 음계 주파수 목록(Hz)
const BGM_STEP_MS = 420; // 배경음 음표 간격 밀리초

const audio_state = {
    ctx: null, // Web Audio API 컨텍스트 인스턴스
    sfx_enabled: true, // 효과음 활성화 여부
    bgm_enabled: false, // 배경음악 활성화 여부
    bgm_timer_id: null, // 배경음악 반복 타이머 ID
    bgm_step_index: 0 // 현재 재생 중인 배경음 음표 인덱스
}; // 오디오 엔진 전역 상태 객체

// 2) 모듈 하단: 함수 선언 구역

/**
 * 2026-12-10
 * 브라우저 오디오 컨텍스트를 안전하게 초기화하고 정지 상태면 재개합니다.
 *
 * return:
 *  초기화된 AudioContext 또는 미지원 시 null(AudioContext|null)
 */
function ensure_audio_context() {
    // 함수 내부 상단: 지역 변수 선언 구역
    const audio_ctor = window.AudioContext || window.webkitAudioContext; // 브라우저별 AudioContext 생성자

    // 함수 내부 하단: 컨텍스트 생성 및 상태 복구 로직
    if (!audio_ctor) {
        return null;
    }
    if (!audio_state.ctx) {
        try {
            audio_state.ctx = new audio_ctor();
        } catch (err) {
            return null;
        }
    }
    if (audio_state.ctx.state === 'suspended') {
        audio_state.ctx.resume().catch(ignore_audio_error);
    }
    return audio_state.ctx;
}

/**
 * 2026-12-10
 * 자동재생 정책 등으로 발생한 비동기 오디오 재개 오류를 무시합니다.
 */
function ignore_audio_error() {
    // 사용자 제스처 이전 자동재생 제한 예외를 조용히 무시
}

/**
 * 2026-12-10
 * 단일 8비트 톤(주파수·파형·길이)을 재생합니다.
 *
 * param:
 *  freq: 시작 주파수(Hz)
 *  duration_sec: 음 길이(초)
 *  wave_type: 오실레이터 파형('square', 'triangle', 'sine')
 *  volume: 최대 볼륨(0~1)
 *  delay_sec: 시작 지연 시간(초)
 *  end_freq: 종료 주파수(선택, 글라이드 효과용)
 */
function play_retro_tone(freq, duration_sec, wave_type, volume, delay_sec, end_freq) {
    // 함수 내부 상단: 지역 변수 선언 구역
    const ctx = ensure_audio_context(); // 현재 오디오 컨텍스트
    const safe_delay = delay_sec || 0; // 기본 시작 지연 시간(초)
    let now_time = 0; // 오디오 타임라인 기준 시작 시각
    let osc = null; // 생성된 오실레이터 노드
    let gain_node = null; // 음량 엔벨로프용 게인 노드

    // 함수 내부 하단: 오실레이터와 게인 엔벨로프 연결
    if (!ctx) {
        return;
    }
    now_time = ctx.currentTime + safe_delay;
    osc = ctx.createOscillator();
    gain_node = ctx.createGain();
    osc.type = wave_type || 'square';
    osc.frequency.setValueAtTime(freq, now_time);

    // 종료 주파수가 주어지면 부드러운 피치 슬라이드를 적용
    if (end_freq) {
        osc.frequency.exponentialRampToValueAtTime(end_freq, now_time + duration_sec);
    }

    gain_node.gain.setValueAtTime(0.0001, now_time);
    gain_node.gain.linearRampToValueAtTime(volume || 0.08, now_time + 0.01);
    gain_node.gain.exponentialRampToValueAtTime(0.0001, now_time + duration_sec);

    osc.connect(gain_node);
    gain_node.connect(ctx.destination);
    osc.start(now_time);
    osc.stop(now_time + duration_sec + 0.02);
}

/**
 * 2026-12-10
 * 게임 이벤트 이름에 맞는 도트 효과음을 재생합니다.
 *
 * param:
 *  sfx_name: 효과음 종류('cursor', 'confirm', 'cancel', 'blip', 'coin', 'up', 'down', 'ending')
 *  gender: 대화 블립 음높이 구분용 성별('girl' 또는 'boy')
 */
function play_sfx(sfx_name, gender) {
    // 함수 내부 상단: 지역 변수 선언 구역
    const blip_freq = gender === 'boy' ? 370 : 540; // 성별별 타자기 대사 보이스 기본 피치

    // 함수 내부 하단: 효과음 종류별 분기 재생
    if (!audio_state.sfx_enabled) {
        return;
    }

    if (sfx_name === 'cursor') {
        play_retro_tone(660, 0.045, 'square', 0.04, 0, 740);
        return;
    }
    if (sfx_name === 'confirm') {
        play_retro_tone(523.25, 0.07, 'square', 0.055, 0);
        play_retro_tone(783.99, 0.11, 'square', 0.055, 0.055);
        return;
    }
    if (sfx_name === 'cancel') {
        play_retro_tone(220, 0.12, 'sawtooth', 0.045, 0, 150);
        return;
    }
    if (sfx_name === 'blip') {
        play_retro_tone(blip_freq, 0.035, 'triangle', 0.04, 0);
        return;
    }
    if (sfx_name === 'coin') {
        play_retro_tone(987.77, 0.06, 'square', 0.05, 0);
        play_retro_tone(1318.51, 0.14, 'square', 0.05, 0.055);
        return;
    }
    if (sfx_name === 'up') {
        play_retro_tone(523.25, 0.07, 'triangle', 0.07, 0);
        play_retro_tone(659.25, 0.07, 'triangle', 0.07, 0.06);
        play_retro_tone(783.99, 0.12, 'triangle', 0.07, 0.12);
        return;
    }
    if (sfx_name === 'down') {
        play_retro_tone(392.0, 0.09, 'triangle', 0.06, 0);
        play_retro_tone(311.13, 0.16, 'triangle', 0.06, 0.08);
        return;
    }
    if (sfx_name === 'ending') {
        play_retro_tone(523.25, 0.14, 'triangle', 0.07, 0);
        play_retro_tone(659.25, 0.14, 'triangle', 0.07, 0.12);
        play_retro_tone(783.99, 0.16, 'triangle', 0.07, 0.24);
        play_retro_tone(1046.5, 0.36, 'triangle', 0.08, 0.38);
    }
}

/**
 * 2026-12-10
 * 배경음악 타이머 틱마다 오르골 음표 한 음을 연주합니다.
 */
function tick_bgm_step() {
    // 함수 내부 상단: 지역 변수 선언 구역
    const note_freq = BGM_NOTES[audio_state.bgm_step_index % BGM_NOTES.length]; // 현재 차례의 오르골 음표 주파수

    // 함수 내부 하단: 음표 재생 및 스텝 인덱스 전진
    if (!audio_state.bgm_enabled) {
        return;
    }
    play_retro_tone(note_freq, 0.36, 'sine', 0.035, 0);
    play_retro_tone(note_freq * 0.5, 0.38, 'triangle', 0.015, 0.02);
    audio_state.bgm_step_index = (audio_state.bgm_step_index + 1) % BGM_NOTES.length;
}

/**
 * 2026-12-10
 * 효과음 활성화 상태를 전환하고 현재 상태를 반환합니다.
 *
 * return:
 *  변경된 효과음 활성 여부(boolean)
 */
function toggle_sfx_setting() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 토글 후 활성화 시 확인음 재생
    audio_state.sfx_enabled = !audio_state.sfx_enabled;
    if (audio_state.sfx_enabled) {
        play_sfx('confirm');
    }
    return audio_state.sfx_enabled;
}

/**
 * 2026-12-10
 * 배경음악(오르골 루프) 재생 상태를 전환하고 현재 상태를 반환합니다.
 *
 * return:
 *  변경된 배경음악 활성 여부(boolean)
 */
function toggle_bgm_setting() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 타이머 시작 또는 정지 처리
    audio_state.bgm_enabled = !audio_state.bgm_enabled;
    if (audio_state.bgm_enabled) {
        ensure_audio_context();
        if (audio_state.bgm_timer_id) {
            clearInterval(audio_state.bgm_timer_id);
        }
        tick_bgm_step();
        audio_state.bgm_timer_id = setInterval(tick_bgm_step, BGM_STEP_MS);
    } else if (audio_state.bgm_timer_id) {
        clearInterval(audio_state.bgm_timer_id);
        audio_state.bgm_timer_id = null;
    }
    return audio_state.bgm_enabled;
}

// 전역 네임스페이스 등록 (오프라인 단일 스크립트 호환용)
window.MH_AUDIO = {
    play_sfx: play_sfx,
    toggle_sfx_setting: toggle_sfx_setting,
    toggle_bgm_setting: toggle_bgm_setting
};
