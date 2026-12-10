/* ==========================================================================
   맹혜라 키우기 — 프로시저럴 16비트 픽셀 아트 스프라이트 · 초상화 · 쯔꾸루 맵 렌더러
   ========================================================================== */

// 1) 모듈 최상단: 픽셀 팔레트 및 의상·오브젝트 색상 상수 구역
const TILE_SIZE = 16; // 쯔꾸루 방 캔버스의 1타일 가로세로 픽셀 크기
const ROOM_COLS = 15; // 방 가로 타일 수 (15 * 16 = 240px)
const ROOM_ROWS = 10; // 방 세로 타일 수 (10 * 16 = 160px)

const OUTFIT_PALETTES = {
    hoodie: {
        main: '#1e1529',
        shadow: '#110a1a',
        accent: '#ff5c9e',
        trim: '#fff2f8',
        bottom: '#160f21'
    },
    jirai: {
        main: '#24152b',
        shadow: '#120917',
        accent: '#ff3b8b',
        trim: '#ffe8f4',
        bottom: '#160d1c'
    },
    pajama: {
        main: '#ff9ec7',
        shadow: '#d96c9b',
        accent: '#ffffff',
        trim: '#fff5fa',
        bottom: '#f285b4'
    },
    blazer: {
        main: '#1c2238',
        shadow: '#101424',
        accent: '#e11d68',
        trim: '#f8fafc',
        bottom: '#14182b'
    }
}; // 착용 의상 ID별 지뢰계 블랙·핑크 중심 도트 컬러 팔레트 매핑

const SKIN_PALETTE = {
    outline: '#140c1f',
    base: '#fff0ec',
    shade: '#e8cbd6',
    blush: '#ff7aa8',
    pien: '#ff3b78',
    hair_dark: '#181122',
    hair_mid: '#2b1f3d',
    hair_hi: '#523b70',
    eye_iris: '#ff3b8b',
    eye_dark: '#381036',
    eye_white: '#ffffff',
    silver: '#e2e8f0'
}; // 지뢰계 도자기 피부·블랙 헤어·피엔 눈동자 공용 팔레트

const BUNNY_POSTER_MATRIX = [
    '.P....P.',
    '.PW..WP.',
    '.PW..WP.',
    '.WWWWWW.',
    'WWKWWKWW',
    'WWWPWWWW',
    '.WWWWWW.'
]; // 방 벽면에 걸리는 토끼 포스터 도트 매트릭스

const MOON_ICON_MATRIX = [
    '......MMMMMM....',
    '....MMMMMMMMMM..',
    '...MMMMMM.......',
    '..MMMMM.........',
    '.MMMMM..........',
    '.MMMM...........',
    'MMMMM...........',
    'MMMMM...........',
    '.MMMM...........',
    '.MMMMM..........',
    '..MMMMM.........',
    '...MMMMMM.......',
    '....MMMMMMMMMM..',
    '......MMMMMM....'
]; // 타이틀 밤하늘용 픽셀 초승달 매트릭스

const GOLD_ICON_MATRIX = [
    '....YYYYYY......',
    '..YYWWWWWWYY....',
    '.YWWYYYYYYWWY...',
    '.YWYYGGGGYYWY...',
    'YWYYGGYYGGYYWY..',
    'YWYGGY..YGGYWY..',
    'YWYGG....GGYWY..',
    'YWYGG..GGGGYWY..',
    'YWYGGY..GGGYWY..',
    'YWYYGGYYGGYYWY..',
    '.YWYYGGGGYYWY...',
    '.YWWYYYYYYWWY...',
    '..YYWWWWWWYY....',
    '....YYYYYY......',
    '................',
    '................'
]; // 16x16 골드 코인 도트 매트릭스

// 2) 모듈 하단: 픽셀 드로잉 유틸리티 및 렌더링 함수 구역

/**
 * 2026-12-10
 * 캔버스의 픽셀 스무딩을 끄고 지정된 사각형 영역을 1픽셀 단위로 선명하게 채웁니다.
 *
 * param:
 *  ctx: 대상 2D 렌더링 컨텍스트
 *  x: 시작 X 좌표
 *  y: 시작 Y 좌표
 *  w: 너비(px)
 *  h: 높이(px)
 *  color: 채우기 색상 문자열
 */
function px_rect(ctx, x, y, w, h, color) {
    // 함수 내부 상단: 지역 변수 없음

    // 함수 내부 하단: 정수 좌표 정렬 후 사각형 렌더링
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/**
 * 2026-12-10
 * 문자열 행렬로 정의된 픽셀 아이콘을 캔버스에 그립니다.
 *
 * param:
 *  ctx: 대상 2D 렌더링 컨텍스트
 *  matrix: 문자열 배열 형태의 픽셀 데이터
 *  color_map: 문자 키와 색상 코드 매핑 객체
 *  offset_x: 시작 X 좌표
 *  offset_y: 시작 Y 좌표
 */
function draw_matrix(ctx, matrix, color_map, offset_x, offset_y) {
    // 함수 내부 상단: 반복 인덱스 및 문자 추출 변수
    let row_idx = 0; // 현재 행 인덱스
    let col_idx = 0; // 현재 열 인덱스
    let row_str = ''; // 현재 행 문자열
    let ch = ''; // 단일 픽셀 문자 키

    // 함수 내부 하단: 각 행과 열을 순회하며 매핑된 색상 점 출력
    for (row_idx = 0; row_idx < matrix.length; row_idx += 1) {
        row_str = matrix[row_idx];
        for (col_idx = 0; col_idx < row_str.length; col_idx += 1) {
            ch = row_str.charAt(col_idx);
            if (ch !== '.' && color_map[ch]) {
                ctx.fillStyle = color_map[ch];
                ctx.fillRect(offset_x + col_idx, offset_y + row_idx, 1, 1);
            }
        }
    }
}

/**
 * 2026-12-10
 * 상단 HUD 소지금 옆에 들어가는 16x16 골드 코인 도트 아이콘을 그립니다.
 *
 * param:
 *  canvas: 대상 HTMLCanvasElement
 */
function draw_gold_icon(canvas) {
    // 함수 내부 상단: 2D 컨텍스트 및 코인 팔레트
    const ctx = canvas ? canvas.getContext('2d') : null; // 캔버스 2D 컨텍스트
    const coin_colors = {
        Y: '#eab308',
        W: '#fef08a',
        G: '#a16207'
    }; // 코인 음영 색상표

    // 함수 내부 하단: 캔버스 초기화 및 코인 매트릭스 출력
    if (!ctx) {
        return;
    }
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    draw_matrix(ctx, GOLD_ICON_MATRIX, coin_colors, 0, 0);
}

/**
 * 2026-12-10
 * 24x32 크기의 쯔꾸루풍 SD 치비 캐릭터 스프라이트를 그립니다.
 *
 * param:
 *  canvas_or_ctx: 대상 캔버스 또는 2D 컨텍스트
 *  options: { gender, outfit, dir, walk_frame, pose, tick, x, y } 설정 객체
 */
function draw_chibi_sprite(canvas_or_ctx, options) {
    // 함수 내부 상단: 옵션 파싱 및 기본 좌표/색상 설정
    const is_canvas = typeof canvas_or_ctx.getContext === 'function'; // 전달 인자가 캔버스인지 여부
    const ctx = is_canvas ? canvas_or_ctx.getContext('2d') : canvas_or_ctx; // 실제 2D 렌더링 컨텍스트
    const gender = options.gender || 'girl'; // 성별('girl' | 'boy')
    const outfit = OUTFIT_PALETTES[options.outfit] || OUTFIT_PALETTES.hoodie; // 착용 의상 색상표
    const dir = options.dir || 'down'; // 바라보는 방향('down' | 'up' | 'left' | 'right')
    const walk_frame = options.walk_frame || 0; // 걷기 애니메이션 프레임(0, 1, 2)
    const pose = options.pose || 'idle'; // 특수 포즈('idle', 'sleep', 'phone', 'happy', 'hug', 'study', 'work')
    const tick = options.tick || 0; // 프레임 틱(눈 깜박임·움직임 계산용)
    const ox = Math.round(options.x || 0); // 기준 좌상단 X 좌표
    const oy = Math.round(options.y || 0); // 기준 좌상단 Y 좌표
    const bob_y = (walk_frame === 1 || pose === 'happy') ? -1 : 0; // 걷기/기쁨 시 1픽셀 상하 바운스
    const is_blink = pose === 'sleep' || (tick % 140 > 134); // 눈 감음 여부
    const is_side = dir === 'left' || dir === 'right'; // 측면 방향 여부
    const left_leg_dy = walk_frame === 1 ? -1 : 0; // 왼다리 걸음 오프셋
    const right_leg_dy = walk_frame === 2 ? -1 : 0; // 오른다리 걸음 오프셋

    // 함수 내부 하단: 그림자 -> 다리 -> 몸통 -> 머리 -> 표정/소품 순으로 도트 렌더링
    if (!ctx) {
        return;
    }
    ctx.imageSmoothingEnabled = false;
    if (is_canvas) {
        ctx.clearRect(0, 0, canvas_or_ctx.width, canvas_or_ctx.height);
    }

    ctx.save();
    // 오른쪽 방향은 왼쪽 스프라이트를 수평 반전해 대칭 처리
    if (dir === 'right') {
        ctx.translate(ox + 24, oy);
        ctx.scale(-1, 1);
    } else {
        ctx.translate(ox, oy);
    }

    // 바닥 그림자 타원
    px_rect(ctx, 6, 29, 12, 2, 'rgba(10, 6, 18, 0.55)');

    // 취침 포즈 전용 누운 듯한 이불 실루엣
    if (pose === 'sleep') {
        px_rect(ctx, 3, 18, 18, 11, outfit.shadow);
        px_rect(ctx, 4, 19, 16, 9, outfit.main);
        px_rect(ctx, 4, 18, 16, 2, outfit.trim);
    } else {
        // 다리 및 양말·반창고 디테일
        px_rect(ctx, 8, 25 + left_leg_dy, 3, 4, SKIN_PALETTE.base);
        px_rect(ctx, 13, 25 + right_leg_dy, 3, 4, SKIN_PALETTE.base);
        px_rect(ctx, 8, 27 + left_leg_dy, 3, 2, outfit.bottom);
        px_rect(ctx, 13, 27 + right_leg_dy, 3, 2, outfit.bottom);
        if (gender === 'girl') {
            // 여자 캐릭터 무릎 흰 반창고 포인트
            px_rect(ctx, 9, 25 + left_leg_dy, 2, 1, '#ffffff');
        }

        // 상체 및 하의(치마/반바지)
        px_rect(ctx, 7, 17 + bob_y, 10, 8, SKIN_PALETTE.outline);
        px_rect(ctx, 8, 17 + bob_y, 8, 6, outfit.main);
        px_rect(ctx, 8, 20 + bob_y, 8, 3, outfit.shadow);
        px_rect(ctx, 7, 23 + bob_y, 10, 3, outfit.bottom);

        // 의상별 흉부 지뢰계 레이스·리본 포인트
        if (dir !== 'up') {
            px_rect(ctx, 9, 17 + bob_y, 6, 1, outfit.trim);
            px_rect(ctx, 10, 18 + bob_y, 4, 2, outfit.accent);
            px_rect(ctx, 11, 18 + bob_y, 2, 1, '#ffe4f3');
            px_rect(ctx, 8, 22 + bob_y, 8, 1, outfit.accent);
        }

        // 팔 포즈 분기
        if (pose === 'happy') {
            px_rect(ctx, 5, 14 + bob_y, 2, 4, outfit.main);
            px_rect(ctx, 17, 14 + bob_y, 2, 4, outfit.main);
            px_rect(ctx, 5, 13 + bob_y, 2, 2, SKIN_PALETTE.base);
            px_rect(ctx, 17, 13 + bob_y, 2, 2, SKIN_PALETTE.base);
        } else if (pose === 'phone') {
            px_rect(ctx, 6, 18 + bob_y, 2, 4, outfit.main);
            px_rect(ctx, 15, 18 + bob_y, 3, 3, outfit.main);
            px_rect(ctx, 11, 18 + bob_y, 3, 4, '#ff9ecd');
        } else {
            px_rect(ctx, 6, 18 + bob_y, 2, 5, outfit.main);
            px_rect(ctx, 16, 18 + bob_y, 2, 5, outfit.main);
            px_rect(ctx, 6, 22 + bob_y, 2, 2, SKIN_PALETTE.base);
            px_rect(ctx, 16, 22 + bob_y, 2, 2, SKIN_PALETTE.base);
        }
    }

    // 머리 외곽선 및 뒷머리
    px_rect(ctx, 5, 3 + bob_y, 14, 14, SKIN_PALETTE.outline);
    px_rect(ctx, 4, 5 + bob_y, 16, 10, SKIN_PALETTE.outline);

    // 성별별 지뢰계 헤어스타일(여자: 빅 리본 트윈테일, 남자: 다크 울프컷 + 실버 클립)
    if (gender === 'girl') {
        px_rect(ctx, 2, 9 + bob_y, 4, 9, SKIN_PALETTE.hair_dark);
        px_rect(ctx, 18, 9 + bob_y, 4, 9, SKIN_PALETTE.hair_dark);
        px_rect(ctx, 3, 7 + bob_y, 3, 3, outfit.accent);
        px_rect(ctx, 18, 7 + bob_y, 3, 3, outfit.accent);
    } else {
        px_rect(ctx, 4, 9 + bob_y, 2, 7, SKIN_PALETTE.hair_dark);
        px_rect(ctx, 18, 9 + bob_y, 2, 7, SKIN_PALETTE.hair_dark);
        px_rect(ctx, 11, 1 + bob_y, 2, 2, SKIN_PALETTE.hair_mid);
        px_rect(ctx, 12, 2 + bob_y, 2, 1, SKIN_PALETTE.hair_mid);
    }

    // 머리카락 기본 볼륨
    px_rect(ctx, 5, 4 + bob_y, 14, 11, SKIN_PALETTE.hair_dark);
    px_rect(ctx, 6, 5 + bob_y, 12, 3, SKIN_PALETTE.hair_mid);
    px_rect(ctx, 7, 5 + bob_y, 4, 1, SKIN_PALETTE.hair_hi);
    px_rect(ctx, 13, 5 + bob_y, 3, 1, SKIN_PALETTE.hair_hi);

    // 기본 후드/파자마/지뢰셋업에 토끼 귀 포인트 추가
    if (options.outfit === 'pajama' || options.outfit === 'hoodie') {
        px_rect(ctx, 6, 0 + bob_y, 3, 4, outfit.main);
        px_rect(ctx, 15, 0 + bob_y, 3, 4, outfit.main);
        px_rect(ctx, 7, 1 + bob_y, 1, 2, outfit.accent);
        px_rect(ctx, 16, 1 + bob_y, 1, 2, outfit.accent);
    } else if (options.outfit === 'jirai') {
        // 지뢰계 레이스 헤드드레스
        px_rect(ctx, 6, 3 + bob_y, 12, 2, outfit.trim);
        px_rect(ctx, 8, 2 + bob_y, 2, 1, outfit.accent);
        px_rect(ctx, 14, 2 + bob_y, 2, 1, outfit.accent);
    }

    // 뒷모습이 아닐 때 얼굴과 눈동자 렌더링
    if (dir !== 'up') {
        if (is_side) {
            px_rect(ctx, 6, 9 + bob_y, 9, 7, SKIN_PALETTE.base);
            px_rect(ctx, 12, 8 + bob_y, 5, 7, SKIN_PALETTE.hair_dark);
            if (is_blink) {
                px_rect(ctx, 8, 12 + bob_y, 2, 1, SKIN_PALETTE.outline);
            } else {
                px_rect(ctx, 8, 11 + bob_y, 2, 3, SKIN_PALETTE.eye_dark);
                px_rect(ctx, 8, 11 + bob_y, 1, 1, SKIN_PALETTE.eye_white);
                px_rect(ctx, 9, 13 + bob_y, 1, 1, SKIN_PALETTE.eye_iris);
            }
            px_rect(ctx, 7, 14 + bob_y, 3, 1, SKIN_PALETTE.pien);
        } else {
            px_rect(ctx, 6, 9 + bob_y, 12, 7, SKIN_PALETTE.base);
            px_rect(ctx, 6, 9 + bob_y, 12, 1, SKIN_PALETTE.shade);
            // 앞머리 틈새
            px_rect(ctx, 7, 8 + bob_y, 3, 2, SKIN_PALETTE.hair_dark);
            px_rect(ctx, 11, 8 + bob_y, 2, 2, SKIN_PALETTE.hair_dark);
            px_rect(ctx, 14, 8 + bob_y, 3, 2, SKIN_PALETTE.hair_dark);

            // 눈 렌더링
            if (is_blink) {
                px_rect(ctx, 8, 12 + bob_y, 2, 1, SKIN_PALETTE.outline);
                px_rect(ctx, 14, 12 + bob_y, 2, 1, SKIN_PALETTE.outline);
            } else {
                px_rect(ctx, 8, 11 + bob_y, 2, 3, SKIN_PALETTE.eye_dark);
                px_rect(ctx, 14, 11 + bob_y, 2, 3, SKIN_PALETTE.eye_dark);
                px_rect(ctx, 8, 11 + bob_y, 1, 1, SKIN_PALETTE.eye_white);
                px_rect(ctx, 14, 11 + bob_y, 1, 1, SKIN_PALETTE.eye_white);
                px_rect(ctx, 8, 13 + bob_y, 2, 1, SKIN_PALETTE.eye_iris);
                px_rect(ctx, 14, 13 + bob_y, 2, 1, SKIN_PALETTE.eye_iris);
            }

            // 지뢰계 붉은 눈밑 피엔 메이크업 & 반창고
            px_rect(ctx, 7, 14 + bob_y, 3, 1, SKIN_PALETTE.pien);
            px_rect(ctx, 14, 14 + bob_y, 3, 1, SKIN_PALETTE.pien);
            if (gender === 'girl') {
                px_rect(ctx, 15, 7 + bob_y, 2, 1, '#ff5c9e');
            } else {
                px_rect(ctx, 17, 13 + bob_y, 1, 1, SKIN_PALETTE.silver);
                px_rect(ctx, 15, 8 + bob_y, 2, 1, SKIN_PALETTE.silver);
            }
        }
    } else if (gender === 'girl') {
        // 뒷모습 리본 클립
        px_rect(ctx, 4, 8 + bob_y, 3, 2, outfit.accent);
        px_rect(ctx, 17, 8 + bob_y, 3, 2, outfit.accent);
    }

    // 인형 포옹 포즈 시 품에 토끼 인형 추가
    if (pose === 'hug') {
        px_rect(ctx, 9, 19 + bob_y, 6, 5, '#ffe4ef');
        px_rect(ctx, 9, 17 + bob_y, 2, 2, '#ffe4ef');
        px_rect(ctx, 13, 17 + bob_y, 2, 2, '#ffe4ef');
        px_rect(ctx, 10, 21 + bob_y, 1, 1, '#1a1126');
        px_rect(ctx, 13, 21 + bob_y, 1, 1, '#1a1126');
    }

    ctx.restore();
}

/**
 * 2026-12-10
 * 48x48 크기의 대화창·상태창용 픽셀 바스트 초상화를 렌더링합니다.
 *
 * param:
 *  canvas: 대상 48x48 HTMLCanvasElement
 *  options: { gender, outfit, emotion, is_talking, tick } 설정 객체
 */
function draw_portrait(canvas, options) {
    // 함수 내부 상단: 2D 컨텍스트, 감정 배경색 및 애니메이션 플래그
    const ctx = canvas ? canvas.getContext('2d') : null; // 48x48 초상화 컨텍스트
    const gender = options.gender || 'girl'; // 성별('girl' | 'boy')
    const outfit = OUTFIT_PALETTES[options.outfit] || OUTFIT_PALETTES.hoodie; // 의상 색상표
    const emotion = options.emotion || 'normal'; // 감정 상태('normal', 'happy', 'gloom', 'obsess', 'shy', 'sleepy')
    const tick = options.tick || 0; // 애니메이션 프레임 카운터
    const is_blink = emotion === 'sleepy' || (tick % 160 > 153); // 눈 깜박임 상태
    const mouth_open = Boolean(options.is_talking) && (Math.floor(tick / 6) % 2 === 0); // 대사 타이핑 중 입 열림 여부
    let bg_top = '#271c3e'; // 초상화 배경 상단 색
    let bg_bot = '#19112b'; // 초상화 배경 하단 색

    // 함수 내부 하단: 배경 -> 뒷머리 -> 상의 -> 얼굴/눈/입 -> 앞머리 -> 감정 FX 순서로 렌더링
    if (!ctx) {
        return;
    }
    ctx.imageSmoothingEnabled = false;

    if (emotion === 'happy') {
        bg_top = '#442654';
        bg_bot = '#2b1638';
    } else if (emotion === 'gloom') {
        bg_top = '#181e30';
        bg_bot = '#0e111c';
    } else if (emotion === 'obsess') {
        bg_top = '#4a1736';
        bg_bot = '#220b1b';
    } else if (emotion === 'shy') {
        bg_top = '#4f2848';
        bg_bot = '#2d152b';
    }

    // 배경 그라데이션 및 미세 체크 도트
    px_rect(ctx, 0, 0, 48, 24, bg_top);
    px_rect(ctx, 0, 24, 48, 24, bg_bot);
    px_rect(ctx, 3, 4, 2, 2, 'rgba(255,255,255,0.08)');
    px_rect(ctx, 41, 8, 2, 2, 'rgba(255,255,255,0.08)');

    // 뒷머리 레이어
    if (gender === 'girl') {
        // 양갈래 트윈테일 실루엣
        px_rect(ctx, 6, 16, 8, 26, SKIN_PALETTE.outline);
        px_rect(ctx, 34, 16, 8, 26, SKIN_PALETTE.outline);
        px_rect(ctx, 7, 17, 6, 24, SKIN_PALETTE.hair_dark);
        px_rect(ctx, 35, 17, 6, 24, SKIN_PALETTE.hair_dark);
        px_rect(ctx, 8, 20, 2, 16, SKIN_PALETTE.hair_mid);
        px_rect(ctx, 38, 20, 2, 16, SKIN_PALETTE.hair_mid);
        // 트윈테일 리본
        px_rect(ctx, 7, 17, 4, 4, outfit.accent);
        px_rect(ctx, 37, 17, 4, 4, outfit.accent);
    } else {
        // 남자 울프컷 목선 뒷머리
        px_rect(ctx, 10, 14, 28, 22, SKIN_PALETTE.outline);
        px_rect(ctx, 11, 15, 26, 20, SKIN_PALETTE.hair_dark);
        px_rect(ctx, 9, 26, 5, 9, SKIN_PALETTE.hair_dark);
        px_rect(ctx, 34, 26, 5, 9, SKIN_PALETTE.hair_dark);
    }

    // 목, 지뢰계 하트 초커 및 상체 의상
    px_rect(ctx, 20, 31, 8, 7, SKIN_PALETTE.shade);
    px_rect(ctx, 21, 32, 6, 5, SKIN_PALETTE.base);
    px_rect(ctx, 20, 33, 8, 2, '#140c1f');
    px_rect(ctx, 23, 33, 2, 2, SKIN_PALETTE.silver);
    px_rect(ctx, 9, 36, 30, 12, SKIN_PALETTE.outline);
    px_rect(ctx, 10, 37, 28, 11, outfit.main);
    px_rect(ctx, 10, 42, 28, 6, outfit.shadow);
    // 레이스 칼라·대형 리본·하트 참 디테일
    px_rect(ctx, 15, 36, 18, 4, outfit.trim);
    px_rect(ctx, 16, 40, 2, 1, outfit.trim);
    px_rect(ctx, 30, 40, 2, 1, outfit.trim);
    px_rect(ctx, 19, 38, 10, 5, outfit.accent);
    px_rect(ctx, 18, 39, 12, 3, outfit.accent);
    px_rect(ctx, 22, 39, 4, 3, '#b81d62');
    px_rect(ctx, 23, 40, 2, 1, SKIN_PALETTE.silver);
    if (options.outfit === 'hoodie') {
        px_rect(ctx, 17, 42, 1, 6, outfit.accent);
        px_rect(ctx, 30, 42, 1, 6, outfit.accent);
    }

    // 기본 토끼 후드 & 파자마 토끼 귀 장식
    if (options.outfit === 'pajama' || options.outfit === 'hoodie') {
        px_rect(ctx, 13, 1, 5, 9, outfit.main);
        px_rect(ctx, 30, 1, 5, 9, outfit.main);
        px_rect(ctx, 14, 3, 3, 6, options.outfit === 'pajama' ? '#ffffff' : outfit.accent);
        px_rect(ctx, 31, 3, 3, 6, options.outfit === 'pajama' ? '#ffffff' : outfit.accent);
    } else if (options.outfit === 'jirai') {
        // 고스로리 토끼 레이스 카추샤
        px_rect(ctx, 14, 4, 20, 3, outfit.trim);
        px_rect(ctx, 13, 1, 4, 5, '#1e1529');
        px_rect(ctx, 31, 1, 4, 5, '#1e1529');
        px_rect(ctx, 14, 2, 2, 3, outfit.accent);
        px_rect(ctx, 32, 2, 2, 3, outfit.accent);
    }

    // 얼굴형 및 귀
    px_rect(ctx, 12, 11, 24, 22, SKIN_PALETTE.outline);
    px_rect(ctx, 13, 12, 22, 19, SKIN_PALETTE.base);
    px_rect(ctx, 15, 31, 18, 2, SKIN_PALETTE.base);
    px_rect(ctx, 16, 32, 16, 1, SKIN_PALETTE.shade);
    px_rect(ctx, 11, 21, 2, 5, SKIN_PALETTE.base);
    px_rect(ctx, 35, 21, 2, 5, SKIN_PALETTE.base);
    if (gender === 'boy') {
        // 남자 캐릭터 실버 이어 피어싱
        px_rect(ctx, 35, 25, 2, 2, SKIN_PALETTE.silver);
    }

    // 머리 위 크라운 볼륨
    px_rect(ctx, 11, 6, 26, 10, SKIN_PALETTE.outline);
    px_rect(ctx, 12, 7, 24, 9, SKIN_PALETTE.hair_dark);
    px_rect(ctx, 14, 8, 20, 4, SKIN_PALETTE.hair_mid);
    px_rect(ctx, 16, 9, 6, 2, SKIN_PALETTE.hair_hi);
    px_rect(ctx, 26, 9, 5, 2, SKIN_PALETTE.hair_hi);

    // 눈썹 및 눈 표현
    if (emotion === 'gloom') {
        px_rect(ctx, 13, 12, 22, 5, 'rgba(20, 16, 40, 0.45)');
        px_rect(ctx, 16, 26, 4, 1, '#9ca3af');
        px_rect(ctx, 28, 26, 4, 1, '#9ca3af');
    }

    if (is_blink) {
        px_rect(ctx, 16, 23, 5, 1, SKIN_PALETTE.outline);
        px_rect(ctx, 27, 23, 5, 1, SKIN_PALETTE.outline);
    } else if (emotion === 'happy') {
        // 반달 눈웃음
        px_rect(ctx, 16, 22, 5, 1, SKIN_PALETTE.outline);
        px_rect(ctx, 15, 23, 1, 1, SKIN_PALETTE.outline);
        px_rect(ctx, 21, 23, 1, 1, SKIN_PALETTE.outline);
        px_rect(ctx, 27, 22, 5, 1, SKIN_PALETTE.outline);
        px_rect(ctx, 26, 23, 1, 1, SKIN_PALETTE.outline);
        px_rect(ctx, 32, 23, 1, 1, SKIN_PALETTE.outline);
    } else {
        // 대형 픽셀 아이리스 눈동자
        px_rect(ctx, 16, 20, 5, 1, SKIN_PALETTE.outline);
        px_rect(ctx, 27, 20, 5, 1, SKIN_PALETTE.outline);
        px_rect(ctx, 16, 21, 5, 4, SKIN_PALETTE.eye_white);
        px_rect(ctx, 27, 21, 5, 4, SKIN_PALETTE.eye_white);
        px_rect(ctx, 17, 21, 3, 4, SKIN_PALETTE.eye_dark);
        px_rect(ctx, 28, 21, 3, 4, SKIN_PALETTE.eye_dark);
        px_rect(ctx, 17, 23, 3, 2, emotion === 'obsess' ? '#ff2e93' : SKIN_PALETTE.eye_iris);
        px_rect(ctx, 28, 23, 3, 2, emotion === 'obsess' ? '#ff2e93' : SKIN_PALETTE.eye_iris);
        px_rect(ctx, 17, 21, 1, 1, '#ffffff');
        px_rect(ctx, 28, 21, 1, 1, '#ffffff');
        if (emotion === 'obsess') {
            // 과몰입 상태 하트 안광
            px_rect(ctx, 18, 22, 1, 1, '#ffe4f3');
            px_rect(ctx, 29, 22, 1, 1, '#ffe4f3');
        }
    }

    // 지뢰계 붉은 눈밑 피엔 메이크업 · 볼터치 · 토끼 반창고
    px_rect(ctx, 16, 25, 5, 1, SKIN_PALETTE.pien);
    px_rect(ctx, 27, 25, 5, 1, SKIN_PALETTE.pien);
    px_rect(ctx, 14, 26, 5, 2, SKIN_PALETTE.blush);
    px_rect(ctx, 29, 26, 5, 2, SKIN_PALETTE.blush);
    if (emotion === 'shy' || emotion === 'obsess') {
        px_rect(ctx, 15, 26, 1, 2, '#ff2e7e');
        px_rect(ctx, 17, 26, 1, 2, '#ff2e7e');
        px_rect(ctx, 30, 26, 1, 2, '#ff2e7e');
        px_rect(ctx, 32, 26, 1, 2, '#ff2e7e');
    }
    if (gender === 'girl') {
        // 오른쪽 볼 위 토끼 귀 모양 반창고
        px_rect(ctx, 29, 27, 5, 2, '#ffffff');
        px_rect(ctx, 31, 27, 2, 2, '#ffb3d6');
    } else {
        // 남자 지뢰계 콧등/볼 반창고 포인트
        px_rect(ctx, 22, 25, 4, 2, '#ffffff');
        px_rect(ctx, 23, 25, 2, 2, '#ffb3d6');
    }

    // 입 표정 및 타이핑 립싱크
    if (mouth_open) {
        px_rect(ctx, 22, 29, 4, 2, '#c0446b');
        px_rect(ctx, 23, 29, 2, 1, '#ff9ebb');
    } else if (emotion === 'happy') {
        px_rect(ctx, 22, 29, 4, 1, '#b84267');
        px_rect(ctx, 21, 28, 1, 1, '#b84267');
        px_rect(ctx, 26, 28, 1, 1, '#b84267');
    } else if (emotion === 'gloom') {
        px_rect(ctx, 22, 30, 4, 1, '#7c3f58');
        px_rect(ctx, 21, 31, 1, 1, '#7c3f58');
        px_rect(ctx, 26, 31, 1, 1, '#7c3f58');
    } else {
        px_rect(ctx, 23, 29, 2, 1, '#a84b6a');
    }

    // 앞머리 및 성별별 헤어 디테일(토끼 머리핀 / 실버 클립)
    px_rect(ctx, 12, 14, 4, 9, SKIN_PALETTE.hair_dark);
    px_rect(ctx, 32, 14, 4, 9, SKIN_PALETTE.hair_dark);
    px_rect(ctx, 16, 14, 3, 6, SKIN_PALETTE.hair_dark);
    px_rect(ctx, 21, 13, 3, 7, SKIN_PALETTE.hair_dark);
    px_rect(ctx, 26, 14, 4, 6, SKIN_PALETTE.hair_dark);
    if (gender === 'girl') {
        px_rect(ctx, 29, 14, 4, 2, '#ff5c9e');
        px_rect(ctx, 30, 12, 1, 2, '#fff2f8');
        px_rect(ctx, 32, 12, 1, 2, '#fff2f8');
    } else {
        px_rect(ctx, 23, 4, 3, 3, SKIN_PALETTE.hair_mid);
        px_rect(ctx, 25, 3, 3, 2, SKIN_PALETTE.hair_dark);
        px_rect(ctx, 15, 14, 4, 1, SKIN_PALETTE.silver);
        px_rect(ctx, 16, 15, 2, 1, '#ff5c9e');
    }

    // 감정 이펙트(하트 / 반짝이 / 눈물)
    if (emotion === 'obsess') {
        px_rect(ctx, 6, 7, 2, 2, '#ff5ea8');
        px_rect(ctx, 9, 7, 2, 2, '#ff5ea8');
        px_rect(ctx, 7, 9, 3, 2, '#ff5ea8');
        px_rect(ctx, 8, 11, 1, 1, '#ff5ea8');
    } else if (emotion === 'happy') {
        px_rect(ctx, 7, 8, 3, 1, '#fde047');
        px_rect(ctx, 8, 7, 1, 3, '#fde047');
        px_rect(ctx, 39, 10, 3, 1, '#fde047');
        px_rect(ctx, 40, 9, 1, 3, '#fde047');
    } else if (emotion === 'gloom') {
        px_rect(ctx, 16, 25, 1, 2, '#93c5fd');
        px_rect(ctx, 31, 25, 1, 2, '#93c5fd');
    }
}

/**
 * 2026-12-10
 * 타이틀 화면 뒤쪽에 깔리는 밤하늘 픽셀 도시·초승달 배경을 그립니다.
 *
 * param:
 *  canvas: 대상 타이틀 배경 HTMLCanvasElement(320x200)
 *  tick: 별빛·입자 애니메이션용 프레임 카운터
 */
function draw_title_backdrop(canvas, tick) {
    // 함수 내부 상단: 컨텍스트 및 별·빌딩 좌표 데이터
    const ctx = canvas ? canvas.getContext('2d') : null; // 타이틀 배경 캔버스 컨텍스트
    const star_coords = [
        [24, 18], [58, 42], [92, 20], [134, 52], [176, 16], [218, 36], [262, 22], [296, 46],
        [40, 74], [110, 82], [190, 68], [244, 80], [286, 72], [18, 105], [150, 30]
    ]; // 밤하늘 별 도트 좌표 배열
    let i = 0; // 루프 인덱스
    let bx = 0; // 빌딩 X 좌표
    let bh = 0; // 빌딩 높이

    // 함수 내부 하단: 밤하늘, 달, 별빛, 스카이라인, 창문 불빛 순으로 그리기
    if (!ctx) {
        return;
    }
    ctx.imageSmoothingEnabled = false;

    // 4단 픽셀 밤하늘 그라데이션
    px_rect(ctx, 0, 0, 320, 55, '#110a24');
    px_rect(ctx, 0, 55, 320, 50, '#1c1238');
    px_rect(ctx, 0, 105, 320, 50, '#2a184b');
    px_rect(ctx, 0, 155, 320, 45, '#3b1d5e');

    // 픽셀 초승달
    draw_matrix(ctx, MOON_ICON_MATRIX, { M: '#fef08a' }, 256, 22);
    px_rect(ctx, 248, 28, 2, 2, '#fde047');
    px_rect(ctx, 276, 40, 2, 2, '#fde047');

    // 반짝이는 별빛
    for (i = 0; i < star_coords.length; i += 1) {
        if ((tick + i * 9) % 45 < 34) {
            px_rect(ctx, star_coords[i][0], star_coords[i][1], 2, 2, i % 3 === 0 ? '#ffb3d6' : '#f8fafc');
        }
    }

    // 도시 실루엣 및 불 켜진 원룸 창문
    for (i = 0; i < 12; i += 1) {
        bx = i * 28;
        bh = 36 + ((i * 23) % 48);
        px_rect(ctx, bx, 200 - bh, 26, bh, '#0b0716');
        px_rect(ctx, bx + 5, 200 - bh + 8, 5, 6, i % 2 === 0 ? '#ff7eb6' : '#a78bfa');
        if (bh > 52) {
            px_rect(ctx, bx + 14, 200 - bh + 18, 5, 6, '#fde047');
        }
    }

    // 떠오르는 핑크 픽셀 하트 파티클
    for (i = 0; i < 6; i += 1) {
        const px = 35 + i * 52; // 하트 입자 X 위치
        const py = 185 - ((tick + i * 31) % 160); // 상승하는 하트 Y 위치
        px_rect(ctx, px, py, 3, 2, 'rgba(255, 126, 182, 0.55)');
        px_rect(ctx, px + 1, py + 2, 1, 1, 'rgba(255, 126, 182, 0.55)');
    }
}

/**
 * 2026-12-10
 * 쯔꾸루 스타일 15x10 타일 방 탐험 화면을 렌더링합니다.
 *
 * param:
 *  canvas: 대상 240x160 룸 캔버스
 *  state: 현재 게임 상태(캐릭터 위치·방향·의상·소유 장식·계절·스트레스 등)
 *  tick: 애니메이션 프레임 카운터
 *  near_obj: 캐릭터와 인접해 상호작용 가능한 오브젝트 객체 또는 null
 */
function draw_room_scene(canvas, state, tick, near_obj) {
    // 함수 내부 상단: 컨텍스트, 월별 계절 정보, 가구·타일 색상 변수
    const ctx = canvas ? canvas.getContext('2d') : null; // 240x160 방 캔버스 컨텍스트
    const month_info = window.MH_DATA.MONTHS_INFO[state.month_index] || window.MH_DATA.MONTHS_INFO[0]; // 현재 월의 계절·창밖 날씨 정보
    const owned = state.owned_items || []; // 구매한 방 장식 및 아이템 목록
    const stress = state.stats.stress || 0; // 현재 스트레스 수치
    let tx = 0; // 타일 가로 인덱스
    let ty = 0; // 타일 세로 인덱스
    let i = 0; // 파티클 루프 인덱스

    // 함수 내부 하단: 벽·창문·바닥·러그·가구·캐릭터·호버 마커 순으로 그리기
    if (!ctx) {
        return;
    }
    ctx.imageSmoothingEnabled = false;

    // 1) 상단 벽지 (타일 행 0~1) 및 가구 벽걸이 전구·토끼 포스터
    px_rect(ctx, 0, 0, 240, 32, '#281b42');
    for (tx = 0; tx < 240; tx += 8) {
        px_rect(ctx, tx, 0, 2, 32, '#201536');
        if (tx % 16 === 0) {
            px_rect(ctx, tx + 2, 3, 4, 1, '#584182');
            px_rect(ctx, tx + 3, 4, 2, 2, (tick + tx) % 40 < 20 ? '#fde047' : '#ff5c9e');
        }
    }
    px_rect(ctx, 36, 7, 16, 18, '#140c22');
    px_rect(ctx, 38, 9, 12, 14, '#472559');
    draw_matrix(ctx, BUNNY_POSTER_MATRIX, { W: '#fff5fa', P: '#ff6ba8', K: '#1a1126' }, 40, 12);
    px_rect(ctx, 0, 30, 240, 2, '#160e26');

    // 2) 중앙 계절 창문 (x: 96..144, y: 4..28) 및 파스텔 커튼
    px_rect(ctx, 90, 3, 60, 26, '#48346e');
    px_rect(ctx, 96, 5, 48, 12, month_info.sky_top);
    px_rect(ctx, 96, 17, 48, 10, month_info.sky_bot);
    // 창밖 날씨 입자(벚꽃/비/눈/반딧불)
    for (i = 0; i < 6; i += 1) {
        const wx = 98 + ((i * 9 + Math.floor(tick * 0.4)) % 44); // 창문 내 X 위치
        const wy = 6 + ((i * 7 + Math.floor(tick * 0.6)) % 19); // 창문 내 Y 위치
        if (month_info.weather === 'rain') {
            px_rect(ctx, wx, wy, 1, 3, '#93c5fd');
        } else if (month_info.weather === 'blossom') {
            px_rect(ctx, wx, wy, 2, 1, '#fbcfe8');
        } else if (month_info.weather === 'snow') {
            px_rect(ctx, wx, wy, 2, 2, '#ffffff');
        } else {
            px_rect(ctx, wx, wy, 1, 1, '#fef08a');
        }
    }
    // 창문 십자 프레임 및 좌우 커튼
    px_rect(ctx, 119, 5, 2, 22, '#48346e');
    px_rect(ctx, 96, 16, 48, 2, '#48346e');
    px_rect(ctx, 92, 5, 5, 22, '#7b4b8a');
    px_rect(ctx, 143, 5, 5, 22, '#7b4b8a');

    // 3) 방 바닥 나무 타일 및 체크무늬 파스텔 러그
    for (ty = 2; ty < ROOM_ROWS; ty += 1) {
        for (tx = 0; tx < ROOM_COLS; tx += 1) {
            const tile_color = (tx + ty) % 2 === 0 ? '#3a294d' : '#352547'; // 격자 바닥 톤
            px_rect(ctx, tx * TILE_SIZE, ty * TILE_SIZE, TILE_SIZE, TILE_SIZE, tile_color);
            px_rect(ctx, tx * TILE_SIZE, ty * TILE_SIZE + 15, TILE_SIZE, 1, '#2c1e3b');
        }
    }
    // 중앙 지뢰계 블랙·핑크 체크 러그 및 레이스 테두리 (타일 4~10, 행 4~7)
    for (ty = 4; ty <= 7; ty += 1) {
        for (tx = 4; tx <= 10; tx += 1) {
            const rug_color = (tx + ty) % 2 === 0 ? '#5c2653' : '#241430'; // 지뢰계 블랙·핑크 체크 색상
            px_rect(ctx, tx * TILE_SIZE, ty * TILE_SIZE, TILE_SIZE, TILE_SIZE, rug_color);
        }
    }
    px_rect(ctx, 64, 64, 112, 2, '#ff7eb6');
    px_rect(ctx, 64, 126, 112, 2, '#ff7eb6');
    for (tx = 66; tx < 174; tx += 6) {
        px_rect(ctx, tx, 62, 3, 2, '#ffe4f3');
        px_rect(ctx, tx, 128, 3, 2, '#ffe4f3');
    }

    // 4) 가구 1: 토끼 귀 쿠션 침대 (타일 1..3, 행 2..4 -> x:16..60, y:34..76)
    px_rect(ctx, 22, 28, 5, 7, '#1a1126');
    px_rect(ctx, 23, 29, 3, 5, '#ff7eb6');
    px_rect(ctx, 49, 28, 5, 7, '#1a1126');
    px_rect(ctx, 50, 29, 3, 5, '#ff7eb6');
    px_rect(ctx, 16, 34, 44, 42, '#140c20');
    px_rect(ctx, 18, 36, 40, 38, '#38224a');
    px_rect(ctx, 20, 38, 36, 12, '#fff2f8');
    // 침대 위 토끼 쿠션
    px_rect(ctx, 29, 39, 2, 3, '#ffc2de');
    px_rect(ctx, 35, 39, 2, 3, '#ffc2de');
    px_rect(ctx, 28, 41, 10, 6, '#ffc2de');
    px_rect(ctx, 30, 43, 1, 1, '#1a1126');
    px_rect(ctx, 35, 43, 1, 1, '#1a1126');
    px_rect(ctx, 20, 50, 36, 22, '#ff6ba8');
    px_rect(ctx, 20, 62, 36, 10, '#26142e');

    // 5) 가구 2: 토끼 인형 장식 선반 (타일 11..13, 행 2..3 -> x:176..224, y:32..60)
    px_rect(ctx, 176, 32, 48, 28, '#140c20');
    px_rect(ctx, 178, 34, 44, 24, '#452b54');
    px_rect(ctx, 178, 45, 44, 3, '#291736');
    // 기본 장식(소형 미니 토끼 + 지뢰계 다이어리)
    px_rect(ctx, 181, 36, 2, 3, '#fbcfe8');
    px_rect(ctx, 184, 36, 2, 3, '#fbcfe8');
    px_rect(ctx, 181, 39, 6, 5, '#fbcfe8');
    px_rect(ctx, 189, 39, 4, 6, '#ff5c9e');
    // 상점 구매 장식: 눈물점 토끼 인형
    if (owned.indexOf('rabbit_plush') !== -1) {
        px_rect(ctx, 198, 35, 2, 5, '#fff0f7');
        px_rect(ctx, 202, 35, 2, 5, '#fff0f7');
        px_rect(ctx, 197, 39, 8, 6, '#fff0f7');
        px_rect(ctx, 199, 41, 1, 1, '#1a1126');
        px_rect(ctx, 202, 41, 1, 1, '#1a1126');
        px_rect(ctx, 199, 42, 1, 1, '#ff4d8d');
    }
    // 상점 구매 장식: 검은 롭이어 지뢰 토끼 인형
    if (owned.indexOf('cat_plush') !== -1) {
        px_rect(ctx, 208, 38, 2, 6, '#140c20');
        px_rect(ctx, 217, 38, 2, 6, '#140c20');
        px_rect(ctx, 210, 38, 7, 7, '#1e1529');
        px_rect(ctx, 211, 40, 1, 1, '#ff3b8b');
        px_rect(ctx, 215, 40, 1, 1, '#ff3b8b');
        px_rect(ctx, 212, 43, 3, 2, '#ff5c9e');
    }
    // 상점 구매 장식: 라벤더 무드 캔들
    if (owned.indexOf('aroma_candle') !== -1) {
        px_rect(ctx, 186, 50, 6, 7, '#c4b5fd');
        px_rect(ctx, 188, 47, 2, 3, tick % 16 < 8 ? '#fef08a' : '#fb923c');
    }

    // 6) 가구 3: 고딕 전신 거울 (타일 1..2, 행 6..7 -> x:16..42, y:94..126)
    px_rect(ctx, 16, 94, 24, 32, '#1d122e');
    px_rect(ctx, 19, 97, 18, 26, '#7dd3fc');
    px_rect(ctx, 21, 99, 6, 18, '#bae6fd');
    px_rect(ctx, 26, 93, 4, 3, '#ff5c9e');

    // 7) 가구 4: 새벽 PC 책상 + 토끼 귀 모니터 (타일 11..13, 행 5..7 -> x:178..226, y:82..120)
    px_rect(ctx, 178, 86, 46, 30, '#140c20');
    px_rect(ctx, 180, 88, 42, 18, '#412854');
    // 모니터 상단 토끼 귀 커버
    px_rect(ctx, 191, 71, 4, 5, '#ff7eb6');
    px_rect(ctx, 207, 71, 4, 5, '#ff7eb6');
    // 모니터 화면 (네온 깜박임)
    px_rect(ctx, 188, 76, 26, 16, '#140e24');
    px_rect(ctx, 190, 78, 22, 12, '#ff85be');
    px_rect(ctx, 192, 80, 14, 2, '#ffffff');
    px_rect(ctx, 192, 84, 10, 2, tick % 30 < 15 ? '#22d3ee' : '#fef08a');
    // 키보드 및 토끼 딸기우유 컵
    px_rect(ctx, 190, 94, 18, 4, '#cbd5e1');
    px_rect(ctx, 212, 93, 5, 6, '#ff9ecd');
    // 의자
    px_rect(ctx, 172, 98, 10, 14, '#291a3d');

    // 8) 가구 5: 현관문 (하단 중앙 x: 96..144, y: 144..160)
    px_rect(ctx, 98, 144, 44, 16, '#5c3c6b');
    px_rect(ctx, 102, 148, 36, 12, '#ff8ec2');
    px_rect(ctx, 114, 151, 12, 4, '#26183b');

    // 9) 캐릭터 스프라이트 렌더링
    draw_chibi_sprite(ctx, {
        gender: state.gender,
        outfit: state.equipped_outfit,
        dir: state.room_pos.dir,
        walk_frame: state.room_pos.walk_frame,
        pose: stress >= 85 ? 'phone' : 'idle',
        tick: tick,
        x: state.room_pos.x,
        y: state.room_pos.y
    });

    // 10) 스트레스 경고/애정 하트 머리 위 말풍선 효과
    if (stress >= 80 && tick % 60 < 40) {
        px_rect(ctx, state.room_pos.x + 17, state.room_pos.y - 4, 6, 7, '#1a1126');
        px_rect(ctx, state.room_pos.x + 19, state.room_pos.y - 3, 2, 3, '#fb7185');
        px_rect(ctx, state.room_pos.x + 19, state.room_pos.y + 1, 2, 1, '#fb7185');
    }

    // 11) 인접 오브젝트 강조 마커
    if (near_obj) {
        const marker_x = Math.round((near_obj.tile_x + near_obj.w_tiles * 0.5) * TILE_SIZE) - 4; // 마커 X 위치
        const marker_y = Math.max(4, near_obj.tile_y * TILE_SIZE - 8 + (tick % 24 < 12 ? 0 : 2)); // 바운스 Y 위치
        px_rect(ctx, marker_x - 1, marker_y - 1, 10, 7, '#160d24');
        px_rect(ctx, marker_x, marker_y, 8, 5, '#ff7eb6');
        px_rect(ctx, marker_x + 2, marker_y + 5, 4, 2, '#ff7eb6');
    }

    // 스트레스 85 이상일 때 화면 가장자리 짙은 새벽 비네트 적용
    if (stress >= 85) {
        ctx.fillStyle = 'rgba(18, 6, 30, 0.28)';
        ctx.fillRect(0, 0, 240, 160);
    }
}

/**
 * 2026-12-10
 * 프린세스 메이커 스타일의 월간 스케줄 실행 연출 컷신 화면을 그립니다.
 *
 * param:
 *  canvas: 대상 240x160 캔버스
 *  state: 현재 게임 상태
 *  activity: 실행 중인 활동 객체
 *  tick: 애니메이션 프레임 카운터
 *  stage_tick: 현재 스케줄 구간 시작 후 경과 프레임 수
 *  popups: 화면에 띄울 스탯 변화 텍스트 배열
 */
function draw_activity_stage(canvas, state, activity, tick, stage_tick, popups) {
    // 함수 내부 상단: 컨텍스트, 무대 테마 색상, 캐릭터 X 진동 오프셋
    const ctx = canvas ? canvas.getContext('2d') : null; // 240x160 연출 스테이지 컨텍스트
    const stage_id = activity.stage || 'room_day'; // 배경 테마 ID
    const sway_x = Math.round(Math.sin(tick * 0.14) * 6); // 활동 중 좌우 움직임 오프셋
    const anim_tick = stage_tick || 0; // 구간 시작 기준 경과 프레임
    let wall_col = '#281d42'; // 스테이지 벽면 색
    let floor_col = '#3b2b54'; // 스테이지 바닥 색
    let i = 0; // 루프 인덱스

    // 함수 내부 하단: 테마 배경 -> 소품 -> 애니메이션 캐릭터 -> 스탯 팝업 순으로 그리기
    if (!ctx) {
        return;
    }
    ctx.imageSmoothingEnabled = false;

    if (stage_id === 'konbini') {
        wall_col = '#1e293b';
        floor_col = '#334155';
    } else if (stage_id === 'cafe') {
        wall_col = '#4a2545';
        floor_col = '#5c3356';
    } else if (stage_id === 'park' || stage_id === 'street') {
        wall_col = '#1e3a5f';
        floor_col = '#2d4a3e';
    } else if (stage_id === 'clinic') {
        wall_col = '#233b42';
        floor_col = '#395259';
    }

    px_rect(ctx, 0, 0, 240, 108, wall_col);
    px_rect(ctx, 0, 108, 240, 52, floor_col);
    px_rect(ctx, 0, 106, 240, 2, '#140c21');

    // 테마별 픽셀 소품 렌더링
    if (stage_id === 'konbini') {
        px_rect(ctx, 20, 18, 200, 12, '#38bdf8');
        px_rect(ctx, 20, 30, 200, 5, '#f472b6');
        px_rect(ctx, 28, 48, 184, 50, '#475569');
        px_rect(ctx, 36, 54, 168, 14, '#1e293b');
        px_rect(ctx, 42, 57, 10, 9, '#ff8ec2');
        px_rect(ctx, 56, 57, 10, 9, '#fde047');
        px_rect(ctx, 70, 57, 10, 9, '#6ee7b7');
        px_rect(ctx, 160, 57, 18, 9, '#93c5fd');
        px_rect(ctx, 36, 74, 168, 14, '#1e293b');
        px_rect(ctx, 46, 77, 16, 9, '#cbd5e1');
        px_rect(ctx, 74, 77, 16, 9, '#fbcfe8');
        px_rect(ctx, 150, 77, 24, 9, '#fca5a5');
    } else if (stage_id === 'cafe') {
        px_rect(ctx, 64, 18, 112, 18, '#ff7eb6');
        px_rect(ctx, 68, 22, 104, 10, '#2b132b');
        px_rect(ctx, 76, 25, 16, 4, '#fde047');
        px_rect(ctx, 98, 25, 44, 4, '#ffb3d6');
        px_rect(ctx, 38, 86, 48, 20, '#7c3f58');
        px_rect(ctx, 54, 78, 10, 8, '#ffe4f1');
        px_rect(ctx, 154, 86, 48, 20, '#7c3f58');
        px_rect(ctx, 170, 78, 10, 8, '#f472b6');
    } else if (stage_id === 'studio' || stage_id === 'library') {
        // 좌우 책장·포스터 장식과 중앙 작업 모니터
        px_rect(ctx, 26, 26, 52, 74, '#362452');
        px_rect(ctx, 30, 34, 44, 14, '#211536');
        px_rect(ctx, 34, 37, 6, 10, '#f472b6');
        px_rect(ctx, 42, 37, 6, 10, '#60a5fa');
        px_rect(ctx, 50, 37, 6, 10, '#fde047');
        px_rect(ctx, 30, 56, 44, 14, '#211536');
        px_rect(ctx, 36, 59, 8, 10, '#a78bfa');
        px_rect(ctx, 48, 59, 8, 10, '#6ee7b7');

        px_rect(ctx, 162, 26, 52, 74, '#362452');
        px_rect(ctx, 168, 32, 40, 28, '#4c356e');
        px_rect(ctx, 174, 38, 28, 16, '#ff8ec2');
        px_rect(ctx, 178, 42, 10, 8, '#fde047');

        px_rect(ctx, 90, 52, 60, 42, '#1a1129');
        px_rect(ctx, 94, 56, 52, 30, '#38bdf8');
        px_rect(ctx, 100, 62, 20, 4, '#ffffff');
        px_rect(ctx, 100, 70, 34, 3, '#ff8ec2');
        px_rect(ctx, 114, 94, 12, 12, '#475569');
    } else if (stage_id === 'park' || stage_id === 'street') {
        px_rect(ctx, 26, 40, 28, 42, '#15803d');
        px_rect(ctx, 32, 34, 16, 10, '#22c55e');
        px_rect(ctx, 36, 82, 8, 26, '#713f12');
        px_rect(ctx, 186, 40, 28, 42, '#166534');
        px_rect(ctx, 192, 34, 16, 10, '#22c55e');
        px_rect(ctx, 196, 82, 8, 26, '#713f12');
        px_rect(ctx, 0, 124, 240, 18, '#475569');
    } else if (stage_id === 'clinic') {
        px_rect(ctx, 42, 68, 156, 36, '#2a4d54');
        px_rect(ctx, 48, 72, 144, 24, '#5ea1ad');
        px_rect(ctx, 104, 34, 32, 20, '#fef08a');
    } else {
        px_rect(ctx, 94, 22, 52, 30, '#48346e');
        px_rect(ctx, 98, 26, 44, 22, '#281d4a');
        px_rect(ctx, 16, 70, 46, 36, '#5b417a');
        px_rect(ctx, 178, 70, 46, 36, '#533c69');
    }

    // 활동 중인 캐릭터 애니메이션
    draw_chibi_sprite(ctx, {
        gender: state.gender,
        outfit: state.equipped_outfit,
        dir: 'down',
        walk_frame: Math.floor(tick / 10) % 3,
        pose: activity.pose || 'idle',
        tick: tick,
        x: 108 + sway_x,
        y: 88
    });

    // 떠오르는 스탯 변화 텍스트 팝업
    if (popups && popups.length > 0) {
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        for (i = 0; i < popups.length; i += 1) {
            const p = popups[i]; // 현재 스탯 팝업 항목
            const py = 54 + i * 13 - Math.min(18, Math.floor(anim_tick * 0.45)); // 상승 애니메이션 좌표
            ctx.fillStyle = '#12081c';
            ctx.fillText(p.text, 121, py + 1);
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, 120, py);
        }
    }
}

// 전역 네임스페이스 등록 (오프라인 단일 스크립트 호환용)
window.MH_PIXEL = {
    TILE_SIZE: TILE_SIZE,
    ROOM_COLS: ROOM_COLS,
    ROOM_ROWS: ROOM_ROWS,
    draw_gold_icon: draw_gold_icon,
    draw_chibi_sprite: draw_chibi_sprite,
    draw_portrait: draw_portrait,
    draw_title_backdrop: draw_title_backdrop,
    draw_room_scene: draw_room_scene,
    draw_activity_stage: draw_activity_stage
};
