/* ==========================================================================
   맹혜라 키우기 — 게임 데이터(스탯·스케줄·상점·이벤트·방 오브젝트·엔딩) 정의
   ========================================================================== */

// 1) 모듈 최상단: 게임 밸런스 및 콘텐츠 상수 정의 구역
const TOTAL_MONTHS = 12; // 전체 육성 기간(12개월)
const CARE_LIMIT_PER_MONTH = 2; // 한 달에 사용할 수 있는 대화·케어 횟수 제한
const STARTING_GOLD = 2400; // 새 게임 시작 시 지급되는 초기 소지금(G)
const SAVE_STORAGE_KEY = 'maeng_hyera_raising_save_v1'; // 진행 데이터 localStorage 키
const ENDINGS_STORAGE_KEY = 'maeng_hyera_raising_endings_v1'; // 해금된 엔딩 도감 localStorage 키

const MONTHS_INFO = [
    { month: 4, season: 'spring', icon: '🌸', label: '봄', sky_top: '#382a5e', sky_bot: '#c084b8', weather: 'blossom' },
    { month: 5, season: 'spring', icon: '🌷', label: '봄', sky_top: '#362d66', sky_bot: '#b993d6', weather: 'blossom' },
    { month: 6, season: 'rain', icon: '☔', label: '장마', sky_top: '#1c2440', sky_bot: '#4c5f8a', weather: 'rain' },
    { month: 7, season: 'summer', icon: '🌻', label: '여름', sky_top: '#1e3566', sky_bot: '#6fa3d8', weather: 'clear' },
    { month: 8, season: 'summer', icon: '🎆', label: '한여름', sky_top: '#181e42', sky_bot: '#4e5494', weather: 'firefly' },
    { month: 9, season: 'autumn', icon: '🍁', label: '초가을', sky_top: '#382442', sky_bot: '#c06c64', weather: 'leaf' },
    { month: 10, season: 'autumn', icon: '🎃', label: '가을', sky_top: '#2a1b38', sky_bot: '#9c5274', weather: 'leaf' },
    { month: 11, season: 'autumn', icon: '🍂', label: '늦가을', sky_top: '#231a33', sky_bot: '#6e527a', weather: 'clear' },
    { month: 12, season: 'winter', icon: '🎄', label: '겨울', sky_top: '#141936', sky_bot: '#465482', weather: 'snow' },
    { month: 1, season: 'winter', icon: '❄️', label: '한겨울', sky_top: '#161c3b', sky_bot: '#536899', weather: 'snow' },
    { month: 2, season: 'winter', icon: '💝', label: '늦겨울', sky_top: '#261a3b', sky_bot: '#755387', weather: 'snow' },
    { month: 3, season: 'spring', icon: '🌱', label: '졸업', sky_top: '#3d2a60', sky_bot: '#d69ac0', weather: 'blossom' }
]; // 4월부터 다음 해 3월까지의 월별 계절 및 창밖 배경 설정 목록

const STAT_DEFS = [
    { key: 'stamina', label: '체력', icon: '💚', color: '#4ade80', max: 100 },
    { key: 'intel', label: '지성', icon: '📘', color: '#60a5fa', max: 100 },
    { key: 'sens', label: '감수성', icon: '🎨', color: '#c084fc', max: 100 },
    { key: 'charm', label: '매력', icon: '🎀', color: '#f472b6', max: 100 },
    { key: 'social', label: '사회성', icon: '☀️', color: '#facc15', max: 100 },
    { key: 'obsession', label: '과몰입', icon: '🖤', color: '#fb7185', max: 100 },
    { key: 'trust', label: '신뢰도', icon: '💞', color: '#34d399', max: 100 },
    { key: 'stress', label: '스트레스', icon: '⚡', color: '#ef4444', max: 100 }
]; // 화면 우측에 표시할 8개 캐릭터 파라미터 정의 배열

const INITIAL_STATS = {
    stamina: 55,
    intel: 25,
    sens: 42,
    charm: 38,
    social: 18,
    obsession: 48,
    trust: 32,
    stress: 28
}; // 새 게임 시작 시 부여되는 기본 스탯 수치

const SCHEDULE_PERIODS = ['초순', '중순', '하순']; // 매월 편성하는 3개의 스케줄 슬롯 명칭

const ACTIVITIES = [
    {
        id: 'illust',
        category: 'learn',
        name: '토끼 지뢰 일러스트',
        icon: '🎨',
        cost: 200,
        desc: '타블렛으로 눈물점 토끼와 새벽 지뢰감성 일러스트를 그립니다.',
        effects: { sens: 6, intel: 3, stress: 7 },
        stage: 'studio',
        pose: 'study',
        diary_text: '리본을 맨 토끼 소녀 일러스트의 명암을 밤새 다듬었다.'
    },
    {
        id: 'styling',
        category: 'learn',
        name: '피엔 메이크업·지뢰 코디',
        icon: '💄',
        cost: 250,
        desc: '붉은 눈밑 블러셔, 레이스 리본, 블랙×핑크 코디를 연구합니다.',
        effects: { charm: 7, obsession: 5, stress: 5 },
        stage: 'mirror',
        pose: 'happy',
        diary_text: '거울 앞에서 눈 밑을 촉촉하게 물들이는 피엔 메이크업을 완성했다.'
    },
    {
        id: 'study',
        category: 'learn',
        name: '검정고시·독서 스터디',
        icon: '📚',
        cost: 150,
        desc: '참고서와 심리 서적을 읽으며 단단한 내면을 기릅니다.',
        effects: { intel: 7, social: 3, stress: 8 },
        stage: 'library',
        pose: 'study',
        diary_text: '어려운 문장마다 형광펜을 그으며 끝까지 읽어냈다.'
    },
    {
        id: 'vocal',
        category: 'learn',
        name: '보컬·감정 표현',
        icon: '🎤',
        cost: 220,
        desc: '작은 방음 부스에서 좋아하는 곡을 부르며 감정을 표출합니다.',
        effects: { sens: 5, charm: 4, social: 4, stress: 6 },
        stage: 'studio',
        pose: 'happy',
        diary_text: '목이 살짝 쉬었지만 가사 한 줄에 마음을 실어 봤다.'
    },
    {
        id: 'konbini',
        category: 'work',
        name: '편의점 야간알바',
        icon: '🏪',
        cost: -550,
        desc: '조용한 새벽 편의점에서 손님을 응대하며 용돈을 법니다.',
        effects: { social: 4, obsession: 4, stamina: -4, stress: 9 },
        stage: 'konbini',
        pose: 'work',
        diary_text: '새벽 세 시에 들어온 손님에게 딸기우유를 추천해 줬다.'
    },
    {
        id: 'cafe',
        category: 'work',
        name: '컨셉 카페 알바',
        icon: '☕',
        cost: -750,
        desc: '화려한 테마 카페에서 웃는 얼굴로 서빙하며 큰돈을 법니다.',
        effects: { charm: 4, social: 5, stamina: -5, stress: 11 },
        stage: 'cafe',
        pose: 'work',
        diary_text: '주문 외치기가 쑥스러웠지만 단골손님이 귀엽다고 칭찬했다.'
    },
    {
        id: 'mascot',
        category: 'work',
        name: '토끼 인형탈 거리홍보',
        icon: '🐰',
        cost: -600,
        desc: '사랑해 마지않는 거대 토끼 인형탈을 쓰고 전단지를 나눠주며 체력을 기릅니다.',
        effects: { stamina: 5, social: 4, stress: 8 },
        stage: 'street',
        pose: 'work',
        diary_text: '좋아하는 토끼 인형탈을 쓰니 이상하게 용기가 솟아 깡총깡총 뛰어다녔다!'
    },
    {
        id: 'commission',
        category: 'work',
        name: '그림 커미션 알바',
        icon: '📱',
        cost: -650,
        desc: 'SNS 의뢰를 받아 밤새 도트와 캐릭터 그림을 그려 납품합니다.',
        effects: { sens: 5, obsession: 5, stamina: -5, stress: 8 },
        stage: 'room_night',
        pose: 'phone',
        diary_text: '의뢰자가 대만족이라며 하트 이모티콘을 열 개나 보내줬다.'
    },
    {
        id: 'blanket',
        category: 'rest',
        name: '이불 속 칩거 휴식',
        icon: '🛌',
        cost: 0,
        desc: '커튼을 닫고 이불 속에 웅크려 스마트폰을 보며 푹 쉽니다.',
        effects: { stress: -18, stamina: 8, obsession: 4, social: -2 },
        stage: 'room_night',
        pose: 'sleep',
        diary_text: '이불 밖은 역시 차가웠지만, 안에서 듣는 빗소리는 좋았다.'
    },
    {
        id: 'walk',
        category: 'rest',
        name: '낮 햇빛 산책',
        icon: '🌿',
        cost: 0,
        desc: '선선한 낮 바람을 쐬며 공원을 걸어 마음의 안정을 찾습니다.',
        effects: { stress: -14, stamina: 10, social: 4, obsession: -4 },
        stage: 'park',
        pose: 'happy',
        diary_text: '눈이 조금 부셨지만 햇살 냄새가 나쁘지 않다고 생각했다.'
    },
    {
        id: 'clinic',
        category: 'rest',
        name: '마음 상담 클리닉',
        icon: '🩺',
        cost: 350,
        desc: '따뜻한 상담 선생님과 이야기를 나누며 엉킨 감정을 풀어냅니다.',
        effects: { stress: -26, intel: 3, trust: 5, obsession: -3 },
        stage: 'clinic',
        pose: 'normal',
        diary_text: '내 마음을 말로 꺼내는 게 생각보다 괜찮은 일일지도 모른다.'
    },
    {
        id: 'plush_talk',
        category: 'rest',
        name: '토끼 인형 껴안고 수다',
        icon: '🎀',
        cost: 0,
        desc: '애착 토끼 인형을 끌어안고 나란히 앉아 시시콜콜한 이야기를 나눕니다.',
        effects: { stress: -12, trust: 4, obsession: 3 },
        stage: 'room_day',
        pose: 'hug',
        diary_text: '토끼 인형 귀를 만지작거리며 네 옆에 기대어 있으니 심장이 진정됐다.'
    }
]; // 스케줄에서 선택 가능한 배움·알바·휴식 12종 활동 목록

const SHOP_ITEMS = [
    {
        id: 'strawberry_milk',
        type: 'gift',
        name: '달콤한 딸기우유',
        icon: '🍓',
        price: 180,
        desc: '새벽에 입이 심심할 때 마시는 분홍빛 딸기우유. 스트레스 -12, 신뢰도 +3, 체력 +4',
        effects: { stress: -12, trust: 3, stamina: 4 },
        reaction: '딸기우유 사 왔어? 역시 내 취향 제일 잘 안다니까…!'
    },
    {
        id: 'bandaid_set',
        type: 'gift',
        name: '토끼 반창고 세트',
        icon: '🩹',
        price: 220,
        desc: '볼이나 무릎에 패션으로 붙이는 파스텔 반창고. 매력 +3, 과몰입 +4, 신뢰도 +4',
        effects: { charm: 3, obsession: 4, trust: 4 },
        reaction: '헤헤, 이거 볼에 하나 붙여줘. 내가 소중한 사람이라는 표시 같잖아.'
    },
    {
        id: 'sleep_jelly',
        type: 'gift',
        name: '수면 젤리 파우치',
        icon: '🍇',
        price: 260,
        desc: '뒤척이는 새벽을 잠재워주는 포도맛 구미. 스트레스 -20, 체력 +6',
        effects: { stress: -20, stamina: 6 },
        reaction: '우물우물… 고마워. 오늘은 악몽 안 꾸고 푹 잘 수 있을 것 같아.'
    },
    {
        id: 'sketch_pen',
        type: 'gift',
        name: '고급 일러스트 펜',
        icon: '✒️',
        price: 420,
        desc: '선화가 매끄럽게 그려지는 전문가용 펜. 감수성 +6, 지성 +4, 신뢰도 +4',
        effects: { sens: 6, intel: 4, trust: 4 },
        reaction: '이거 엄청 비싼 건데…! 이걸로 네 모습 제일 먼저 그려줄게.'
    },
    {
        id: 'rabbit_plush',
        type: 'decor',
        name: '눈물점 하얀 토끼 인형',
        icon: '🐰',
        price: 500,
        desc: '방 선반에 놓이는 최애 애착 토끼 인형! (1회 구매) 신뢰도 +7, 감수성 +4, 과몰입 +4',
        effects: { trust: 7, sens: 4, obsession: 4 },
        reaction: '으아앗 토끼다!! 나랑 눈 밑 점이 똑같네! 평생 내 침대 옆에서 재울 거야…!'
    },
    {
        id: 'cat_plush',
        type: 'decor',
        name: '검은 롭이어 지뢰 토끼',
        icon: '🖤',
        price: 650,
        desc: '방 선반에 추가되는 핑크 눈 고딕 토끼 인형! (1회 구매) 매력 +5, 사회성 +4, 스트레스 -10',
        effects: { charm: 5, social: 4, stress: -10 },
        reaction: '까맣고 처진 토끼 귀에 핑크 리본이라니 완전 취향 저격이야…! 토끼 가족이 늘었다!'
    },
    {
        id: 'aroma_candle',
        type: 'decor',
        name: '라벤더 무드 캔들',
        icon: '🕯️',
        price: 550,
        desc: '방 안에 은은한 보랏빛 불빛을 밝힙니다! (1회 구매) 스트레스 -15, 감수성 +5, 신뢰도 +5',
        effects: { stress: -15, sens: 5, trust: 5 },
        reaction: '은은한 라벤더 향이 나니까 머릿속 복잡한 생각들이 스르르 녹네.'
    },
    {
        id: 'hoodie',
        type: 'outfit',
        name: '지뢰계 토끼 집업 후드',
        icon: '🐰',
        price: 0,
        short_label: '토끼후드',
        desc: '토끼 귀 후드와 블랙×핑크 리본 레이스가 돋보이는 시그니처 기본복!',
        effects: {},
        reaction: '역시 이 토끼 귀 후드랑 하트 초커가 제일 나답고 마음 편해!'
    },
    {
        id: 'jirai',
        type: 'outfit',
        name: '고스로리 토끼 풀셋업',
        icon: '🎀',
        price: 900,
        short_label: '고스로리',
        desc: '토끼 카추샤, 겹겹의 흰 레이스, 블랙×네온핑크 리본 풀착장! 매력 +8, 과몰입 +5',
        effects: { charm: 8, obsession: 5 },
        reaction: '어때?! 토끼 귀 레이스 카추샤까지 완벽한 지뢰계 그 자체지?!'
    },
    {
        id: 'pajama',
        type: 'outfit',
        name: '복슬복슬 핑크 토끼 잠옷',
        icon: '🌙',
        price: 750,
        short_label: '토끼잠옷',
        desc: '길고 보들보들한 토끼 귀가 달린 파스텔 핑크 룸웨어! 체력 +5, 신뢰도 +6, 스트레스 -8',
        effects: { stamina: 5, trust: 6, stress: -8 },
        reaction: '폭신한 토끼 귀 모자 너무 좋아… 집에선 계속 토끼가 되어 있을래!'
    },
    {
        id: 'blazer',
        type: 'outfit',
        name: '다크 세일러 지뢰 교복',
        icon: '🎓',
        price: 850,
        short_label: '지뢰교복',
        desc: '어두운 세일러 카라에 진홍빛 리본을 매치한 지뢰계 교복풍 코디. 지성 +7, 사회성 +6',
        effects: { intel: 7, social: 6 },
        reaction: '단정하면서도 다크한 지뢰 감성은 포기 못 하지! 어때, 잘 어울려?'
    }
]; // 상점 선물·방 장식·착용 의상 아이템 정의 배열

const CARE_ACTIONS = [
    {
        id: 'pat_head',
        name: '머리 쓰다듬어 주기',
        icon: '🫳',
        cost: 0,
        desc: '조용히 머리를 쓰다듬으며 오늘 하루 수고했다고 말해줍니다.',
        effects: { stress: -10, trust: 5, obsession: 2 }
    },
    {
        id: 'midnight_chat',
        name: '새벽 감성 깊은 대화',
        icon: '🌙',
        cost: 0,
        desc: '불을 끄고 마주 앉아 불안한 속마음을 진지하게 들어줍니다.',
        effects: { trust: 7, sens: 3, obsession: -2, stress: -6 }
    },
    {
        id: 'check_sns',
        name: '스마트폰 디톡스 산책',
        icon: '📵',
        cost: 0,
        desc: '폰을 잠시 내려놓고 베란다 바람을 함께 쐽니다.',
        effects: { obsession: -6, social: 3, stress: -8, intel: 2 }
    },
    {
        id: 'give_allowance',
        name: '비밀 비상금 쥐여주기',
        icon: '💌',
        cost: 300,
        desc: '300G를 쥐여주며 갖고 싶던 걸 사 오라고 웃어 보입니다.',
        effects: { trust: 6, charm: 3, stress: -8 }
    }
]; // 월 2회 사용 가능한 케어 및 대화 커맨드 목록

const ROOM_OBJECTS = [
    {
        id: 'bed',
        name: '토끼 귀 쿠션 침대',
        tile_x: 1,
        tile_y: 2,
        w_tiles: 3,
        h_tiles: 3,
        interact_x: 2.5,
        interact_y: 4.9
    },
    {
        id: 'mirror',
        name: '피엔 메이크업 거울',
        tile_x: 1,
        tile_y: 6,
        w_tiles: 2,
        h_tiles: 2,
        interact_x: 2.8,
        interact_y: 7.2
    },
    {
        id: 'window',
        name: '계절 창문',
        tile_x: 6,
        tile_y: 0,
        w_tiles: 3,
        h_tiles: 2,
        interact_x: 7.5,
        interact_y: 2.7
    },
    {
        id: 'shelf',
        name: '토끼 인형 진열대',
        tile_x: 11,
        tile_y: 2,
        w_tiles: 3,
        h_tiles: 2,
        interact_x: 12.2,
        interact_y: 4.3
    },
    {
        id: 'desk',
        name: '새벽 PC 책상',
        tile_x: 11,
        tile_y: 5,
        w_tiles: 3,
        h_tiles: 3,
        interact_x: 10.6,
        interact_y: 6.8
    },
    {
        id: 'door',
        name: '현관문 (스케줄)',
        tile_x: 6,
        tile_y: 8,
        w_tiles: 3,
        h_tiles: 2,
        interact_x: 7.5,
        interact_y: 8.2
    }
]; // 쯔꾸루 방 탐험 화면 내 상호작용 가능한 가구 배치 정의

const MONTHLY_EVENTS = {
    3: {
        id: 'rainy_3am',
        title: '장마철 새벽 3시의 알림',
        emotion: 'gloom',
        text: '창밖에 장대비가 쏟아지는 새벽 3시.\n{name}은(는) 불 꺼진 방에서 휴대폰 화면만 멍하니 바라보고 있다.\n"있지… 비 오는 날엔 괜히 나 혼자 남겨질 것 같아서 무서워. 넌 절대 나 두고 안 갈 거지?"',
        choices: [
            {
                label: '손을 꼭 잡고 "내가 평생 옆에 있어줄게"라고 약속한다',
                effects: { trust: 8, obsession: 8, stress: -10 },
                reply_emotion: 'obsess',
                reply: '진짜지? 약속했다…? 방금 그 말, 내 심장 한가운데에 저장해 뒀어.'
            },
            {
                label: '따뜻한 차를 타 주며 "혼자가 아니니까 천천히 호흡하자"고 다독인다',
                effects: { trust: 7, intel: 3, obsession: -4, stress: -14 },
                reply_emotion: 'happy',
                reply: '으응… 따뜻한 차 냄새 맡으니까 이상하게 눈물이 쏙 들어가네. 고마워.'
            }
        ]
    },
    5: {
        id: 'summer_festival',
        title: '한여름 밤의 야시장',
        emotion: 'shy',
        text: '불꽃놀이 소리가 멀리서 들려오는 8월 밤.\n{name}이(가) 옷소매를 살짝 잡아당긴다.\n"저기… 사람 많은 데는 원래 질색인데, 오늘만은 너랑 같이 야시장 솜사탕 사 먹고 싶어."',
        choices: [
            {
                label: '손을 맞잡고 반짝이는 노점 거리로 데려간다',
                effects: { social: 6, charm: 4, trust: 6, stress: -10 },
                reply_emotion: 'happy',
                reply: '와, 진짜 별빛 같아…! 사람 구경보다 네 옆얼굴 보는 게 더 재밌네.'
            },
            {
                label: '조용한 편의점 빙수를 사 와 옥상에서 불꽃을 본다',
                effects: { sens: 6, trust: 7, obsession: 4, stress: -12 },
                reply_emotion: 'shy',
                reply: '둘이서만 옥상에 있으니까 세상에 우리밖에 없는 기분이야… 좋아.'
            }
        ]
    },
    7: {
        id: 'halloween_costume',
        title: '할로윈 고딕 나이트',
        emotion: 'happy',
        text: '10월 말, {name}이(가) 커다란 리본과 반창고를 챙겨 들고 빙글 돈다.\n"어때? 오늘만큼은 내가 제일 귀여운 다크 인형이지? SNS에 올리게 사진 한 장만 예쁘게 찍어줘!"',
        choices: [
            {
                label: '"모델 저리 가라네" 하며 진심으로 사진을 찍어준다',
                effects: { charm: 7, sens: 4, obsession: 5, stress: -6 },
                reply_emotion: 'happy',
                reply: '에헤헤, 너한테 예쁘다는 말 듣는 게 좋아요 백 개 받는 것보다 좋아!'
            },
            {
                label: '사탕 바구니를 건네며 동네 아이들에게 나눠주자고 제안한다',
                effects: { social: 7, trust: 5, obsession: -5, stress: -8 },
                reply_emotion: 'shy',
                reply: '처, 처음엔 좀 떨렸는데 꼬마들이 사탕 받고 웃으니까 나도 기분 좋더라!'
            }
        ]
    },
    9: {
        id: 'christmas_eve',
        title: '눈 내리는 크리스마스 이브',
        emotion: 'obsess',
        text: '창밖으로 함박눈이 내리는 12월 24일 밤.\n{name}이(가) 작은 케이크 위에 촛불 하나를 켜 놓고 눈을 반짝인다.\n"다들 밖에서 시끌벅적하지만 난 이 작은 방이 제일 좋아. 나한테 크리스마스 선물로 소원 하나만 들어줄래?"',
        choices: [
            {
                label: '"그럼! 무슨 소원인데?" 하며 다정하게 머리를 쓰다듬는다',
                effects: { trust: 9, obsession: 5, stress: -15 },
                reply_emotion: 'happy',
                reply: '내년 봄이 와도… 그다음 계절이 와도 내 곁에 있어 주는 것. 그게 내 소원이야.'
            },
            {
                label: '"밖의 예쁜 트리도 구경하러 나가자"며 목도리를 둘러준다',
                effects: { social: 7, stamina: 4, trust: 5, obsession: -4, stress: -10 },
                reply_emotion: 'shy',
                reply: '으으, 춥긴 한데… 네가 직접 목도리 매주니까 하나도 안 춥네!'
            }
        ]
    },
    11: {
        id: 'valentine_choco',
        title: '서툴지만 진심인 초콜릿',
        emotion: 'shy',
        text: '2월 14일, 손가락에 귀여운 토끼 반창고를 붙인 {name}이(가) 리본 상자를 내민다.\n"새벽에 몰래 만들다가 모양이 조금 찌그러졌는데… 그래도 내가 진짜 열심히 만든 거야. 받아줄 거지?"',
        choices: [
            {
                label: '한 입 크게 베어 물며 "세상에서 제일 달콤해"라고 웃는다',
                effects: { trust: 10, charm: 4, stress: -14 },
                reply_emotion: 'happy',
                reply: '다행이다…! 사실 네 반응 보기 전까지 심장이 터질 뻔했어.'
            },
            {
                label: '"혼자 애썼네"라며 손가락 반창고를 살며시 호 불어준다',
                effects: { trust: 8, obsession: 7, sens: 3, stress: -10 },
                reply_emotion: 'obsess',
                reply: '그렇게 다정하게 굴면 나 진짜 너 말고는 아무것도 못 보게 된단 말이야…!'
            }
        ]
    }
}; // 특정 월 도달 시 발생하는 계절 스토리 이벤트 정의

const ENDINGS = [
    {
        id: 'meltdown',
        rank: 'BAD / WARNING END',
        title: '새벽 네 시의 멈춘 시계',
        badge: '🥀',
        emotion: 'gloom',
        subtitle: '지쳐버린 마음을 안고 당분간 휴식이 필요한 결말',
        condition_desc: '스트레스 92 이상 & 신뢰도 45 미만',
        epilogue: '1년이 지났지만 {name}의 방 커튼은 여전히 굳게 닫혀 있습니다.\n지나친 무리와 불안 속에 {name}은(는) 다시 이불 속으로 숨어들었습니다.\n그래도 창문 틈으로 스며드는 작은 햇살처럼, 언젠가 천천히 다시 걸어 나올 날을 기다려 주기로 했습니다.'
    },
    {
        id: 'hikikomori',
        rank: 'DARK-CUTE END',
        title: '토끼와 둘만의 영원한 인형 방',
        badge: '🖤',
        emotion: 'obsess',
        subtitle: '바깥세상 대신 토끼 인형들과 너만을 독점하기로 한 결말',
        condition_desc: '과몰입 78 이상 & 사회성 35 미만',
        epilogue: '현관문의 자물쇠는 두 번 잠겨 있고, 방 안은 수집한 토끼 인형과 검은 레이스로 가득합니다.\n{name}은(는) 토끼 쿠션을 쥔 채 네 소매를 잡아당기며 달콤하게 속삭입니다.\n"바깥은 너무 시끄럽고 차갑잖아. 우리 토끼들이랑 여기서 평생 나만 봐줘."'
    },
    {
        id: 'true_partner',
        rank: 'TRUE HAPPY END',
        title: '햇살 아래의 공범자',
        badge: '🌸',
        emotion: 'happy',
        subtitle: '어둠을 지나 건강한 빛으로 함께 걸어 나가는 진 엔딩',
        condition_desc: '신뢰도 75 이상 · 과몰입 35~72 · 스트레스 50 미만 · 주요 스탯 합 230 이상',
        epilogue: '1년 전 비 오는 밤에 만났던 위태로움은 이제 따뜻한 추억이 되었습니다.\n{name}은(는) 여전히 가끔 새벽 감성에 젖기도 하지만, 이제는 스스로 창문을 열고 웃을 줄 압니다.\n"네가 옆에 있어 준 덕분에 오늘도 살아갈 이유가 생겼어. 내일도 같이 산책하자!"'
    },
    {
        id: 'influencer',
        rank: 'STAR END',
        title: '지뢰계 토끼 아이콘 인플루언서',
        badge: '🎀',
        emotion: 'happy',
        subtitle: '피엔 메이크업과 토끼 지뢰 룩으로 수십만 팔로워를 사로잡은 결말',
        condition_desc: '매력 72 이상 & 과몰입 60 이상',
        epilogue: '검은 리본, 눈 밑 붉은 블러셔, 애착 토끼 인형으로 화제를 모은 {name}은(는) 어느새 지뢰계 패션의 대표 아이콘이 되었습니다.\n촬영이 끝나자마자 매니저 대신 네게 달려와 투정을 부리는 건 예전과 똑같습니다.\n"좋아요 십만 개보다 네가 찍어준 셀카가 백 배 더 좋아!"'
    },
    {
        id: 'illustrator',
        rank: 'ARTIST END',
        title: '새벽빛 인기 일러스트레이터',
        badge: '🎨',
        emotion: 'shy',
        subtitle: '연약했던 감수성을 찬란한 예술로 승화시킨 결말',
        condition_desc: '감수성 72 이상 & 지성 50 이상',
        epilogue: '밤마다 그려 올리던 {name}의 몽환적인 그림들이 마침내 첫 개인전으로 이어졌습니다.\n전시장 한가운데 걸린 메인 작품의 제목은 바로 너를 향한 고백이었습니다.\n"내 어두운 밤을 예쁜 색깔로 칠해줘서 고마워."'
    },
    {
        id: 'idol',
        rank: 'IDOL END',
        title: '네온 무대의 지하아이돌 센터',
        badge: '🎤',
        emotion: 'happy',
        subtitle: '유리멘탈을 이겨내고 관객의 환호를 한 몸에 받는 결말',
        condition_desc: '매력 65 이상 & 사회성 60 이상 & 감수성 55 이상',
        epilogue: '작은 라이브하우스에서 시작된 무대가 이제는 매회 매진되는 인기 아이돌 그룹의 중심으로 성장했습니다.\n앵콜 무대가 끝난 뒤 땀을 닦으며 {name}은(는) 객석 맨 앞줄의 너를 향해 윙크합니다.\n"나의 영원한 1호 팬, 오늘도 잘 봤지?"'
    },
    {
        id: 'counselor',
        rank: 'HEALER END',
        title: '마음을 안아주는 상담 작가',
        badge: '📘',
        emotion: 'normal',
        subtitle: '아팠던 기억을 힘 삼아 다른 이들을 치유하는 결말',
        condition_desc: '지성 70 이상 & 신뢰도 65 이상 & 과몰입 60 미만',
        epilogue: '자신의 불안과 상처를 꼼꼼히 기록해 낸 에세이가 베스트셀러가 되면서, {name}은(는) 많은 청춘들의 멘토가 되었습니다.\n강연이 끝난 밤이면 여전히 네게 따뜻한 차를 건네받으며 미소 짓습니다.\n"내가 누군가를 위로할 수 있게 된 건 전부 네 덕분이야."'
    },
    {
        id: 'cafe_owner',
        rank: 'COZY END',
        title: '새벽 두 시의 토끼 카페 주인',
        badge: '☕',
        emotion: 'happy',
        subtitle: '잠 못 드는 사람들에게 따뜻한 딸기라떼를 내어주는 결말',
        condition_desc: '사회성 68 이상 & 매력 55 이상 & 체력 55 이상',
        epilogue: '작은 골목길에 토끼 귀 네온사인을 단 심야 지뢰감성 카페를 오픈했습니다.\n잠 못 이루는 손님들에게 직접 토끼 라떼아트를 그려 건네며 {name}은(는) 밝게 웃습니다.\n"마지막 테이블은 언제나 네 전용석인 거 알지?"'
    },
    {
        id: 'midnight_streamer',
        rank: 'CULT END',
        title: '새벽 3시의 흑화 스트리머',
        badge: '📱',
        emotion: 'obsess',
        subtitle: '고독한 시청자들과 밤새 속삭이는 카리스마 방송인 결말',
        condition_desc: '과몰입 68 이상 & 감수성 55 이상',
        epilogue: '모니터 불빛 아래서 마이크를 켠 {name}의 나긋한 목소리에 수천 명의 밤샘 시청자들이 모여듭니다.\n방송이 꺼지자마자 네 품으로 파고들며 조용히 중얼거립니다.\n"방송에선 모두의 친구지만, 불 꺼지면 난 너 하나만의 것이야."'
    },
    {
        id: 'ordinary_warm',
        rank: 'NORMAL END',
        title: '평범하지만 다정한 내일',
        badge: '🌿',
        emotion: 'normal',
        subtitle: '큰 파도 없이 소소한 일상을 지켜낸 포근한 결말',
        condition_desc: '기본 엔딩 조건',
        epilogue: '화려한 기적은 아니었지만, {name}은(는) 이제 아침 햇살을 두려워하지 않고 스스로 일어나 하루를 살아갑니다.\n장바구니에 딸기우유 두 개를 담아 집으로 돌아오는 길, {name}의 발걸음이 한결 가볍습니다.\n"올 한 해 정말 고생 많았어, 우리 둘 다!"'
    }
]; // 12개월 육성 종료 시 조건에 따라 결정되는 10종 멀티 엔딩 목록

// 전역 네임스페이스 등록 (오프라인 단일 스크립트 호환용)
window.MH_DATA = {
    TOTAL_MONTHS: TOTAL_MONTHS,
    CARE_LIMIT_PER_MONTH: CARE_LIMIT_PER_MONTH,
    STARTING_GOLD: STARTING_GOLD,
    SAVE_STORAGE_KEY: SAVE_STORAGE_KEY,
    ENDINGS_STORAGE_KEY: ENDINGS_STORAGE_KEY,
    MONTHS_INFO: MONTHS_INFO,
    STAT_DEFS: STAT_DEFS,
    INITIAL_STATS: INITIAL_STATS,
    SCHEDULE_PERIODS: SCHEDULE_PERIODS,
    ACTIVITIES: ACTIVITIES,
    SHOP_ITEMS: SHOP_ITEMS,
    CARE_ACTIONS: CARE_ACTIONS,
    ROOM_OBJECTS: ROOM_OBJECTS,
    MONTHLY_EVENTS: MONTHLY_EVENTS,
    ENDINGS: ENDINGS
};
