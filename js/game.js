/* ==========================================================================
   맹혜라 키우기 — 메인 게임 루프 · 상태 관리 · 쯔꾸루 방 탐험 · 프린세스 메이커 스케줄 엔진
   ========================================================================== */

// 1) 모듈 최상단: 상수, DOM 참조 및 전역 게임 상태 선언 구역
const ROOM_BOUNDS = { min_x: 10, max_x: 206, min_y: 30, max_y: 126 }; // 방 내부 캐릭터 이동 가능 픽셀 경계
const WALK_SPEED = 1.6; // 프레임당 캐릭터 도트 이동 속도(px)
const SCHEDULE_SLOT_MS = 1450; // 스케줄 1구간 연출 유지 시간(밀리초)

const ui_refs = {
    title_screen: document.getElementById('title_screen'), // 타이틀 화면 섹션
    create_screen: document.getElementById('create_screen'), // 성별/이름 생성 화면 섹션
    main_screen: document.getElementById('main_screen'), // 메인 육성 화면 섹션
    title_bg_canvas: document.getElementById('title_bg_canvas'), // 타이틀 밤하늘 배경 캔버스
    title_preview_girl: document.getElementById('title_preview_girl'), // 타이틀 여자 도트 미리보기
    title_preview_boy: document.getElementById('title_preview_boy'), // 타이틀 남자 도트 미리보기
    btn_title_new: document.getElementById('btn_title_new'), // 타이틀 새로 시작 버튼
    btn_title_continue: document.getElementById('btn_title_continue'), // 타이틀 이어하기 버튼
    btn_title_endings: document.getElementById('btn_title_endings'), // 타이틀 엔딩 도감 버튼
    continue_meta: document.getElementById('continue_meta'), // 이어하기 저장 요약 텍스트
    ending_count_meta: document.getElementById('ending_count_meta'), // 해금된 엔딩 개수 텍스트
    btn_create_back: document.getElementById('btn_create_back'), // 생성 화면 뒤로가기 버튼
    btn_gender_girl: document.getElementById('btn_gender_girl'), // 성별 여자 선택 카드
    btn_gender_boy: document.getElementById('btn_gender_boy'), // 성별 남자 선택 카드
    create_portrait_girl: document.getElementById('create_portrait_girl'), // 생성 화면 여자 초상화
    create_sprite_girl: document.getElementById('create_sprite_girl'), // 생성 화면 여자 스프라이트
    create_portrait_boy: document.getElementById('create_portrait_boy'), // 생성 화면 남자 초상화
    create_sprite_boy: document.getElementById('create_sprite_boy'), // 생성 화면 남자 스프라이트
    create_form: document.getElementById('create_form'), // 이름 입력 및 시작 제출 폼
    input_char_name: document.getElementById('input_char_name'), // 캐릭터 이름 입력창
    create_error_msg: document.getElementById('create_error_msg'), // 이름 유효성 오류 메시지
    hud_season_badge: document.getElementById('hud_season_badge'), // 상단 계절 배지
    hud_date_text: document.getElementById('hud_date_text'), // 상단 현재 월 텍스트
    hud_mood_badge: document.getElementById('hud_mood_badge'), // 상단 멘탈 상태 배지
    hud_gold_text: document.getElementById('hud_gold_text'), // 상단 소지금 표시 텍스트
    icon_gold_canvas: document.getElementById('icon_gold_canvas'), // 상단 코인 도트 아이콘
    btn_toggle_bgm: document.getElementById('btn_toggle_bgm'), // 배경음 토글 버튼
    btn_toggle_sfx: document.getElementById('btn_toggle_sfx'), // 효과음 토글 버튼
    btn_save_game: document.getElementById('btn_save_game'), // 수동 저장 버튼
    btn_back_title: document.getElementById('btn_back_title'), // 타이틀 복귀 버튼
    room_canvas: document.getElementById('room_canvas'), // 중앙 쯔꾸루 방 탐험 캔버스
    schedule_progress_banner: document.getElementById('schedule_progress_banner'), // 스케줄 진행 상단 배너
    schedule_slot_label: document.getElementById('schedule_slot_label'), // 현재 실행 주차 라벨
    schedule_activity_title: document.getElementById('schedule_activity_title'), // 현재 실행 활동명
    schedule_outcome_badge: document.getElementById('schedule_outcome_badge'), // 활동 성공/대성공 판정 배지
    room_interact_hint: document.getElementById('room_interact_hint'), // 방 하단 조작/오브젝트 안내 문구
    btn_room_interact: document.getElementById('btn_room_interact'), // 인접 오브젝트 조사 버튼
    dialog_box: document.getElementById('dialog_box'), // 하단 쯔꾸루 대사창
    dialog_portrait: document.getElementById('dialog_portrait'), // 대사창 캐릭터 초상화 캔버스
    dialog_outfit_tag: document.getElementById('dialog_outfit_tag'), // 착용 의상 라벨
    dialog_speaker_name: document.getElementById('dialog_speaker_name'), // 화자 이름 표시
    dialog_emotion_label: document.getElementById('dialog_emotion_label'), // 현재 표정 라벨
    dialog_text: document.getElementById('dialog_text'), // 타자기 대사 본문
    dialog_choices: document.getElementById('dialog_choices'), // 대사 선택지 컨테이너
    btn_dialog_next: document.getElementById('btn_dialog_next'), // 다음 대사 진행 버튼
    stat_char_name: document.getElementById('stat_char_name'), // 우측 상태창 캐릭터 이름
    stat_char_subtitle: document.getElementById('stat_char_subtitle'), // 우측 상태창 서브 설명
    stat_care_left: document.getElementById('stat_care_left'), // 이번 달 남은 케어 횟수 배지
    stats_container: document.getElementById('stats_container'), // 8종 파라미터 바 컨테이너
    btn_cmd_schedule: document.getElementById('btn_cmd_schedule'), // 이번 달 스케줄 버튼
    btn_cmd_talk: document.getElementById('btn_cmd_talk'), // 대화/케어 버튼
    btn_cmd_shop: document.getElementById('btn_cmd_shop'), // 상점/옷장 버튼
    btn_cmd_diary: document.getElementById('btn_cmd_diary'), // 성장 일기/도감 버튼
    modal_backdrop: document.getElementById('modal_backdrop'), // 공용 모달 배경 오버레이
    modal_title: document.getElementById('modal_title'), // 공용 모달 제목
    modal_body: document.getElementById('modal_body'), // 공용 모달 본문
    btn_modal_close: document.getElementById('btn_modal_close'), // 공용 모달 닫기 버튼
    toast_banner: document.getElementById('toast_banner') // 하단 알림 토스트 배너
}; // 주요 DOM 요소 참조 테이블

const game_state = {
    active_screen: 'title', // 현재 활성 화면('title' | 'create' | 'main')
    create_gender: 'girl', // 생성 화면에서 선택 중인 성별('girl' | 'boy')
    gender: 'girl', // 확정된 캐릭터 성별('girl' | 'boy')
    name: '맹혜라', // 확정된 캐릭터 이름
    month_index: 0, // 현재 월 인덱스(0~11, 4월~3월)
    gold: window.MH_DATA.STARTING_GOLD, // 현재 보유 골드
    care_left: window.MH_DATA.CARE_LIMIT_PER_MONTH, // 이번 달 남은 케어 횟수
    equipped_outfit: 'hoodie', // 현재 착용 중인 의상 ID
    owned_items: ['hoodie'], // 구매해 보유 중인 장식·의상 ID 목록
    stats: Object.assign({}, window.MH_DATA.INITIAL_STATS), // 현재 8종 캐릭터 스탯
    diary: [], // 성장 일기 기록 배열
    crisis_triggered_months: [], // 스트레스 위기 이벤트가 발동된 월 인덱스 목록
    room_pos: { x: 108, y: 84, dir: 'down', walk_frame: 0 }, // 방 안 캐릭터 좌표 및 방향
    walk_target: null, // 마우스 클릭 이동 목표 지점({ x, y, interact_obj_id })
    is_running_schedule: false, // 월간 스케줄 연출 실행 중 여부
    active_activity_stage: null // 스케줄 실행 중 렌더링할 무대 데이터({ activity, popups })
}; // 전체 육성 진행 상태 객체

const runtime_state = {
    tick: 0, // 글로벌 애니메이션 프레임 카운터
    title_menu_index: 0, // 타이틀 메뉴에서 키보드로 선택 중인 버튼 인덱스
    pressed_keys: {}, // 현재 눌려 있는 키보드 이동 키 맵
    held_dpad_dir: null, // 화면 미니 방향키를 누르고 있는 방향
    selected_schedule_ids: ['illust', 'konbini', 'walk'], // 스케줄 편성창의 3개 슬롯 선택 ID
    active_schedule_slot: 0, // 현재 편집 중인 스케줄 슬롯 인덱스(0~2)
    schedule_filter: 'all', // 스케줄 활동 필터('all' | 'learn' | 'work' | 'rest')
    shop_filter: 'all', // 상점 탭 필터('all' | 'gift' | 'decor' | 'outfit')
    dialog_queue: [], // 대기 중인 대사 항목 큐
    current_dialog: null, // 현재 출력 중인 대사 객체
    typed_chars: 0, // 현재까지 타이핑된 글자 수
    typing_timer_id: null, // 타자기 인터벌 타이머 ID
    toast_timer_id: null, // 토스트 자동 숨김 타이머 ID
    modal_locked: false // 엔딩 등 닫기 제한 모달 여부
}; // 비저장 런타임 보조 상태 객체

// 2) 모듈 하단: 유틸리티, 상태 계산, 화면 갱신, 이벤트 핸들러 함수 구역

/**
 * 2026-12-10
 * 한글 이름의 받침 유무에 따라 올바른 조사를 선택해 반환합니다.
 *
 * param:
 *  word: 조사를 붙일 한글 단어
 *  with_batchim: 받침이 있을 때 붙일 조사(예: '은', '이')
 *  without_batchim: 받침이 없을 때 붙일 조사(예: '는', '가')
 *
 * return:
 *  적절한 조사가 결정된 문자열(string)
 */
function pick_particle(word, with_batchim, without_batchim) {
    // 함수 내부 상단: 마지막 글자 코드 및 받침 판별 변수
    const clean = (word || '').trim(); // 공백 제거 단어
    const last_code = clean.length > 0 ? clean.charCodeAt(clean.length - 1) : 0; // 마지막 문자 유니코드
    let has_batchim = false; // 받침 존재 여부

    // 함수 내부 하단: 한글 음절 범위(0xAC00~0xD7A3) 내 종성 존재 여부 판정
    if (last_code >= 0xac00 && last_code <= 0xd7a3) {
        has_batchim = (last_code - 0xac00) % 28 !== 0;
    }
    return has_batchim ? with_batchim : without_batchim;
}

/**
 * 2026-12-10
 * 템플릿 문장의 `{name}` 및 `은(는)`, `이(가)` 표기를 캐릭터 이름에 맞춰 자연스럽게 치환합니다.
 *
 * param:
 *  template: 치환할 원문 문자열
 *
 * return:
 *  캐릭터 이름과 조사가 반영된 문장(string)
 */
function format_text_with_name(template) {
    // 함수 내부 상단: 캐릭터 이름 및 조사 계산 변수
    const name = game_state.name || '맹혜라'; // 현재 캐릭터 이름
    const p_eun = pick_particle(name, '은', '는'); // 주격 보조사 은/는
    const p_i = pick_particle(name, '이', '가'); // 주격 조사 이/가
    const p_eul = pick_particle(name, '을', '를'); // 목적격 조사 을/를

    // 함수 내부 하단: 플레이스홀더 및 괄호형 조사 일괄 치환
    return (template || '')
        .replace(/\{name\}은\(는\)/g, name + p_eun)
        .replace(/\{name\}이\(가\)/g, name + p_i)
        .replace(/\{name\}을\(를\)/g, name + p_eul)
        .replace(/\{name\}/g, name);
}

/**
 * 2026-12-10
 * 숫자를 지정한 최소~최대 범위 안으로 제한합니다.
 *
 * param:
 *  val: 제한할 숫자
 *  min_val: 최솟값
 *  max_val: 최댓값
 *
 * return:
 *  범위가 보정된 정수 값(number)
 */
function clamp_num(val, min_val, max_val) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 상하한 클램핑 반환
    return Math.max(min_val, Math.min(max_val, Math.round(val)));
}

/**
 * 2026-12-10
 * 화면 하단에 짧은 알림 토스트 배너를 띄웁니다.
 *
 * param:
 *  message: 표시할 안내 문구
 */
function show_toast(message) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 기존 타이머 정리 후 메시지 표시 및 2.4초 뒤 숨김
    if (!ui_refs.toast_banner) {
        return;
    }
    if (runtime_state.toast_timer_id) {
        clearTimeout(runtime_state.toast_timer_id);
    }
    ui_refs.toast_banner.textContent = message;
    ui_refs.toast_banner.hidden = false;
    runtime_state.toast_timer_id = setTimeout(hide_toast_banner, 2400);
}

/**
 * 2026-12-10
 * 알림 토스트 배너를 숨깁니다.
 */
function hide_toast_banner() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 토스트 요소 숨김 처리
    if (ui_refs.toast_banner) {
        ui_refs.toast_banner.hidden = true;
    }
}

/**
 * 2026-12-10
 * 현재 스탯 상태를 바탕으로 캐릭터의 멘탈 무드 상태와 뱃지 클래스를 계산합니다.
 *
 * return:
 *  { label, badge_class, emotion } 무드 요약 객체
 */
function compute_mood_summary() {
    // 함수 내부 상단: 스트레스 및 과몰입 현재 수치
    const stress = game_state.stats.stress; // 현재 스트레스
    const obsession = game_state.stats.obsession; // 현재 과몰입 수치
    const trust = game_state.stats.trust; // 현재 신뢰도

    // 함수 내부 하단: 위기/과몰입/새벽감성/안정 상태 판별
    if (stress >= 80) {
        return { label: '상태: 멘붕주의', badge_class: 'is-crisis', emotion: 'gloom' };
    }
    if (obsession >= 70) {
        return { label: '상태: 과몰입', badge_class: 'is-obsess', emotion: 'obsess' };
    }
    if (stress >= 55) {
        return { label: '상태: 새벽감성', badge_class: 'is-emo', emotion: 'sleepy' };
    }
    if (trust >= 65) {
        return { label: '상태: 따스함', badge_class: 'is-calm', emotion: 'happy' };
    }
    return { label: '상태: 안정', badge_class: 'is-calm', emotion: 'normal' };
}

/**
 * 2026-12-10
 * 감정 코드에 대응하는 한글 표정 라벨을 반환합니다.
 *
 * param:
 *  emotion: 표정 코드('normal', 'happy', 'gloom', 'obsess', 'shy', 'sleepy')
 *
 * return:
 *  한글 표정 문자열(string)
 */
function get_emotion_korean(emotion) {
    // 함수 내부 상단: 감정 코드별 라벨 매핑 테이블
    const map = {
        normal: '평온',
        happy: '반짝임',
        gloom: '우울·새벽',
        obsess: '과몰입 ♥',
        shy: '두근·홍조',
        sleepy: '나른함'
    }; // 표정 코드별 한글 표시명

    // 함수 내부 하단: 매핑된 문자열 또는 기본값 반환
    return map[emotion] || '평온';
}

/**
 * 2026-12-10
 * 현재 게임 상태에 스탯 변화량을 적용하고 변동 요약 문자열 배열을 반환합니다.
 *
 * param:
 *  effects: 스탯 키와 가감 수치 객체
 *  multiplier: 대성공·실패 등에 따른 배율(기본 1)
 *
 * return:
 *  화면 팝업/로그용 변동 요약 배열(Array)
 */
function apply_stat_effects(effects, multiplier) {
    // 함수 내부 상단: 배율, 결과 배열, 반복 키 변수
    const factor = typeof multiplier === 'number' ? multiplier : 1; // 효과 배율
    const summary_list = []; // 반환할 변동 요약 목록
    const stat_map = {}; // 스탯 키별 이름/색상 조회 맵
    let i = 0; // 루프 인덱스
    let key = ''; // 스탯 키
    let raw_delta = 0; // 계산된 가감량
    let prev_val = 0; // 변경 전 수치

    // 함수 내부 하단: 각 스탯에 배율 적용 후 0~100 범위로 보정
    for (i = 0; i < window.MH_DATA.STAT_DEFS.length; i += 1) {
        stat_map[window.MH_DATA.STAT_DEFS[i].key] = window.MH_DATA.STAT_DEFS[i];
    }

    for (key in effects) {
        if (Object.prototype.hasOwnProperty.call(effects, key) && stat_map[key]) {
            raw_delta = effects[key];
            // 스트레스 감소나 마이너스 효과는 실패 배율에 의해 덜 깎이지 않도록 처리
            if (raw_delta > 0) {
                raw_delta = Math.max(1, Math.round(raw_delta * factor));
            } else if (raw_delta < 0) {
                raw_delta = Math.round(raw_delta);
            }
            prev_val = game_state.stats[key] || 0;
            game_state.stats[key] = clamp_num(prev_val + raw_delta, 0, 100);
            if (raw_delta !== 0) {
                summary_list.push({
                    key: key,
                    delta: raw_delta,
                    text: stat_map[key].label + (raw_delta > 0 ? ' +' + raw_delta : ' ' + raw_delta),
                    color: (key === 'stress' ? raw_delta < 0 : raw_delta > 0) ? '#86efac' : '#fda4af'
                });
            }
        }
    }
    return summary_list;
}

/**
 * 2026-12-10
 * 성장 일기 배열에 현재 월과 함께 새 기록을 추가합니다.
 *
 * param:
 *  text: 일기 내용 문자열
 */
function add_diary_entry(text) {
    // 함수 내부 상단: 현재 월 정보
    const month_info = window.MH_DATA.MONTHS_INFO[game_state.month_index] || window.MH_DATA.MONTHS_INFO[0]; // 현재 월 메타데이터

    // 함수 내부 하단: 최신 기록이 상단에 오도록 prepend
    game_state.diary.unshift('[' + month_info.month + '월] ' + format_text_with_name(text));
    if (game_state.diary.length > 40) {
        game_state.diary.pop();
    }
}

/**
 * 2026-12-10
 * localStorage에서 해금된 엔딩 ID 목록을 불러옵니다.
 *
 * return:
 *  해금된 엔딩 ID 문자열 배열(Array)
 */
function load_unlocked_endings() {
    // 함수 내부 상단: 저장 문자열 변수
    let raw = null; // localStorage 조회 문자열

    // 함수 내부 하단: JSON 파싱 및 배열 보장
    try {
        raw = localStorage.getItem(window.MH_DATA.ENDINGS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (err) {
        return [];
    }
}

/**
 * 2026-12-10
 * 새 엔딩 ID를 localStorage 도감 목록에 저장합니다.
 *
 * param:
 *  ending_id: 해금된 엔딩 ID
 */
function save_unlocked_ending(ending_id) {
    // 함수 내부 상단: 기존 해금 목록
    const list = load_unlocked_endings(); // 저장된 엔딩 ID 배열

    // 함수 내부 하단: 중복 방지 후 저장
    if (list.indexOf(ending_id) === -1) {
        list.push(ending_id);
        try {
            localStorage.setItem(window.MH_DATA.ENDINGS_STORAGE_KEY, JSON.stringify(list));
        } catch (err) {
            // 저장 용량 제한 예외 무시
        }
    }
}

/**
 * 2026-12-10
 * 현재 육성 진행 상태를 localStorage에 저장합니다.
 *
 * param:
 *  silent: 토스트 안내를 생략할지 여부(boolean)
 */
function save_game_to_storage(silent) {
    // 함수 내부 상단: 직렬화할 스냅샷 객체
    const snapshot = {
        gender: game_state.gender,
        name: game_state.name,
        month_index: game_state.month_index,
        gold: game_state.gold,
        care_left: game_state.care_left,
        equipped_outfit: game_state.equipped_outfit,
        owned_items: game_state.owned_items,
        stats: game_state.stats,
        diary: game_state.diary,
        crisis_triggered_months: game_state.crisis_triggered_months
    }; // 저장 데이터 스냅샷

    // 함수 내부 하단: JSON 직렬화 및 토스트 알림
    try {
        localStorage.setItem(window.MH_DATA.SAVE_STORAGE_KEY, JSON.stringify(snapshot));
        if (!silent) {
            window.MH_AUDIO.play_sfx('confirm');
            show_toast('진행 상황이 저장되었습니다!');
        }
        refresh_title_meta();
    } catch (err) {
        if (!silent) {
            show_toast('저장에 실패했습니다.');
        }
    }
}

/**
 * 2026-12-10
 * localStorage에서 저장된 게임 데이터를 읽어 반환합니다.
 *
 * return:
 *  저장 스냅샷 객체 또는 null(object|null)
 */
function load_game_from_storage() {
    // 함수 내부 상단: 저장 원시 문자열
    let raw = null; // localStorage 조회 값

    // 함수 내부 하단: 파싱 및 유효성 확인
    try {
        raw = localStorage.getItem(window.MH_DATA.SAVE_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (err) {
        return null;
    }
}

/**
 * 2026-12-10
 * 타이틀 화면의 이어하기 요약과 해금 엔딩 개수를 최신화합니다.
 */
function refresh_title_meta() {
    // 함수 내부 상단: 저장 데이터 및 엔딩 목록
    const saved = load_game_from_storage(); // 저장된 게임 상태
    const unlocked = load_unlocked_endings(); // 해금된 엔딩 목록
    let month_info = null; // 저장 시점 월 정보

    // 함수 내부 하단: 타이틀 메뉴 버튼 상태 및 보조 라벨 업데이트
    if (saved && saved.name) {
        month_info = window.MH_DATA.MONTHS_INFO[saved.month_index] || window.MH_DATA.MONTHS_INFO[0];
        ui_refs.btn_title_continue.disabled = false;
        ui_refs.continue_meta.textContent = saved.name + ' · ' + month_info.month + '월';
    } else {
        ui_refs.btn_title_continue.disabled = true;
        ui_refs.continue_meta.textContent = '기록 없음';
    }

    ui_refs.ending_count_meta.textContent = unlocked.length + ' / ' + window.MH_DATA.ENDINGS.length;
}

/**
 * 2026-12-10
 * 활성 화면을 전환합니다('title' | 'create' | 'main').
 *
 * param:
 *  screen_name: 전환할 대상 화면 키
 */
function switch_screen(screen_name) {
    // 함수 내부 상단: 화면 매핑 객체
    const screens = {
        title: ui_refs.title_screen,
        create: ui_refs.create_screen,
        main: ui_refs.main_screen
    }; // 화면 키별 DOM 섹션 매핑
    let key = ''; // 순회 키

    // 함수 내부 하단: 해당 섹션만 is-active 클래스 활성화
    game_state.active_screen = screen_name;
    for (key in screens) {
        if (Object.prototype.hasOwnProperty.call(screens, key) && screens[key]) {
            screens[key].classList.toggle('is-active', key === screen_name);
        }
    }
    if (screen_name === 'title') {
        refresh_title_meta();
    }
}

/**
 * 2026-12-10
 * 상단 HUD, 우측 스탯 게이지 8종, 착용 의상 라벨, 커맨드 버튼 상태를 한 번에 갱신합니다.
 */
function render_hud_and_stats() {
    // 함수 내부 상단: 현재 월 메타데이터, 무드 요약, 의상 데이터, 스탯 HTML 조립 변수
    const month_info = window.MH_DATA.MONTHS_INFO[game_state.month_index] || window.MH_DATA.MONTHS_INFO[0]; // 현재 월 정보
    const mood = compute_mood_summary(); // 현재 멘탈 상태 요약
    const outfit_item = find_shop_item(game_state.equipped_outfit); // 착용 중인 의상 아이템
    let stats_html = ''; // 스탯 바 마크업 누적 문자열
    let i = 0; // 루프 인덱스
    let def = null; // 현재 스탯 정의
    let val = 0; // 현재 스탯 값

    // 함수 내부 하단: 상단 정보바·사이드바·커맨드 잠금 상태 일괄 업데이트
    ui_refs.hud_season_badge.textContent = month_info.icon + ' ' + month_info.label;
    ui_refs.hud_date_text.textContent = month_info.month + '월 (' + (game_state.month_index + 1) + ' / ' + window.MH_DATA.TOTAL_MONTHS + '개월)';
    ui_refs.hud_mood_badge.textContent = mood.label;
    ui_refs.hud_mood_badge.className = 'mood-badge ' + mood.badge_class;
    ui_refs.hud_gold_text.textContent = game_state.gold.toLocaleString('ko-KR') + ' G';

    ui_refs.stat_char_name.textContent = game_state.name;
    ui_refs.stat_char_subtitle.textContent = (game_state.gender === 'girl' ? '여' : '남') + ' · ' + (game_state.month_index + 1) + '개월차';
    ui_refs.stat_care_left.textContent = '이번 달 케어 ' + game_state.care_left + '회';
    ui_refs.dialog_outfit_tag.textContent = outfit_item && outfit_item.short_label ? outfit_item.short_label : '기본';

    for (i = 0; i < window.MH_DATA.STAT_DEFS.length; i += 1) {
        def = window.MH_DATA.STAT_DEFS[i];
        val = game_state.stats[def.key] || 0;
        stats_html +=
            '<div class="stat-row">' +
                '<div class="stat-row-top">' +
                    '<span class="stat-label-wrap">' + def.icon + ' ' + def.label + '</span>' +
                    '<span class="stat-val">' + val + '</span>' +
                '</div>' +
                '<div class="stat-bar-track">' +
                    '<div class="stat-bar-fill" style="width:' + clamp_num(val, 0, 100) + '%; background:' + def.color + ';"></div>' +
                '</div>' +
            '</div>';
    }
    ui_refs.stats_container.innerHTML = stats_html;

    // 스케줄 실행 중일 때는 행동 커맨드 버튼 비활성화
    ui_refs.btn_cmd_schedule.disabled = game_state.is_running_schedule;
    ui_refs.btn_cmd_talk.disabled = game_state.is_running_schedule;
    ui_refs.btn_cmd_shop.disabled = game_state.is_running_schedule;
    ui_refs.btn_cmd_diary.disabled = game_state.is_running_schedule;
}

/**
 * 2026-12-10
 * ID로 상점 아이템 객체를 찾아 반환합니다.
 *
 * param:
 *  item_id: 찾을 아이템 ID
 *
 * return:
 *  아이템 객체 또는 null(object|null)
 */
function find_shop_item(item_id) {
    // 함수 내부 상단: 루프 인덱스
    let i = 0; // 탐색 인덱스

    // 함수 내부 하단: 일치하는 아이템 반환
    for (i = 0; i < window.MH_DATA.SHOP_ITEMS.length; i += 1) {
        if (window.MH_DATA.SHOP_ITEMS[i].id === item_id) {
            return window.MH_DATA.SHOP_ITEMS[i];
        }
    }
    return null;
}

/**
 * 2026-12-10
 * ID로 스케줄 활동 객체를 찾아 반환합니다.
 *
 * param:
 *  activity_id: 찾을 활동 ID
 *
 * return:
 *  활동 객체 또는 기본 첫 번째 활동(object)
 */
function find_activity(activity_id) {
    // 함수 내부 상단: 루프 인덱스
    let i = 0; // 탐색 인덱스

    // 함수 내부 하단: 일치하는 활동 반환
    for (i = 0; i < window.MH_DATA.ACTIVITIES.length; i += 1) {
        if (window.MH_DATA.ACTIVITIES[i].id === activity_id) {
            return window.MH_DATA.ACTIVITIES[i];
        }
    }
    return window.MH_DATA.ACTIVITIES[0];
}

/**
 * 2026-12-10
 * 대사 큐를 설정하고 첫 번째 대사를 타자기 효과로 출력하기 시작합니다.
 *
 * param:
 *  entries: 대사 객체 배열([{ speaker, emotion, text, choices }])
 */
function start_dialogue_sequence(entries) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 큐 적재 후 첫 대사 출력 시작
    if (!entries || entries.length === 0) {
        return;
    }
    runtime_state.dialog_queue = entries.slice();
    advance_dialogue_queue();
}

/**
 * 2026-12-10
 * 현재 타자기 대사를 즉시 끝내거나, 이미 끝났다면 다음 대사 큐로 넘어갑니다.
 */
function step_or_advance_dialogue() {
    // 함수 내부 상단: 현재 대사의 완성 문장 길이
    let full_len = 0; // 현재 대사 전체 길이

    // 함수 내부 하단: 타이핑 중이면 전체 노출, 선택지가 없으면 다음 큐 진행
    if (!runtime_state.current_dialog) {
        return;
    }
    full_len = runtime_state.current_dialog.formatted_text.length;
    if (runtime_state.typed_chars < full_len) {
        finish_typing_immediately();
        return;
    }
    if (runtime_state.current_dialog.choices && runtime_state.current_dialog.choices.length > 0) {
        return;
    }
    if (runtime_state.dialog_queue.length > 0) {
        window.MH_AUDIO.play_sfx('cursor');
        advance_dialogue_queue();
    }
}

/**
 * 2026-12-10
 * 대기 중인 다음 대사 항목을 꺼내 화면에 타이핑하기 시작합니다.
 */
function advance_dialogue_queue() {
    // 함수 내부 상단: 큐에서 꺼낸 대사 항목 및 화자 이름
    const next_entry = runtime_state.dialog_queue.shift(); // 다음 대사 항목
    const mood = compute_mood_summary(); // 기본 감정 참조용 무드

    // 함수 내부 하단: 대사 상태 세팅 및 타이핑 타이머 가동
    if (!next_entry) {
        ui_refs.btn_dialog_next.hidden = true;
        return;
    }
    if (runtime_state.typing_timer_id) {
        clearInterval(runtime_state.typing_timer_id);
        runtime_state.typing_timer_id = null;
    }

    runtime_state.current_dialog = {
        speaker: next_entry.speaker || game_state.name,
        emotion: next_entry.emotion || mood.emotion,
        formatted_text: format_text_with_name(next_entry.text),
        choices: next_entry.choices || null
    };
    runtime_state.typed_chars = 0;

    ui_refs.dialog_speaker_name.textContent = runtime_state.current_dialog.speaker;
    ui_refs.dialog_emotion_label.textContent = get_emotion_korean(runtime_state.current_dialog.emotion);
    ui_refs.dialog_text.textContent = '';
    ui_refs.dialog_choices.innerHTML = '';
    ui_refs.dialog_choices.hidden = true;
    ui_refs.btn_dialog_next.hidden = true;

    runtime_state.typing_timer_id = setInterval(tick_dialogue_typing, 24);
}

/**
 * 2026-12-10
 * 타자기 인터벌 틱마다 대사 글자를 한 글자씩 추가로 노출합니다.
 */
function tick_dialogue_typing() {
    // 함수 내부 상단: 현재 대사 문자열 및 길이
    const dlg = runtime_state.current_dialog; // 현재 출력 중인 대사 객체
    let full_text = ''; // 완성 문장

    // 함수 내부 하단: 1글자씩 누적 출력 및 3글자마다 보이스 블립 재생
    if (!dlg) {
        clearInterval(runtime_state.typing_timer_id);
        runtime_state.typing_timer_id = null;
        return;
    }
    full_text = dlg.formatted_text;
    runtime_state.typed_chars += 1;
    ui_refs.dialog_text.textContent = full_text.slice(0, runtime_state.typed_chars);

    if (runtime_state.typed_chars % 3 === 1) {
        window.MH_AUDIO.play_sfx('blip', game_state.gender);
    }

    if (runtime_state.typed_chars >= full_text.length) {
        finish_typing_immediately();
    }
}

/**
 * 2026-12-10
 * 현재 대사 문장을 즉시 전부 출력하고 선택지 또는 다음 버튼을 노출합니다.
 */
function finish_typing_immediately() {
    // 함수 내부 상단: 현재 대사 객체 및 선택지 루프 변수
    const dlg = runtime_state.current_dialog; // 현재 출력 대사
    let i = 0; // 선택지 버튼 인덱스
    let btn = null; // 생성된 선택지 버튼 요소

    // 함수 내부 하단: 타이머 중지 후 선택지/다음 버튼 렌더링
    if (runtime_state.typing_timer_id) {
        clearInterval(runtime_state.typing_timer_id);
        runtime_state.typing_timer_id = null;
    }
    if (!dlg) {
        return;
    }
    runtime_state.typed_chars = dlg.formatted_text.length;
    ui_refs.dialog_text.textContent = dlg.formatted_text;

    if (dlg.choices && dlg.choices.length > 0) {
        ui_refs.dialog_choices.innerHTML = '';
        for (i = 0; i < dlg.choices.length; i += 1) {
            btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'dialog-choice-btn';
            btn.textContent = '▶ ' + dlg.choices[i].label;
            btn.dataset.choiceIndex = String(i);
            btn.addEventListener('click', handle_dialogue_choice_click);
            ui_refs.dialog_choices.appendChild(btn);
        }
        ui_refs.dialog_choices.hidden = false;
        ui_refs.btn_dialog_next.hidden = true;
    } else if (runtime_state.dialog_queue.length > 0) {
        ui_refs.dialog_choices.hidden = true;
        ui_refs.btn_dialog_next.hidden = false;
    } else {
        ui_refs.dialog_choices.hidden = true;
        ui_refs.btn_dialog_next.hidden = true;
    }
}

/**
 * 2026-12-10
 * 대화창 선택지 버튼 클릭 시 해당 선택지의 스탯 효과와 후속 대사를 실행합니다.
 *
 * param:
 *  event: 클릭 이벤트 객체
 */
function handle_dialogue_choice_click(event) {
    // 함수 내부 상단: 선택지 인덱스 및 선택지 객체
    const idx = Number(event.currentTarget.dataset.choiceIndex); // 클릭된 선택지 인덱스
    const dlg = runtime_state.current_dialog; // 현재 대사 객체
    const choice = dlg && dlg.choices ? dlg.choices[idx] : null; // 선택된 옵션 객체

    // 함수 내부 하단: 선택지 숨김, 효과 반영, 콜백/반응 대사 연결
    event.stopPropagation();
    if (!choice) {
        return;
    }
    window.MH_AUDIO.play_sfx('confirm');
    ui_refs.dialog_choices.hidden = true;
    dlg.choices = null;

    if (choice.effects) {
        apply_stat_effects(choice.effects, 1);
        render_hud_and_stats();
    }
    if (choice.diary) {
        add_diary_entry(choice.diary);
    }
    if (typeof choice.on_select === 'function') {
        choice.on_select();
    }
    if (choice.reply) {
        start_dialogue_sequence([
            {
                emotion: choice.reply_emotion || 'happy',
                text: choice.reply
            }
        ]);
    } else {
        step_or_advance_dialogue();
    }
}

/**
 * 2026-12-10
 * 공용 모달 창을 열어 제목·본문·닫기 잠금 여부를 설정합니다.
 *
 * param:
 *  title: 모달 제목 문자열
 *  html_content: 모달 본문 HTML 문자열
 *  locked: 닫기 버튼과 ESC로 닫기를 막을지 여부(boolean)
 */
function open_modal(title, html_content, locked) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 모달 내용 채우기 및 가시화
    runtime_state.modal_locked = Boolean(locked);
    ui_refs.modal_title.textContent = title;
    ui_refs.modal_body.innerHTML = html_content;
    ui_refs.btn_modal_close.hidden = runtime_state.modal_locked;
    ui_refs.modal_backdrop.hidden = false;
}

/**
 * 2026-12-10
 * 열려 있는 공용 모달 창을 닫습니다.
 */
function close_modal() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 닫기 잠금 모달이 아닐 때만 숨김 처리
    if (runtime_state.modal_locked) {
        return;
    }
    window.MH_AUDIO.play_sfx('cursor');
    ui_refs.modal_backdrop.hidden = true;
    ui_refs.modal_body.innerHTML = '';
}

/**
 * 2026-12-10
 * 이번 달 3칸 스케줄 편성 모달 UI를 렌더링해 엽니다.
 */
function open_schedule_modal() {
    // 함수 내부 상단: 현재 월 정보, 예상 비용/수입, 슬롯 HTML, 필터 탭 HTML, 활동 카드 HTML 변수
    const month_info = window.MH_DATA.MONTHS_INFO[game_state.month_index] || window.MH_DATA.MONTHS_INFO[0]; // 현재 월 정보
    let net_gold_delta = 0; // 3개 슬롯 합산 골드 변동량
    let slots_html = '<div class="schedule-slots-row">'; // 상단 초순·중순·하순 슬롯 HTML
    let tabs_html = ''; // 카테고리 필터 탭 HTML
    let cards_html = '<div class="cards-grid">'; // 활동 카드 목록 HTML
    let i = 0; // 반복 인덱스
    let act = null; // 현재 활동 객체
    let filter_list = [
        { id: 'all', label: '전체 보기' },
        { id: 'learn', label: '배움 · 스타일' },
        { id: 'work', label: '아르바이트' },
        { id: 'rest', label: '휴식 · 케어' }
    ]; // 활동 카테고리 탭 정의
    let body_html = ''; // 최종 모달 본문 마크업

    // 함수 내부 하단: 선택된 슬롯 비용 계산 및 카드 렌더링 후 동적 이벤트 바인딩
    if (game_state.is_running_schedule) {
        return;
    }
    window.MH_AUDIO.play_sfx('confirm');

    for (i = 0; i < 3; i += 1) {
        act = find_activity(runtime_state.selected_schedule_ids[i]);
        net_gold_delta -= act.cost;
        slots_html +=
            '<button type="button" class="schedule-slot-card ' + (runtime_state.active_schedule_slot === i ? 'is-active' : '') + '" data-slot-idx="' + i + '">' +
                '<span class="slot-period">' + window.MH_DATA.SCHEDULE_PERIODS[i] + '</span>' +
                '<strong class="slot-chosen-name">' + act.icon + ' ' + act.name + '</strong>' +
                '<span class="slot-chosen-meta">' + format_cost_label(act.cost) + '</span>' +
            '</button>';
    }
    slots_html += '</div>';

    tabs_html = '<div class="activity-tabs">';
    for (i = 0; i < filter_list.length; i += 1) {
        tabs_html +=
            '<button type="button" class="tab-btn ' + (runtime_state.schedule_filter === filter_list[i].id ? 'is-active' : '') + '" data-filter-id="' + filter_list[i].id + '">' +
                filter_list[i].label +
            '</button>';
    }
    tabs_html += '</div>';

    for (i = 0; i < window.MH_DATA.ACTIVITIES.length; i += 1) {
        act = window.MH_DATA.ACTIVITIES[i];
        if (runtime_state.schedule_filter !== 'all' && act.category !== runtime_state.schedule_filter) {
            continue;
        }
        cards_html +=
            '<button type="button" class="action-card" data-act-id="' + act.id + '">' +
                '<div class="action-card-head">' +
                    '<strong class="action-card-title">' + act.icon + ' ' + act.name + '</strong>' +
                    '<span class="action-cost-tag ' + get_cost_tag_class(act.cost) + '">' + format_cost_label(act.cost) + '</span>' +
                '</div>' +
                '<div class="action-card-desc">' + act.desc + '</div>' +
                '<div class="action-effects-line">' + format_effects_line(act.effects) + '</div>' +
            '</button>';
    }
    cards_html += '</div>';

    body_html =
        '<p style="margin:0; font-size:13px; color:#d8b4fe;">' +
            month_info.icon + ' <strong>' + month_info.month + '월 스케줄</strong>: 슬롯(초순/중순/하순)을 클릭한 뒤 아래 활동을 배정하세요.' +
            (game_state.stats.stress >= 80 ? ' <span style="color:#fda4af;">(주의: 스트레스가 높아 휴식이 필요합니다!)</span>' : '') +
        '</p>' +
        slots_html +
        tabs_html +
        cards_html +
        '<div class="modal-footer">' +
            '<span style="font-size:13px;">예상 자금 변동: <strong style="color:' + (net_gold_delta >= 0 ? '#fde047' : '#fda4af') + ';">' +
                (net_gold_delta >= 0 ? '+' : '') + net_gold_delta.toLocaleString('ko-KR') + ' G' +
            '</strong> (보유: ' + game_state.gold.toLocaleString('ko-KR') + ' G)</span>' +
            '<button type="button" id="btn_run_month_schedule" class="rpg-primary-btn">한 달 스케줄 실행 ▶</button>' +
        '</div>';

    open_modal(month_info.month + '월 스케줄 편성', body_html, false);
    bind_schedule_modal_events(net_gold_delta);
}

/**
 * 2026-12-10
 * 스케줄 모달 내부 슬롯 선택, 필터 탭, 활동 카드, 실행 버튼 이벤트를 연결합니다.
 *
 * param:
 *  net_gold_delta: 3개 슬롯 합산 골드 변동량
 */
function bind_schedule_modal_events(net_gold_delta) {
    // 함수 내부 상단: 동적 생성된 버튼 그룹 및 실행 버튼
    const slot_btns = ui_refs.modal_body.querySelectorAll('.schedule-slot-card'); // 3개 슬롯 버튼
    const tab_btns = ui_refs.modal_body.querySelectorAll('.tab-btn'); // 카테고리 필터 탭 버튼
    const act_btns = ui_refs.modal_body.querySelectorAll('.action-card'); // 활동 선택 카드 버튼
    const run_btn = document.getElementById('btn_run_month_schedule'); // 한 달 실행 버튼
    let i = 0; // 루프 인덱스

    // 함수 내부 하단: 각 버튼에 명명된 핸들러 연결 및 자금 부족 시 실행 비활성화
    for (i = 0; i < slot_btns.length; i += 1) {
        slot_btns[i].addEventListener('click', handle_schedule_slot_click);
    }
    for (i = 0; i < tab_btns.length; i += 1) {
        tab_btns[i].addEventListener('click', handle_schedule_tab_click);
    }
    for (i = 0; i < act_btns.length; i += 1) {
        act_btns[i].addEventListener('click', handle_schedule_activity_pick);
    }
    if (run_btn) {
        if (game_state.gold + net_gold_delta < 0) {
            run_btn.disabled = true;
            run_btn.textContent = '소지금이 부족합니다';
        }
        run_btn.addEventListener('click', handle_schedule_execute_click);
    }
}

/**
 * 2026-12-10
 * 스케줄 편집 대상 슬롯(초순/중순/하순)을 변경합니다.
 *
 * param:
 *  event: 슬롯 클릭 이벤트 객체
 */
function handle_schedule_slot_click(event) {
    // 함수 내부 상단: 선택된 슬롯 인덱스
    const idx = Number(event.currentTarget.dataset.slotIdx); // 클릭된 슬롯 번호

    // 함수 내부 하단: 편집 슬롯 변경 후 모달 재렌더
    window.MH_AUDIO.play_sfx('cursor');
    runtime_state.active_schedule_slot = idx;
    open_schedule_modal();
}

/**
 * 2026-12-10
 * 스케줄 활동 목록의 카테고리 필터 탭을 전환합니다.
 *
 * param:
 *  event: 탭 클릭 이벤트 객체
 */
function handle_schedule_tab_click(event) {
    // 함수 내부 상단: 필터 ID
    const filter_id = event.currentTarget.dataset.filterId; // 선택된 카테고리 ID

    // 함수 내부 하단: 필터 상태 갱신 후 모달 재렌더
    window.MH_AUDIO.play_sfx('cursor');
    runtime_state.schedule_filter = filter_id;
    open_schedule_modal();
}

/**
 * 2026-12-10
 * 활동 카드를 클릭하면 현재 활성 슬롯에 배정하고 다음 슬롯으로 커서를 옮깁니다.
 *
 * param:
 *  event: 활동 카드 클릭 이벤트 객체
 */
function handle_schedule_activity_pick(event) {
    // 함수 내부 상단: 선택한 활동 ID
    const act_id = event.currentTarget.dataset.actId; // 선택된 활동 ID

    // 함수 내부 하단: 슬롯 배정 및 다음 슬롯 자동 포커스
    window.MH_AUDIO.play_sfx('confirm');
    runtime_state.selected_schedule_ids[runtime_state.active_schedule_slot] = act_id;
    runtime_state.active_schedule_slot = (runtime_state.active_schedule_slot + 1) % 3;
    open_schedule_modal();
}

/**
 * 2026-12-10
 * 편성된 3개 슬롯 스케줄의 순차 애니메이션 실행을 시작합니다.
 */
function handle_schedule_execute_click() {
    // 함수 내부 상단: 선택된 3개의 활동 객체 배열
    const plan = [
        find_activity(runtime_state.selected_schedule_ids[0]),
        find_activity(runtime_state.selected_schedule_ids[1]),
        find_activity(runtime_state.selected_schedule_ids[2])
    ]; // 이번 달 실행할 3구간 활동 목록

    // 함수 내부 하단: 모달 닫기 및 순차 스케줄 실행기 호출
    close_modal();
    run_monthly_schedule_sequence(plan, 0);
}

/**
 * 2026-12-10
 * 한 달의 3개 스케줄 구간을 순차적으로 실행하며 픽셀 연출·효과음·스탯 변동을 적용합니다.
 *
 * param:
 *  plan: 3개 활동 객체 배열
 *  slot_idx: 현재 실행 중인 구간 인덱스(0~2)
 */
function run_monthly_schedule_sequence(plan, slot_idx) {
    // 함수 내부 상단: 현재 구간 활동, 성공 판정 확률, 배율, 변동 요약 변수
    const act = plan[slot_idx]; // 현재 실행 활동
    const stress = game_state.stats.stress; // 현재 스트레스
    const stamina = game_state.stats.stamina; // 현재 체력
    const roll = Math.random(); // 난수 판정 값(0~1)
    let multiplier = 1; // 스탯 증감 배율
    let outcome_text = '성공'; // 배너 표시 결과 문구
    let popups = []; // 스테이지 위 팝업 텍스트 배열
    let diary_note = ''; // 일기장 기록 문구

    // 함수 내부 하단: 3구간 완료 시 월말 정산으로 넘어가고, 아니면 현재 구간 연출 실행
    if (slot_idx >= plan.length) {
        finish_month_transition();
        return;
    }

    game_state.is_running_schedule = true;
    render_hud_and_stats();

    // 자금 정산 (알바는 수입, 배움/클리닉은 지출)
    game_state.gold = Math.max(0, game_state.gold - act.cost);
    if (act.cost < 0) {
        window.MH_AUDIO.play_sfx('coin');
    }

    // 휴식 외 활동에서 스트레스/체력에 따른 대성공·실패 판정
    if (act.category !== 'rest') {
        if (stress >= 85 && roll < 0.55) {
            multiplier = 0.5;
            outcome_text = '멘탈 흔들림…';
            window.MH_AUDIO.play_sfx('down');
        } else if (stamina >= 60 && stress <= 50 && roll < 0.28) {
            multiplier = 1.4;
            outcome_text = '대성공 ★';
            window.MH_AUDIO.play_sfx('up');
        } else {
            window.MH_AUDIO.play_sfx('up');
        }
    } else {
        window.MH_AUDIO.play_sfx('up');
        outcome_text = '마음 회복 ♥';
    }

    popups = apply_stat_effects(act.effects, multiplier);
    if (act.cost < 0) {
        popups.unshift({
            text: '+' + Math.abs(act.cost) + 'G',
            color: '#fde047'
        });
    }

    game_state.active_activity_stage = {
        activity: act,
        popups: popups,
        start_tick: runtime_state.tick
    };

    ui_refs.schedule_slot_label.textContent = window.MH_DATA.SCHEDULE_PERIODS[slot_idx];
    ui_refs.schedule_activity_title.textContent = act.icon + ' ' + act.name;
    ui_refs.schedule_outcome_badge.textContent = outcome_text;
    ui_refs.schedule_progress_banner.hidden = false;

    diary_note = window.MH_DATA.SCHEDULE_PERIODS[slot_idx] + ' [' + act.name + '] ' + act.diary_text;
    if (slot_idx === 0) {
        add_diary_entry(diary_note);
    }

    start_dialogue_sequence([
        {
            emotion: act.category === 'rest' ? 'happy' : (stress >= 85 ? 'gloom' : 'normal'),
            text: '[' + window.MH_DATA.SCHEDULE_PERIODS[slot_idx] + ' · ' + act.name + '] ' + act.diary_text + ' (' + outcome_text + ')'
        }
    ]);
    render_hud_and_stats();

    setTimeout(function run_next_slot() {
        run_monthly_schedule_sequence(plan, slot_idx + 1);
    }, SCHEDULE_SLOT_MS);
}

/**
 * 2026-12-10
 * 월말 스케줄 3구간 종료 후 다음 달로 넘어가거나 12개월 종료 시 엔딩을 판정합니다.
 */
function finish_month_transition() {
    // 함수 내부 상단: 다음 달 계절 정보 및 이벤트 객체
    let month_info = null; // 다음 달 정보
    let story_event = null; // 해당 월 스토리 이벤트

    // 함수 내부 하단: 스케줄 배너 해제, 월 전진, 엔딩/계절이벤트/위기이벤트 분기
    game_state.is_running_schedule = false;
    game_state.active_activity_stage = null;
    ui_refs.schedule_progress_banner.hidden = true;

    if (game_state.month_index >= window.MH_DATA.TOTAL_MONTHS - 1) {
        render_hud_and_stats();
        trigger_ending_ceremony();
        return;
    }

    game_state.month_index += 1;
    game_state.care_left = window.MH_DATA.CARE_LIMIT_PER_MONTH;
    month_info = window.MH_DATA.MONTHS_INFO[game_state.month_index];
    render_hud_and_stats();
    save_game_to_storage(true);

    story_event = window.MH_DATA.MONTHLY_EVENTS[game_state.month_index];
    if (story_event) {
        start_dialogue_sequence([
            {
                speaker: '📖 계절 이벤트 · ' + story_event.title,
                emotion: story_event.emotion,
                text: story_event.text,
                choices: story_event.choices
            }
        ]);
        return;
    }

    // 스트레스 85 이상일 때 월 1회 심야 멘붕 위기 이벤트 발생
    if (game_state.stats.stress >= 85 && game_state.crisis_triggered_months.indexOf(game_state.month_index) === -1) {
        game_state.crisis_triggered_months.push(game_state.month_index);
        start_dialogue_sequence([
            {
                speaker: '⚡ 새벽 위기 이벤트',
                emotion: 'gloom',
                text: '새벽 4시, {name}이(가) 불 꺼진 방 구석에 웅크리고 있다.\n"요즘 자꾸 나만 뒤처지는 것 같아… 심장이 너무 빨리 뛰어."',
                choices: [
                    {
                        label: '따뜻한 이불을 덮어주며 곁에 조용히 누워준다',
                        effects: { stress: -18, trust: 7, obsession: 4 },
                        reply_emotion: 'shy',
                        reply: '네 체온이 옆에 있으니까 조금씩 숨이 쉬어져… 고마워.'
                    },
                    {
                        label: '창문을 조금 열어 환기하고 따뜻한 물을 마시게 한다',
                        effects: { stress: -16, stamina: 5, intel: 3 },
                        reply_emotion: 'normal',
                        reply: '시원한 바람 맞으니까 머리가 좀 맑아지네… 신경 써줘서 고마워.'
                    }
                ]
            }
        ]);
        return;
    }

    start_dialogue_sequence([
        {
            emotion: compute_mood_summary().emotion,
            text: month_info.icon + ' ' + month_info.month + '월이 되었어! 이번 달엔 무슨 일을 해볼까?'
        }
    ]);
}

/**
 * 2026-12-10
 * 대화 · 케어 선택 모달을 엽니다.
 */
function open_talk_modal() {
    // 함수 내부 상단: 케어 카드 HTML 누적 문자열
    let cards_html = '<div class="cards-grid">'; // 케어 행동 카드 그리드 HTML
    let i = 0; // 반복 인덱스
    let action = null; // 현재 케어 행동 객체
    let disabled_attr = ''; // 비활성화 속성 문자열
    let body_html = ''; // 최종 모달 HTML

    // 함수 내부 하단: 남은 케어 횟수 표시 및 4종 케어 카드 렌더링
    if (game_state.is_running_schedule) {
        return;
    }
    window.MH_AUDIO.play_sfx('confirm');

    for (i = 0; i < window.MH_DATA.CARE_ACTIONS.length; i += 1) {
        action = window.MH_DATA.CARE_ACTIONS[i];
        disabled_attr = (game_state.care_left <= 0 || game_state.gold < action.cost) ? 'disabled' : '';
        cards_html +=
            '<button type="button" class="action-card" data-care-id="' + action.id + '" ' + disabled_attr + '>' +
                '<div class="action-card-head">' +
                    '<strong class="action-card-title">' + action.icon + ' ' + action.name + '</strong>' +
                    '<span class="action-cost-tag ' + (action.cost > 0 ? 'is-spend' : 'is-free') + '">' +
                        (action.cost > 0 ? '-' + action.cost + 'G' : '무료') +
                    '</span>' +
                '</div>' +
                '<div class="action-card-desc">' + action.desc + '</div>' +
                '<div class="action-effects-line">' + format_effects_line(action.effects) + '</div>' +
            '</button>';
    }
    cards_html += '</div>';

    body_html =
        '<p style="margin:0; font-size:13px; color:#d8b4fe;">' +
            '이번 달 남은 대화·케어 횟수: <strong style="color:#ff7eb6;">' + game_state.care_left + ' / ' + window.MH_DATA.CARE_LIMIT_PER_MONTH + '회</strong>' +
        '</p>' +
        cards_html;

    open_modal('대화 · 멘탈 케어', body_html, false);
    bind_talk_modal_events();
}

/**
 * 2026-12-10
 * 대화·케어 모달 내 케어 버튼 클릭 이벤트를 연결합니다.
 */
function bind_talk_modal_events() {
    // 함수 내부 상단: 케어 카드 버튼 NodeList
    const btns = ui_refs.modal_body.querySelectorAll('.action-card'); // 케어 버튼 목록
    let i = 0; // 루프 인덱스

    // 함수 내부 하단: 클릭 이벤트 연결
    for (i = 0; i < btns.length; i += 1) {
        btns[i].addEventListener('click', handle_care_action_click);
    }
}

/**
 * 2026-12-10
 * 선택한 케어 행동을 실행하고 캐릭터 반응 대사를 출력합니다.
 *
 * param:
 *  event: 케어 버튼 클릭 이벤트 객체
 */
function handle_care_action_click(event) {
    // 함수 내부 상단: 선택한 케어 ID 및 행동 객체
    const care_id = event.currentTarget.dataset.careId; // 케어 ID
    let action = null; // 일치하는 케어 행동 객체
    let i = 0; // 검색 인덱스
    let reaction = ''; // 성별/행동별 반응 대사
    let emotion = 'happy'; // 반응 표정 코드

    // 함수 내부 하단: 횟수·골드 차감, 스탯 반영, 반응 대사 재생
    if (game_state.care_left <= 0) {
        return;
    }
    for (i = 0; i < window.MH_DATA.CARE_ACTIONS.length; i += 1) {
        if (window.MH_DATA.CARE_ACTIONS[i].id === care_id) {
            action = window.MH_DATA.CARE_ACTIONS[i];
            break;
        }
    }
    if (!action || game_state.gold < action.cost) {
        window.MH_AUDIO.play_sfx('cancel');
        return;
    }

    window.MH_AUDIO.play_sfx('up');
    game_state.care_left -= 1;
    game_state.gold -= action.cost;
    apply_stat_effects(action.effects, 1);
    add_diary_entry('케어 [' + action.name + ']로 따뜻한 시간을 보냈다.');
    render_hud_and_stats();
    close_modal();

    if (care_id === 'pat_head') {
        emotion = 'shy';
        reaction = '으응… 손 너무 따뜻해. 조금만 더 쓰다듬어 주면 안 돼?';
    } else if (care_id === 'midnight_chat') {
        emotion = 'normal';
        reaction = '내 시시한 고민도 끝까지 들어주는 건 세상에서 너밖에 없어.';
    } else if (care_id === 'check_sns') {
        emotion = 'happy';
        reaction = '폰 끄고 하늘 보니까 진짜 기분이 개운하네! 고마워.';
    } else {
        emotion = 'obsess';
        reaction = '비상금까지 챙겨주다니… 이러면 내가 더 너한테 의지하게 되잖아!';
    }

    start_dialogue_sequence([{ emotion: emotion, text: reaction }]);
}

/**
 * 2026-12-10
 * 상점 및 옷장 모달 UI를 열어 간식 선물·방 인형 장식·착용 의상을 구매하거나 갈아입힙니다.
 */
function open_shop_modal() {
    // 함수 내부 상단: 필터 탭 및 상점 카드 HTML 조립 변수
    const tabs = [
        { id: 'all', label: '전체' },
        { id: 'gift', label: '간식 · 선물' },
        { id: 'decor', label: '방 인형 장식' },
        { id: 'outfit', label: '옷장 · 의상' }
    ]; // 상점 탭 목록
    let tabs_html = '<div class="activity-tabs">'; // 탭 HTML
    let cards_html = '<div class="cards-grid">'; // 상점 카드 그리드 HTML
    let i = 0; // 루프 인덱스
    let item = null; // 현재 상점 아이템
    let is_owned = false; // 이미 보유 중인지 여부
    let is_equipped = false; // 현재 착용 중인지 여부
    let badge_text = ''; // 가격·보유·착용 상태 배지 문구
    let btn_disabled = ''; // 비활성화 속성

    // 함수 내부 하단: 탭 및 아이템 카드 생성 후 이벤트 연결
    if (game_state.is_running_schedule) {
        return;
    }
    window.MH_AUDIO.play_sfx('confirm');

    for (i = 0; i < tabs.length; i += 1) {
        tabs_html +=
            '<button type="button" class="tab-btn ' + (runtime_state.shop_filter === tabs[i].id ? 'is-active' : '') + '" data-shop-tab="' + tabs[i].id + '">' +
                tabs[i].label +
            '</button>';
    }
    tabs_html += '</div>';

    for (i = 0; i < window.MH_DATA.SHOP_ITEMS.length; i += 1) {
        item = window.MH_DATA.SHOP_ITEMS[i];
        if (runtime_state.shop_filter !== 'all' && item.type !== runtime_state.shop_filter) {
            continue;
        }
        is_owned = game_state.owned_items.indexOf(item.id) !== -1;
        is_equipped = item.type === 'outfit' && game_state.equipped_outfit === item.id;
        btn_disabled = '';

        if (is_equipped) {
            badge_text = '착용 중 ✓';
            btn_disabled = 'disabled';
        } else if (item.type === 'outfit' && is_owned) {
            badge_text = '갈아입기';
        } else if (item.type === 'decor' && is_owned) {
            badge_text = '방에 장식됨 ✓';
            btn_disabled = 'disabled';
        } else {
            badge_text = item.price.toLocaleString('ko-KR') + ' G';
            if (game_state.gold < item.price) {
                btn_disabled = 'disabled';
            }
        }

        cards_html +=
            '<button type="button" class="action-card" data-shop-id="' + item.id + '" ' + btn_disabled + '>' +
                '<div class="action-card-head">' +
                    '<strong class="action-card-title">' + item.icon + ' ' + item.name + '</strong>' +
                    '<span class="action-cost-tag ' + (is_owned ? 'is-free' : 'is-spend') + '">' + badge_text + '</span>' +
                '</div>' +
                '<div class="action-card-desc">' + item.desc + '</div>' +
            '</button>';
    }
    cards_html += '</div>';

    open_modal(
        '상점 · 방 인형 · 옷장 (보유 ' + game_state.gold.toLocaleString('ko-KR') + ' G)',
        tabs_html + cards_html,
        false
    );
    bind_shop_modal_events();
}

/**
 * 2026-12-10
 * 상점 모달 내 탭 전환 및 아이템 구매/착용 클릭 이벤트를 연결합니다.
 */
function bind_shop_modal_events() {
    // 함수 내부 상단: 상점 탭 및 아이템 카드 NodeList
    const tab_btns = ui_refs.modal_body.querySelectorAll('[data-shop-tab]'); // 탭 버튼 목록
    const item_btns = ui_refs.modal_body.querySelectorAll('[data-shop-id]'); // 상품 버튼 목록
    let i = 0; // 루프 인덱스

    // 함수 내부 하단: 핸들러 바인딩
    for (i = 0; i < tab_btns.length; i += 1) {
        tab_btns[i].addEventListener('click', handle_shop_tab_click);
    }
    for (i = 0; i < item_btns.length; i += 1) {
        item_btns[i].addEventListener('click', handle_shop_item_click);
    }
}

/**
 * 2026-12-10
 * 상점 카테고리 탭을 전환합니다.
 *
 * param:
 *  event: 상점 탭 클릭 이벤트 객체
 */
function handle_shop_tab_click(event) {
    // 함수 내부 상단: 선택된 탭 ID
    const tab_id = event.currentTarget.dataset.shopTab; // 상점 탭 ID

    // 함수 내부 하단: 필터 변경 후 재렌더
    window.MH_AUDIO.play_sfx('cursor');
    runtime_state.shop_filter = tab_id;
    open_shop_modal();
}

/**
 * 2026-12-10
 * 상점 아이템 구매(선물·장식) 또는 의상 교체를 처리합니다.
 *
 * param:
 *  event: 상품 카드 클릭 이벤트 객체
 */
function handle_shop_item_click(event) {
    // 함수 내부 상단: 상품 객체 및 보유 상태
    const item_id = event.currentTarget.dataset.shopId; // 상품 ID
    const item = find_shop_item(item_id); // 상품 정보 객체
    const is_owned = item ? game_state.owned_items.indexOf(item.id) !== -1 : false; // 보유 여부

    // 함수 내부 하단: 보유 의상 착용 또는 신규 구매 처리 후 반응 대사 출력
    if (!item) {
        return;
    }

    if (item.type === 'outfit' && is_owned) {
        window.MH_AUDIO.play_sfx('confirm');
        game_state.equipped_outfit = item.id;
        render_hud_and_stats();
        close_modal();
        start_dialogue_sequence([{ emotion: 'happy', text: item.reaction }]);
        return;
    }

    if (game_state.gold < item.price) {
        window.MH_AUDIO.play_sfx('cancel');
        return;
    }

    window.MH_AUDIO.play_sfx('coin');
    game_state.gold -= item.price;
    apply_stat_effects(item.effects, 1);

    if (item.type === 'decor') {
        game_state.owned_items.push(item.id);
        add_diary_entry('방 선반에 ' + item.name + '을(를) 새로 놓았다!');
    } else if (item.type === 'outfit') {
        game_state.owned_items.push(item.id);
        game_state.equipped_outfit = item.id;
        add_diary_entry('새 옷 [' + item.name + ']으로 갈아입었다.');
    } else {
        add_diary_entry('선물로 받은 [' + item.name + '] 덕분에 기운이 났다.');
    }

    render_hud_and_stats();
    close_modal();
    start_dialogue_sequence([{ emotion: 'happy', text: item.reaction }]);
}

/**
 * 2026-12-10
 * 성장 일기와 해금된 엔딩 도감, 현재 스탯 기준 유력 엔딩 힌트를 모달로 보여줍니다.
 */
function open_diary_modal() {
    // 함수 내부 상단: 유력 엔딩 예측, 일기 HTML, 도감 HTML 변수
    const predicted = evaluate_ending(); // 현재 스탯 기준 예상 엔딩
    const unlocked = load_unlocked_endings(); // 해금된 엔딩 ID 목록
    let diary_html = '<div class="diary-list">'; // 성장 일기 목록 HTML
    let endings_html = '<div class="ending-card-grid">'; // 엔딩 도감 그리드 HTML
    let i = 0; // 루프 인덱스
    let end_item = null; // 엔딩 데이터 객체
    let is_open = false; // 해금 여부

    // 함수 내부 하단: 일기와 엔딩 목록 조립 후 모달 출력
    window.MH_AUDIO.play_sfx('confirm');

    if (game_state.diary.length === 0) {
        diary_html += '<div class="diary-entry">아직 작성된 일기가 없습니다. 스케줄이나 케어를 진행해 보세요!</div>';
    } else {
        for (i = 0; i < game_state.diary.length; i += 1) {
            diary_html += '<div class="diary-entry">' + game_state.diary[i] + '</div>';
        }
    }
    diary_html += '</div>';

    for (i = 0; i < window.MH_DATA.ENDINGS.length; i += 1) {
        end_item = window.MH_DATA.ENDINGS[i];
        is_open = unlocked.indexOf(end_item.id) !== -1;
        endings_html +=
            '<div class="ending-item ' + (is_open ? 'is-unlocked' : '') + '">' +
                '<strong style="color:' + (is_open ? '#ffb3d6' : '#8b7ca8') + ';">' +
                    (is_open ? end_item.badge + ' ' + end_item.title : '🔒 ??? (미해금 엔딩)') +
                '</strong>' +
                '<small style="color:#b7a8d6;">' + (is_open ? end_item.subtitle : '힌트: ' + end_item.condition_desc) + '</small>' +
            '</div>';
    }
    endings_html += '</div>';

    open_modal(
        '성장 일기 & 엔딩 도감',
        '<div style="padding:8px 10px; background:#140e24; border:1px solid #ff7eb6; border-radius:4px; font-size:13px;">' +
            '현재 예상 결말 경향: <strong style="color:#fde047;">' + predicted.badge + ' ' + predicted.title + '</strong>' +
        '</div>' +
        '<h3 style="margin:0; font-size:14px; color:#ffb3d6;">최근 성장 일기</h3>' +
        diary_html +
        '<h3 style="margin:0; font-size:14px; color:#ffb3d6;">엔딩 도감 (' + unlocked.length + ' / ' + window.MH_DATA.ENDINGS.length + ')</h3>' +
        endings_html,
        false
    );
}

/**
 * 2026-12-10
 * 타이틀 화면에서 엔딩 도감 전용 모달을 엽니다.
 */
function open_title_endings_modal() {
    // 함수 내부 상단: 해금 목록 및 카드 HTML
    const unlocked = load_unlocked_endings(); // 해금된 엔딩 ID 목록
    let html = '<div class="ending-card-grid">'; // 엔딩 카드 목록 HTML
    let i = 0; // 루프 인덱스
    let end_item = null; // 현재 엔딩 항목
    let is_open = false; // 해금 여부

    // 함수 내부 하단: 10종 엔딩 해금 상태 렌더링
    window.MH_AUDIO.play_sfx('confirm');
    for (i = 0; i < window.MH_DATA.ENDINGS.length; i += 1) {
        end_item = window.MH_DATA.ENDINGS[i];
        is_open = unlocked.indexOf(end_item.id) !== -1;
        html +=
            '<div class="ending-item ' + (is_open ? 'is-unlocked' : '') + '">' +
                '<strong style="color:' + (is_open ? '#ffb3d6' : '#8b7ca8') + ';">' +
                    (is_open ? end_item.badge + ' ' + end_item.title : '🔒 ???') +
                '</strong>' +
                '<small style="color:#b7a8d6;">' + (is_open ? end_item.subtitle : '조건: ' + end_item.condition_desc) + '</small>' +
            '</div>';
    }
    html += '</div>';
    open_modal('맹혜라 키우기 — 엔딩 도감 (' + unlocked.length + ' / ' + window.MH_DATA.ENDINGS.length + ')', html, false);
}

/**
 * 2026-12-10
 * 현재 스탯 수치를 평가해 우선순위에 따라 최종 엔딩 객체 1개를 결정합니다.
 *
 * return:
 *  달성한 엔딩 데이터 객체(object)
 */
function evaluate_ending() {
    // 함수 내부 상단: 스탯 단축 참조 및 핵심 합계 계산
    const s = game_state.stats; // 현재 8종 스탯 객체
    const core_sum = s.stamina + s.intel + s.sens + s.charm + s.social; // 주요 5대 능력치 합계
    let target_id = 'ordinary_warm'; // 기본 폴백 엔딩 ID
    let i = 0; // 루프 인덱스

    // 함수 내부 하단: 우선순위 조건표에 따라 엔딩 ID 매칭
    if (s.stress >= 92 && s.trust < 45) {
        target_id = 'meltdown';
    } else if (s.obsession >= 78 && s.social < 35) {
        target_id = 'hikikomori';
    } else if (s.trust >= 75 && s.obsession >= 35 && s.obsession <= 72 && s.stress < 50 && core_sum >= 230) {
        target_id = 'true_partner';
    } else if (s.charm >= 72 && s.obsession >= 60) {
        target_id = 'influencer';
    } else if (s.sens >= 72 && s.intel >= 50) {
        target_id = 'illustrator';
    } else if (s.charm >= 65 && s.social >= 60 && s.sens >= 55) {
        target_id = 'idol';
    } else if (s.intel >= 70 && s.trust >= 65 && s.obsession < 60) {
        target_id = 'counselor';
    } else if (s.social >= 68 && s.charm >= 55 && s.stamina >= 55) {
        target_id = 'cafe_owner';
    } else if (s.obsession >= 68 && s.sens >= 55) {
        target_id = 'midnight_streamer';
    }

    for (i = 0; i < window.MH_DATA.ENDINGS.length; i += 1) {
        if (window.MH_DATA.ENDINGS[i].id === target_id) {
            return window.MH_DATA.ENDINGS[i];
        }
    }
    return window.MH_DATA.ENDINGS[window.MH_DATA.ENDINGS.length - 1];
}

/**
 * 2026-12-10
 * 12개월 육성 종료 시 최종 엔딩 세레모니 모달을 띄우고 도감에 해금 저장합니다.
 */
function trigger_ending_ceremony() {
    // 함수 내부 상단: 판정된 엔딩 객체, 에필로그 문구, HTML 변수
    const ending = evaluate_ending(); // 달성한 최종 엔딩 객체
    const epilogue_text = format_text_with_name(ending.epilogue); // 이름·조사가 반영된 에필로그 문장
    const body_html =
        '<div class="ending-ceremony">' +
            '<span class="ending-badge-rank">' + ending.rank + '</span>' +
            '<div class="ending-portrait-wrap">' +
                '<canvas id="ending_portrait_canvas" class="pixel-canvas create-portrait" width="48" height="48"></canvas>' +
                '<canvas id="ending_sprite_canvas" class="pixel-canvas create-sprite" width="24" height="32"></canvas>' +
            '</div>' +
            '<h2 class="ending-headline">' + ending.badge + ' ' + ending.title + '</h2>' +
            '<p style="margin:0; color:#d8b4fe; font-size:13px;">' + ending.subtitle + '</p>' +
            '<p class="ending-epilogue">' + epilogue_text + '</p>' +
            '<div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:center; margin-top:6px;">' +
                '<button type="button" id="btn_ending_replay" class="rpg-primary-btn">새로운 육성 시작하기</button>' +
                '<button type="button" id="btn_ending_title" class="rpg-mini-btn">타이틀로 돌아가기</button>' +
            '</div>' +
        '</div>'; // 엔딩 세레모니 마크업

    // 함수 내부 하단: 팡파르 재생, 도감 저장, 엔딩 캔버스 렌더링, 버튼 이벤트 연결
    window.MH_AUDIO.play_sfx('ending');
    save_unlocked_ending(ending.id);
    open_modal('1년 육성 종료 — 최종 엔딩', body_html, true);

    window.MH_PIXEL.draw_portrait(document.getElementById('ending_portrait_canvas'), {
        gender: game_state.gender,
        outfit: game_state.equipped_outfit,
        emotion: ending.emotion,
        is_talking: false,
        tick: 0
    });
    window.MH_PIXEL.draw_chibi_sprite(document.getElementById('ending_sprite_canvas'), {
        gender: game_state.gender,
        outfit: game_state.equipped_outfit,
        dir: 'down',
        walk_frame: 0,
        pose: ending.emotion === 'happy' ? 'happy' : 'idle',
        tick: 0,
        x: 0,
        y: 0
    });

    document.getElementById('btn_ending_replay').addEventListener('click', handle_ending_replay_click);
    document.getElementById('btn_ending_title').addEventListener('click', handle_ending_title_click);
}

/**
 * 2026-12-10
 * 엔딩 화면에서 새로운 캐릭터 육성 화면으로 이동합니다.
 */
function handle_ending_replay_click() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 잠금 해제 후 생성 화면 전환
    runtime_state.modal_locked = false;
    close_modal();
    switch_screen('create');
}

/**
 * 2026-12-10
 * 엔딩 화면에서 타이틀 화면으로 복귀합니다.
 */
function handle_ending_title_click() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 잠금 해제 후 타이틀 화면 전환
    runtime_state.modal_locked = false;
    close_modal();
    switch_screen('title');
}

/**
 * 2026-12-10
 * 비용 숫자를 '무료', '+550G', '-200G' 형식의 라벨 문자열로 변환합니다.
 *
 * param:
 *  cost: 비용(양수=지출, 음수=수입, 0=무료)
 *
 * return:
 *  표시용 비용 문자열(string)
 */
function format_cost_label(cost) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 부호별 라벨 분기
    if (cost < 0) {
        return '+' + Math.abs(cost) + 'G';
    }
    if (cost > 0) {
        return '-' + cost + 'G';
    }
    return '무료';
}

/**
 * 2026-12-10
 * 비용에 맞는 CSS 배지 클래스를 반환합니다.
 *
 * param:
 *  cost: 활동 비용 숫자
 *
 * return:
 *  CSS 클래스명(string)
 */
function get_cost_tag_class(cost) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 수입/지출/무료 클래스 분기
    if (cost < 0) {
        return 'is-earn';
    }
    if (cost > 0) {
        return 'is-spend';
    }
    return 'is-free';
}

/**
 * 2026-12-10
 * 스탯 변동 객체의 내용을 읽기 쉬운 한 줄 텍스트로 변환합니다.
 *
 * param:
 *  effects: 스탯 키와 변화량 매핑 객체
 *
 * return:
 *  요약 문자열(string)
 */
function format_effects_line(effects) {
    // 함수 내부 상단: 라벨 매핑 및 결과 조각 배열
    const labels = {}; // 스탯 키별 한글 명칭 맵
    const parts = []; // '체력+5' 형태 텍스트 조각 배열
    let i = 0; // 루프 인덱스
    let key = ''; // 스탯 키
    let val = 0; // 변화 수치

    // 함수 내부 하단: 스탯 키마다 부호 포함 문구 조립
    for (i = 0; i < window.MH_DATA.STAT_DEFS.length; i += 1) {
        labels[window.MH_DATA.STAT_DEFS[i].key] = window.MH_DATA.STAT_DEFS[i].label;
    }
    for (key in effects) {
        if (Object.prototype.hasOwnProperty.call(effects, key) && labels[key]) {
            val = effects[key];
            parts.push(labels[key] + (val > 0 ? '+' + val : val));
        }
    }
    return parts.join(' · ');
}

/**
 * 2026-12-10
 * 쯔꾸루 방 탐험에서 지정 좌표가 가구와 충돌하지 않고 걸을 수 있는 위치인지 판정합니다.
 *
 * param:
 *  next_x: 검사할 캐릭터 X 좌표(24x32 스프라이트 좌상단)
 *  next_y: 검사할 캐릭터 Y 좌표
 *
 * return:
 *  이동 가능 여부(boolean)
 */
function can_walk_to(next_x, next_y) {
    // 함수 내부 상단: 캐릭터 발밑 히트박스(x+5..19, y+22..30) 및 가구 루프 변수
    const foot_left = next_x + 5; // 발판 충돌 박스 좌측
    const foot_right = next_x + 19; // 발판 충돌 박스 우측
    const foot_top = next_y + 22; // 발판 충돌 박스 상단
    const foot_bottom = next_y + 30; // 발판 충돌 박스 하단
    const ts = window.MH_PIXEL.TILE_SIZE; // 타일 1칸 픽셀 크기(16)
    let i = 0; // 루프 인덱스
    let obj = null; // 현재 가구 객체
    let ox1 = 0; // 가구 좌측 경계
    let oy1 = 0; // 가구 상단 경계
    let ox2 = 0; // 가구 우측 경계
    let oy2 = 0; // 가구 하단 경계

    // 함수 내부 하단: 방 경계 체크 및 가구 충돌 박스 교차 검사
    if (
        next_x < ROOM_BOUNDS.min_x ||
        next_x > ROOM_BOUNDS.max_x ||
        next_y < ROOM_BOUNDS.min_y ||
        next_y > ROOM_BOUNDS.max_y
    ) {
        return false;
    }

    for (i = 0; i < window.MH_DATA.ROOM_OBJECTS.length; i += 1) {
        obj = window.MH_DATA.ROOM_OBJECTS[i];
        // 창문(상단 벽)과 현관문(바닥 매트)은 통과/근접 허용
        if (obj.id === 'window' || obj.id === 'door') {
            continue;
        }
        ox1 = obj.tile_x * ts + 2;
        oy1 = obj.tile_y * ts + 4;
        ox2 = (obj.tile_x + obj.w_tiles) * ts - 2;
        oy2 = (obj.tile_y + obj.h_tiles) * ts - 2;

        if (foot_right > ox1 && foot_left < ox2 && foot_bottom > oy1 && foot_top < oy2) {
            return false;
        }
    }
    return true;
}

/**
 * 2026-12-10
 * 현재 캐릭터 발밑 위치와 가장 가까워 상호작용 가능한 방 가구 1개를 찾습니다.
 *
 * return:
 *  인접한 오브젝트 객체 또는 null(object|null)
 */
function find_nearby_room_object() {
    // 함수 내부 상단: 캐릭터 중심 타일 좌표 및 최소 거리 탐색 변수
    const ts = window.MH_PIXEL.TILE_SIZE; // 타일 크기(16)
    const cx = (game_state.room_pos.x + 12) / ts; // 캐릭터 중심 타일 X
    const cy = (game_state.room_pos.y + 26) / ts; // 캐릭터 발밑 타일 Y
    let best_obj = null; // 가장 가까운 가구 객체
    let best_dist = 1.85; // 상호작용 인식 최대 타일 반경
    let i = 0; // 루프 인덱스
    let obj = null; // 검사 대상 가구
    let dist = 0; // 유클리드 거리

    // 함수 내부 하단: 각 가구의 상호작용 포인트와의 거리를 비교
    for (i = 0; i < window.MH_DATA.ROOM_OBJECTS.length; i += 1) {
        obj = window.MH_DATA.ROOM_OBJECTS[i];
        dist = Math.hypot(cx - obj.interact_x, cy - obj.interact_y);
        if (dist < best_dist) {
            best_dist = dist;
            best_obj = obj;
        }
    }
    return best_obj;
}

/**
 * 2026-12-10
 * 방 가구와 상호작용해 가구별 대사나 바로가기(스케줄 창 열기 등)를 실행합니다.
 *
 * param:
 *  obj: 상호작용 대상 가구 객체
 */
function interact_with_room_object(obj) {
    // 함수 내부 상단: 보유 장식 개수 및 월 정보
    const month_info = window.MH_DATA.MONTHS_INFO[game_state.month_index] || window.MH_DATA.MONTHS_INFO[0]; // 현재 월 정보
    const plush_count = game_state.owned_items.filter(function count_decor(id) {
        return id === 'rabbit_plush' || id === 'cat_plush' || id === 'aroma_candle';
    }).length; // 보유한 방 장식 개수

    // 함수 내부 하단: 가구 ID별 맞춤형 RPG 대사 또는 동작 분기
    if (!obj || game_state.is_running_schedule) {
        return;
    }
    window.MH_AUDIO.play_sfx('confirm');

    if (obj.id === 'door') {
        start_dialogue_sequence([
            {
                emotion: 'normal',
                text: '현관문 앞이야. 이번 달(' + month_info.month + '월) 스케줄을 짜러 나갈까?',
                choices: [
                    {
                        label: '이번 달 스케줄 편성 열기',
                        on_select: open_schedule_modal
                    },
                    {
                        label: '조금 더 방에 있을래',
                        reply_emotion: 'happy',
                        reply: '응! 방 안이 제일 안전하고 좋긴 하지.'
                    }
                ]
            }
        ]);
        return;
    }
    if (obj.id === 'bed') {
        start_dialogue_sequence([
            {
                emotion: game_state.stats.stress >= 70 ? 'sleepy' : 'shy',
                text: game_state.stats.stress >= 70
                    ? '토끼 귀 침대… 피곤해서 당장 토끼 쿠션 껴안고 이불 속으로 숨고 싶어.'
                    : '내가 제일 좋아하는 토끼 귀 헤드보드 침대야! 밤마다 토끼 인형이랑 같이 자.'
            }
        ]);
        return;
    }
    if (obj.id === 'mirror') {
        start_dialogue_sequence([
            {
                emotion: 'happy',
                text: '오늘 눈 밑 피엔 메이크업이랑 지뢰계 착장 어때? 현재 매력은 ' + game_state.stats.charm + '점이야!'
            }
        ]);
        return;
    }
    if (obj.id === 'shelf') {
        start_dialogue_sequence([
            {
                emotion: plush_count > 0 ? 'happy' : 'normal',
                text: plush_count > 0
                    ? '토끼 인형 진열대에 새 식구가 ' + plush_count + '개나 더 늘었어! 세상에, 토끼는 몇 마리가 있어도 부족하다니까.'
                    : '내 소중한 토끼 진열대야! 상점에서 눈물점 토끼나 검은 롭이어 토끼를 사 주면 여기에 전시할래!'
            }
        ]);
        return;
    }
    if (obj.id === 'desk') {
        start_dialogue_sequence([
            {
                emotion: game_state.stats.obsession >= 65 ? 'obsess' : 'normal',
                text: game_state.stats.obsession >= 65
                    ? '토끼 귀 모니터 켜 두고 네 사진이랑 최애 토끼 굿즈만 몇 번이나 봤는지 몰라… 헤헤.'
                    : '토끼 귀를 달아 둔 내 전용 작업 책상이야! 새벽마다 일러스트도 그리고 SNS도 확인해.'
            }
        ]);
        return;
    }
    if (obj.id === 'window') {
        start_dialogue_sequence([
            {
                emotion: month_info.weather === 'rain' ? 'gloom' : 'happy',
                text: month_info.month + '월의 ' + month_info.label + ' 풍경이 창문 너머로 보여. 가끔은 이렇게 바깥 공기도 느껴야겠지?'
            }
        ]);
    }
}

/**
 * 2026-12-10
 * 매 애니메이션 프레임마다 키보드·마우스 이동과 모든 캔버스 렌더링을 업데이트합니다.
 */
function animation_loop() {
    // 함수 내부 상단: 이동 벡터, 걷기 상태, 인접 가구 참조 변수
    let dx = 0; // X축 이동 방향(-1, 0, 1)
    let dy = 0; // Y축 이동 방향(-1, 0, 1)
    let moved = false; // 이번 프레임 이동 발생 여부
    let near_obj = null; // 현재 인접한 가구 객체
    let target_dx = 0; // 클릭 목표까지의 X 거리
    let target_dy = 0; // 클릭 목표까지의 Y 거리
    let dist = 0; // 클릭 목표까지의 직선 거리

    // 함수 내부 하단: 활성 화면별 캔버스 렌더링 및 방 이동 처리
    runtime_state.tick += 1;

    if (game_state.active_screen === 'title') {
        window.MH_PIXEL.draw_title_backdrop(ui_refs.title_bg_canvas, runtime_state.tick);
        window.MH_PIXEL.draw_chibi_sprite(ui_refs.title_preview_girl, {
            gender: 'girl',
            outfit: 'jirai',
            dir: 'down',
            walk_frame: Math.floor(runtime_state.tick / 18) % 3,
            pose: 'idle',
            tick: runtime_state.tick,
            x: 0,
            y: 0
        });
        window.MH_PIXEL.draw_chibi_sprite(ui_refs.title_preview_boy, {
            gender: 'boy',
            outfit: 'hoodie',
            dir: 'down',
            walk_frame: Math.floor((runtime_state.tick + 9) / 18) % 3,
            pose: 'idle',
            tick: runtime_state.tick,
            x: 0,
            y: 0
        });
    } else if (game_state.active_screen === 'create') {
        window.MH_PIXEL.draw_portrait(ui_refs.create_portrait_girl, {
            gender: 'girl',
            outfit: 'jirai',
            emotion: game_state.create_gender === 'girl' ? 'happy' : 'normal',
            is_talking: false,
            tick: runtime_state.tick
        });
        window.MH_PIXEL.draw_chibi_sprite(ui_refs.create_sprite_girl, {
            gender: 'girl',
            outfit: 'jirai',
            dir: 'down',
            walk_frame: Math.floor(runtime_state.tick / 16) % 3,
            pose: 'idle',
            tick: runtime_state.tick,
            x: 0,
            y: 0
        });
        window.MH_PIXEL.draw_portrait(ui_refs.create_portrait_boy, {
            gender: 'boy',
            outfit: 'hoodie',
            emotion: game_state.create_gender === 'boy' ? 'happy' : 'normal',
            is_talking: false,
            tick: runtime_state.tick
        });
        window.MH_PIXEL.draw_chibi_sprite(ui_refs.create_sprite_boy, {
            gender: 'boy',
            outfit: 'hoodie',
            dir: 'down',
            walk_frame: Math.floor(runtime_state.tick / 16) % 3,
            pose: 'idle',
            tick: runtime_state.tick,
            x: 0,
            y: 0
        });
    } else if (game_state.active_screen === 'main') {
        // 모달이 닫혀 있고 스케줄 연출 중이 아닐 때만 방 캐릭터 이동 처리
        if (ui_refs.modal_backdrop.hidden && !game_state.is_running_schedule) {
            if (runtime_state.pressed_keys.ArrowLeft || runtime_state.pressed_keys.KeyA || runtime_state.held_dpad_dir === 'left') {
                dx -= 1;
            }
            if (runtime_state.pressed_keys.ArrowRight || runtime_state.pressed_keys.KeyD || runtime_state.held_dpad_dir === 'right') {
                dx += 1;
            }
            if (runtime_state.pressed_keys.ArrowUp || runtime_state.pressed_keys.KeyW || runtime_state.held_dpad_dir === 'up') {
                dy -= 1;
            }
            if (runtime_state.pressed_keys.ArrowDown || runtime_state.pressed_keys.KeyS || runtime_state.held_dpad_dir === 'down') {
                dy += 1;
            }

            if (dx !== 0 || dy !== 0) {
                game_state.walk_target = null;
                if (Math.abs(dx) >= Math.abs(dy)) {
                    game_state.room_pos.dir = dx < 0 ? 'left' : 'right';
                } else {
                    game_state.room_pos.dir = dy < 0 ? 'up' : 'down';
                }
                if (dx !== 0 && can_walk_to(game_state.room_pos.x + dx * WALK_SPEED, game_state.room_pos.y)) {
                    game_state.room_pos.x += dx * WALK_SPEED;
                    moved = true;
                }
                if (dy !== 0 && can_walk_to(game_state.room_pos.x, game_state.room_pos.y + dy * WALK_SPEED)) {
                    game_state.room_pos.y += dy * WALK_SPEED;
                    moved = true;
                }
            } else if (game_state.walk_target) {
                target_dx = game_state.walk_target.x - game_state.room_pos.x;
                target_dy = game_state.walk_target.y - game_state.room_pos.y;
                dist = Math.hypot(target_dx, target_dy);
                if (dist <= 2.4) {
                    const arrived_obj = game_state.walk_target.interact_obj; // 도착 후 자동 조사할 가구
                    game_state.walk_target = null;
                    if (arrived_obj) {
                        interact_with_room_object(arrived_obj);
                    }
                } else {
                    dx = (target_dx / dist) * WALK_SPEED;
                    dy = (target_dy / dist) * WALK_SPEED;
                    if (Math.abs(dx) >= Math.abs(dy)) {
                        game_state.room_pos.dir = dx < 0 ? 'left' : 'right';
                    } else {
                        game_state.room_pos.dir = dy < 0 ? 'up' : 'down';
                    }
                    if (can_walk_to(game_state.room_pos.x + dx, game_state.room_pos.y)) {
                        game_state.room_pos.x += dx;
                        moved = true;
                    }
                    if (can_walk_to(game_state.room_pos.x, game_state.room_pos.y + dy)) {
                        game_state.room_pos.y += dy;
                        moved = true;
                    }
                    if (!moved) {
                        const fallback_obj = game_state.walk_target.interact_obj; // 충돌 시 즉시 상호작용할 가구
                        game_state.walk_target = null;
                        if (fallback_obj) {
                            interact_with_room_object(fallback_obj);
                        }
                    }
                }
            }
        }

        if (moved) {
            game_state.room_pos.walk_frame = (Math.floor(runtime_state.tick / 7) % 2) + 1;
        } else {
            game_state.room_pos.walk_frame = 0;
        }

        if (game_state.active_activity_stage) {
            window.MH_PIXEL.draw_activity_stage(
                ui_refs.room_canvas,
                game_state,
                game_state.active_activity_stage.activity,
                runtime_state.tick,
                runtime_state.tick - game_state.active_activity_stage.start_tick,
                game_state.active_activity_stage.popups
            );
            ui_refs.room_interact_hint.textContent = '스케줄 진행 중… 열심히 활동하고 있습니다!';
            ui_refs.btn_room_interact.disabled = true;
        } else {
            near_obj = find_nearby_room_object();
            window.MH_PIXEL.draw_room_scene(ui_refs.room_canvas, game_state, runtime_state.tick, near_obj);
            if (near_obj) {
                ui_refs.room_interact_hint.textContent = '▶ [Space/클릭] ' + near_obj.name + ' 살펴보기';
                ui_refs.btn_room_interact.disabled = false;
            } else {
                ui_refs.room_interact_hint.textContent = '방향키/WASD 이동 · 가구 클릭 또는 Space/Enter 조사';
                ui_refs.btn_room_interact.disabled = true;
            }
        }

        window.MH_PIXEL.draw_portrait(ui_refs.dialog_portrait, {
            gender: game_state.gender,
            outfit: game_state.equipped_outfit,
            emotion: runtime_state.current_dialog ? runtime_state.current_dialog.emotion : compute_mood_summary().emotion,
            is_talking: runtime_state.current_dialog && runtime_state.typed_chars < runtime_state.current_dialog.formatted_text.length,
            tick: runtime_state.tick
        });
    }

    requestAnimationFrame(animation_loop);
}

/**
 * 2026-12-10
 * 캐릭터 생성 화면에서 성별(여자/남자) 선택 카드 UI를 전환합니다.
 *
 * param:
 *  gender: 선택할 성별('girl' | 'boy')
 */
function select_creation_gender(gender) {
    // 함수 내부 상단: 여자 여부 플래그
    const is_girl = gender === 'girl'; // 여자 선택 여부

    // 함수 내부 하단: 상태와 카드 선택 클래스·접근성 속성 동기화
    window.MH_AUDIO.play_sfx('cursor');
    game_state.create_gender = is_girl ? 'girl' : 'boy';
    ui_refs.btn_gender_girl.classList.toggle('is-selected', is_girl);
    ui_refs.btn_gender_boy.classList.toggle('is-selected', !is_girl);
    ui_refs.btn_gender_girl.setAttribute('aria-checked', String(is_girl));
    ui_refs.btn_gender_boy.setAttribute('aria-checked', String(!is_girl));
}

/**
 * 2026-12-10
 * 새 게임 상태를 초기화하고 인트로 대사와 함께 메인 육성 화면을 시작합니다.
 *
 * param:
 *  gender: 확정된 성별('girl' | 'boy')
 *  char_name: 확정된 이름 문자열
 */
function start_new_game(gender, char_name) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 게임 상태 초기화, 화면 전환, 환영 대사 출력
    game_state.gender = gender;
    game_state.name = char_name;
    game_state.month_index = 0;
    game_state.gold = window.MH_DATA.STARTING_GOLD;
    game_state.care_left = window.MH_DATA.CARE_LIMIT_PER_MONTH;
    game_state.equipped_outfit = 'hoodie';
    game_state.owned_items = ['hoodie'];
    game_state.stats = Object.assign({}, window.MH_DATA.INITIAL_STATS);
    game_state.diary = [];
    game_state.crisis_triggered_months = [];
    game_state.room_pos = { x: 108, y: 84, dir: 'down', walk_frame: 0 };
    game_state.walk_target = null;
    game_state.is_running_schedule = false;
    game_state.active_activity_stage = null;

    add_diary_entry('{name}와(과)의 따뜻한 방구석 1년 동거가 시작되었다.');
    render_hud_and_stats();
    switch_screen('main');
    save_game_to_storage(true);

    start_dialogue_sequence([
        {
            emotion: 'shy',
            text: '저기… 나 같은 애를 정말 1년 동안이나 돌봐줄 거야?\n내 이름은 {name}이야. 토끼랑 블랙×핑크 리본, 눈 밑 메이크업을 제일 좋아해!'
        },
        {
            emotion: 'happy',
            text: '방 안도 내 취향대로 토끼로 꾸며뒀어. 방향키나 클릭으로 돌아다니고, 오른쪽 [이번 달 스케줄]로 4월 계획을 세워보자!'
        }
    ]);
}

/**
 * 2026-12-10
 * 저장된 데이터를 복원해 메인 육성 화면으로 이어서 진입합니다.
 */
function handle_continue_game_click() {
    // 함수 내부 상단: localStorage에서 읽어온 저장 스냅샷
    const saved = load_game_from_storage(); // 저장된 게임 상태

    // 함수 내부 하단: 저장 데이터가 유효하면 상태 복원 후 메인 화면 진입
    if (!saved) {
        window.MH_AUDIO.play_sfx('cancel');
        return;
    }
    window.MH_AUDIO.play_sfx('confirm');

    game_state.gender = saved.gender || 'girl';
    game_state.name = saved.name || '맹혜라';
    game_state.month_index = clamp_num(saved.month_index || 0, 0, window.MH_DATA.TOTAL_MONTHS - 1);
    game_state.gold = typeof saved.gold === 'number' ? saved.gold : window.MH_DATA.STARTING_GOLD;
    game_state.care_left = typeof saved.care_left === 'number' ? saved.care_left : window.MH_DATA.CARE_LIMIT_PER_MONTH;
    game_state.equipped_outfit = saved.equipped_outfit || 'hoodie';
    game_state.owned_items = Array.isArray(saved.owned_items) ? saved.owned_items : ['hoodie'];
    game_state.stats = Object.assign({}, window.MH_DATA.INITIAL_STATS, saved.stats || {});
    game_state.diary = Array.isArray(saved.diary) ? saved.diary : [];
    game_state.crisis_triggered_months = Array.isArray(saved.crisis_triggered_months) ? saved.crisis_triggered_months : [];
    game_state.room_pos = { x: 108, y: 84, dir: 'down', walk_frame: 0 };
    game_state.walk_target = null;
    game_state.is_running_schedule = false;
    game_state.active_activity_stage = null;

    render_hud_and_stats();
    switch_screen('main');
    start_dialogue_sequence([
        {
            emotion: compute_mood_summary().emotion,
            text: '어서 와! 나 기다리고 있었어. 오늘도 같이 힘내자, 응?'
        }
    ]);
}

/**
 * 2026-12-10
 * 타이틀 화면의 '새로 시작하기' 버튼 클릭을 처리합니다.
 */
function handle_title_new_click() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 확인음 재생 및 생성 화면으로 이동
    window.MH_AUDIO.play_sfx('confirm');
    ui_refs.create_error_msg.textContent = '';
    switch_screen('create');
    ui_refs.input_char_name.focus();
}

/**
 * 2026-12-10
 * 캐릭터 생성 화면에서 성별 카드 클릭을 처리합니다.
 *
 * param:
 *  event: 클릭 이벤트 객체
 */
function handle_gender_card_click(event) {
    // 함수 내부 상단: 카드에 지정된 성별 코드
    const gender = event.currentTarget.dataset.gender; // 선택된 성별

    // 함수 내부 하단: 성별 전환 실행
    select_creation_gender(gender);
}

/**
 * 2026-12-10
 * 캐릭터 생성 폼 제출 시 이름 유효성을 검사한 뒤 새 게임을 시작합니다.
 *
 * param:
 *  event: 폼 submit 이벤트 객체
 */
function handle_create_form_submit(event) {
    // 함수 내부 상단: 입력된 이름 문자열
    const raw_name = ui_refs.input_char_name.value.trim(); // 앞뒤 공백을 제거한 이름

    // 함수 내부 하단: 빈 이름 차단 후 정상 입력 시 게임 시작
    event.preventDefault();
    if (!raw_name) {
        window.MH_AUDIO.play_sfx('cancel');
        ui_refs.create_error_msg.textContent = '캐릭터 이름을 1자 이상 입력해 주세요.';
        ui_refs.input_char_name.focus();
        return;
    }
    window.MH_AUDIO.play_sfx('confirm');
    ui_refs.create_error_msg.textContent = '';
    start_new_game(game_state.create_gender, raw_name);
}

/**
 * 2026-12-10
 * 생성 화면에서 타이틀 화면으로 되돌아갑니다.
 */
function handle_create_back_click() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 취소 효과음 후 타이틀 복귀
    window.MH_AUDIO.play_sfx('cursor');
    switch_screen('title');
}

/**
 * 2026-12-10
 * 쯔꾸루 방 캔버스를 클릭했을 때 클릭 좌표의 가구로 걸어가 조사하거나 빈 바닥으로 이동합니다.
 *
 * param:
 *  event: 마우스 클릭 이벤트 객체
 */
function handle_room_canvas_click(event) {
    // 함수 내부 상단: 캔버스 대비 논리 픽셀(240x160) 환산 좌표 및 클릭 가구 탐색 변수
    const rect = ui_refs.room_canvas.getBoundingClientRect(); // 캔버스 화면 위치/크기
    const px = ((event.clientX - rect.left) / rect.width) * 240; // 논리 X 좌표(0~240)
    const py = ((event.clientY - rect.top) / rect.height) * 160; // 논리 Y 좌표(0~160)
    const ts = window.MH_PIXEL.TILE_SIZE; // 타일 크기(16)
    let clicked_obj = null; // 클릭된 가구 객체
    let i = 0; // 루프 인덱스
    let obj = null; // 검사 대상 가구

    // 함수 내부 하단: 가구 영역 판정 후 이동 목표 설정 또는 빈 바닥 이동
    if (game_state.is_running_schedule || !ui_refs.modal_backdrop.hidden) {
        return;
    }

    for (i = 0; i < window.MH_DATA.ROOM_OBJECTS.length; i += 1) {
        obj = window.MH_DATA.ROOM_OBJECTS[i];
        if (
            px >= obj.tile_x * ts &&
            px <= (obj.tile_x + obj.w_tiles) * ts &&
            py >= obj.tile_y * ts &&
            py <= (obj.tile_y + obj.h_tiles) * ts
        ) {
            clicked_obj = obj;
            break;
        }
    }

    if (clicked_obj) {
        game_state.walk_target = {
            x: clamp_num(clicked_obj.interact_x * ts - 12, ROOM_BOUNDS.min_x, ROOM_BOUNDS.max_x),
            y: clamp_num(clicked_obj.interact_y * ts - 24, ROOM_BOUNDS.min_y, ROOM_BOUNDS.max_y),
            interact_obj: clicked_obj
        };
    } else {
        game_state.walk_target = {
            x: clamp_num(px - 12, ROOM_BOUNDS.min_x, ROOM_BOUNDS.max_x),
            y: clamp_num(py - 24, ROOM_BOUNDS.min_y, ROOM_BOUNDS.max_y),
            interact_obj: null
        };
    }
}

/**
 * 2026-12-10
 * 조사 버튼 클릭 시 현재 인접한 가구와 상호작용합니다.
 */
function handle_room_interact_btn_click() {
    // 함수 내부 상단: 인접 가구 참조
    const near_obj = find_nearby_room_object(); // 인접한 방 가구

    // 함수 내부 하단: 인접 가구가 존재하면 상호작용 실행
    if (near_obj) {
        interact_with_room_object(near_obj);
    }
}

/**
 * 2026-12-10
 * 타이틀 메뉴에서 방향키(위/아래)로 선택한 버튼 강조 상태를 갱신합니다.
 *
 * param:
 *  delta: 이동 방향(-1: 위, 1: 아래, 0: 현재 유지)
 */
function move_title_menu_cursor(delta) {
    // 함수 내부 상단: 타이틀 버튼 목록 및 인덱스 탐색 변수
    const menu_btns = [ui_refs.btn_title_new, ui_refs.btn_title_continue, ui_refs.btn_title_endings]; // 타이틀 메뉴 버튼 배열
    let next_idx = runtime_state.title_menu_index; // 이동 후 후보 인덱스
    let tries = 0; // 비활성 버튼 건너뛰기 반복 횟수

    // 함수 내부 하단: 활성화된 버튼을 찾을 때까지 순환 이동 후 강조 클래스 반영
    for (tries = 0; tries < menu_btns.length; tries += 1) {
        if (delta !== 0) {
            next_idx = (next_idx + delta + menu_btns.length) % menu_btns.length;
        }
        if (menu_btns[next_idx] && !menu_btns[next_idx].disabled) {
            break;
        }
        if (delta === 0) {
            next_idx = (next_idx + 1) % menu_btns.length;
        }
    }

    runtime_state.title_menu_index = next_idx;
    for (tries = 0; tries < menu_btns.length; tries += 1) {
        if (menu_btns[tries]) {
            menu_btns[tries].classList.toggle('is-selected', tries === next_idx);
        }
    }
}

/**
 * 2026-12-10
 * 키보드 누름 이벤트를 처리해 타이틀 메뉴 선택, 방 이동, 대사 넘김/조사, 모달 닫기를 수행합니다.
 *
 * param:
 *  event: keydown 이벤트 객체
 */
function handle_global_keydown(event) {
    // 함수 내부 상단: 현재 포커스 요소 태그, 타이틀 메뉴 버튼 목록, 인접 가구 참조
    const tag = document.activeElement ? document.activeElement.tagName : ''; // 현재 포커스된 태그명
    const title_btns = [ui_refs.btn_title_new, ui_refs.btn_title_continue, ui_refs.btn_title_endings]; // 타이틀 메뉴 버튼 배열
    let near_obj = null; // 인접 가구 참조

    // 함수 내부 하단: 입력창 포커스가 아닐 때 화면별 키보드 단축키 처리
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
        return;
    }

    if (event.code === 'Escape' && !ui_refs.modal_backdrop.hidden) {
        close_modal();
        return;
    }

    // 타이틀 화면 키보드 메뉴 이동 및 확정 처리
    if (game_state.active_screen === 'title' && ui_refs.modal_backdrop.hidden) {
        if (event.code === 'ArrowUp' || event.code === 'KeyW') {
            event.preventDefault();
            window.MH_AUDIO.play_sfx('cursor');
            move_title_menu_cursor(-1);
            return;
        }
        if (event.code === 'ArrowDown' || event.code === 'KeyS') {
            event.preventDefault();
            window.MH_AUDIO.play_sfx('cursor');
            move_title_menu_cursor(1);
            return;
        }
        if (event.code === 'Enter' || event.code === 'Space' || event.code === 'KeyZ') {
            event.preventDefault();
            if (title_btns[runtime_state.title_menu_index] && !title_btns[runtime_state.title_menu_index].disabled) {
                title_btns[runtime_state.title_menu_index].click();
            }
            return;
        }
    }

    if (
        event.code === 'ArrowUp' ||
        event.code === 'ArrowDown' ||
        event.code === 'ArrowLeft' ||
        event.code === 'ArrowRight' ||
        event.code === 'KeyW' ||
        event.code === 'KeyA' ||
        event.code === 'KeyS' ||
        event.code === 'KeyD'
    ) {
        runtime_state.pressed_keys[event.code] = true;
        if (game_state.active_screen === 'main' && ui_refs.modal_backdrop.hidden) {
            event.preventDefault();
        }
    }

    if ((event.code === 'Space' || event.code === 'Enter' || event.code === 'KeyZ') && game_state.active_screen === 'main' && ui_refs.modal_backdrop.hidden) {
        event.preventDefault();
        if (runtime_state.current_dialog && (runtime_state.typed_chars < runtime_state.current_dialog.formatted_text.length || runtime_state.dialog_queue.length > 0)) {
            step_or_advance_dialogue();
            return;
        }
        near_obj = find_nearby_room_object();
        if (near_obj) {
            interact_with_room_object(near_obj);
        }
    }
}

/**
 * 2026-12-10
 * 키보드에서 손을 뗄 때 이동 키 상태를 해제합니다.
 *
 * param:
 *  event: keyup 이벤트 객체
 */
function handle_global_keyup(event) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 눌림 상태 제거
    runtime_state.pressed_keys[event.code] = false;
}

/**
 * 2026-12-10
 * 화면 하단 미니 방향패드 버튼 누름 시 연속 이동 방향을 지정합니다.
 *
 * param:
 *  event: pointerdown 이벤트 객체
 */
function handle_dpad_press(event) {
    // 함수 내부 상단: 방향 속성 값
    const dir = event.currentTarget.dataset.dir; // 누른 방향키

    // 함수 내부 하단: 홀드 방향 설정
    runtime_state.held_dpad_dir = dir;
}

/**
 * 2026-12-10
 * 화면 미니 방향패드에서 손을 떼면 연속 이동을 멈춥니다.
 */
function handle_dpad_release() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 홀드 방향 초기화
    runtime_state.held_dpad_dir = null;
}

/**
 * 2026-12-10
 * 배경음악 토글 버튼 클릭 시 오르골 BGM을 켜거나 끕니다.
 */
function handle_toggle_bgm_click() {
    // 함수 내부 상단: 토글 후 상태 플래그
    const enabled = window.MH_AUDIO.toggle_bgm_setting(); // 변경된 BGM 활성 여부

    // 함수 내부 하단: 버튼 라벨 갱신
    ui_refs.btn_toggle_bgm.textContent = enabled ? '🎵 BGM ON' : '🎵 BGM OFF';
}

/**
 * 2026-12-10
 * 효과음 토글 버튼 클릭 시 도트 효과음을 켜거나 끕니다.
 */
function handle_toggle_sfx_click() {
    // 함수 내부 상단: 토글 후 상태 플래그
    const enabled = window.MH_AUDIO.toggle_sfx_setting(); // 변경된 효과음 활성 여부

    // 함수 내부 하단: 버튼 라벨 갱신
    ui_refs.btn_toggle_sfx.textContent = enabled ? '🔊 효과음' : '🔇 무음';
}

/**
 * 2026-12-10
 * 저장 버튼 클릭 시 현재 상태를 저장합니다.
 */
function handle_manual_save_click() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 알림 포함 저장 실행
    save_game_to_storage(false);
}

/**
 * 2026-12-10
 * 타이틀 복귀 버튼 클릭 시 현재 상태를 저장한 뒤 타이틀 화면으로 이동합니다.
 */
function handle_back_to_title_click() {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 스케줄 실행 중이 아니면 자동 저장 후 타이틀 이동
    if (game_state.is_running_schedule) {
        return;
    }
    window.MH_AUDIO.play_sfx('cursor');
    save_game_to_storage(true);
    switch_screen('title');
}

/**
 * 2026-12-10
 * 모달 배경 영역 클릭 시 닫기 가능 상태면 모달을 닫습니다.
 *
 * param:
 *  event: 배경 클릭 이벤트 객체
 */
function handle_modal_backdrop_click(event) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 백드롭 직접 클릭 시에만 닫기
    if (event.target === ui_refs.modal_backdrop) {
        close_modal();
    }
}

/**
 * 2026-12-10
 * 애플리케이션의 모든 UI 버튼 및 입력 이벤트 리스너를 연결하고 루프를 시작합니다.
 */
function init_game() {
    // 함수 내부 상단: 미니 방향패드 버튼 목록 및 루프 인덱스
    const dpad_btns = document.querySelectorAll('.dpad-btn'); // 화면 이동 보조 버튼들
    let i = 0; // 루프 인덱스

    // 함수 내부 하단: 정적 아이콘 초기화, 이벤트 바인딩, 애니메이션 루프 시작
    window.MH_PIXEL.draw_gold_icon(ui_refs.icon_gold_canvas);
    refresh_title_meta();

    // 타이틀 화면 메뉴 버튼 이벤트 연결
    ui_refs.btn_title_new.addEventListener('click', handle_title_new_click);
    ui_refs.btn_title_continue.addEventListener('click', handle_continue_game_click);
    ui_refs.btn_title_endings.addEventListener('click', open_title_endings_modal);

    // 캐릭터 생성 화면 성별 선택·뒤로가기·이름 제출 이벤트 연결
    ui_refs.btn_create_back.addEventListener('click', handle_create_back_click);
    ui_refs.btn_gender_girl.addEventListener('click', handle_gender_card_click);
    ui_refs.btn_gender_boy.addEventListener('click', handle_gender_card_click);
    ui_refs.create_form.addEventListener('submit', handle_create_form_submit);

    // 상단 HUD 제어 버튼 이벤트 연결
    ui_refs.btn_toggle_bgm.addEventListener('click', handle_toggle_bgm_click);
    ui_refs.btn_toggle_sfx.addEventListener('click', handle_toggle_sfx_click);
    ui_refs.btn_save_game.addEventListener('click', handle_manual_save_click);
    ui_refs.btn_back_title.addEventListener('click', handle_back_to_title_click);

    // 쯔꾸루 방 캔버스·미니 패드·대화창 진행 이벤트 연결
    ui_refs.room_canvas.addEventListener('click', handle_room_canvas_click);
    ui_refs.btn_room_interact.addEventListener('click', handle_room_interact_btn_click);
    ui_refs.dialog_box.addEventListener('click', step_or_advance_dialogue);
    ui_refs.btn_dialog_next.addEventListener('click', step_or_advance_dialogue);

    for (i = 0; i < dpad_btns.length; i += 1) {
        dpad_btns[i].addEventListener('pointerdown', handle_dpad_press);
        dpad_btns[i].addEventListener('pointerup', handle_dpad_release);
        dpad_btns[i].addEventListener('pointerleave', handle_dpad_release);
        dpad_btns[i].addEventListener('pointercancel', handle_dpad_release);
    }

    // 우측 프린세스 메이커 행동 커맨드 버튼 이벤트 연결
    ui_refs.btn_cmd_schedule.addEventListener('click', open_schedule_modal);
    ui_refs.btn_cmd_talk.addEventListener('click', open_talk_modal);
    ui_refs.btn_cmd_shop.addEventListener('click', open_shop_modal);
    ui_refs.btn_cmd_diary.addEventListener('click', open_diary_modal);

    // 공용 모달 닫기 및 전역 키보드 입력 이벤트 연결
    ui_refs.btn_modal_close.addEventListener('click', close_modal);
    ui_refs.modal_backdrop.addEventListener('click', handle_modal_backdrop_click);
    window.addEventListener('keydown', handle_global_keydown);
    window.addEventListener('keyup', handle_global_keyup);

    // 60fps 픽셀 애니메이션 루프 시작
    requestAnimationFrame(animation_loop);
}

// DOM 로드 완료 시 게임 초기화 실행
window.addEventListener('DOMContentLoaded', init_game);
