const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

// Express 앱 생성
const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// 정적 파일 제공 (public 폴더)
app.use(express.static(path.join(__dirname, 'public')));

// 기본 라우트
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 서버 포트 설정
const PORT = 3000;
const WS_PORT = 3000;

server.listen(PORT, () => {
    console.log('═══════════════════════════════════════════════════');
    console.log('🚀 서버가 시작되었습니다!');
    console.log('═══════════════════════════════════════════════════');
    console.log(`🌐 웹 서버: http://localhost:${PORT}`);
    console.log(`🔌 WebSocket 서버: ws://localhost:${WS_PORT}`);
    console.log('═══════════════════════════════════════════════════');
    console.log('📡 클라이언트 연결을 기다리고 있습니다...\n');
});

// 클라이언트 연결 수 추적
let clientCount = 0;

wss.on('connection', (ws, req) => {
    clientCount++;
    const clientId = clientCount;
    const clientIP = req.socket.remoteAddress;
    
    console.log('═══════════════════════════════════════════════════');
    console.log(`✅ 새 클라이언트 연결됨 [ID: ${clientId}]`);
    console.log(`   IP 주소: ${clientIP}`);
    console.log(`   연결 시간: ${new Date().toLocaleString('ko-KR')}`);
    console.log(`   현재 연결된 클라이언트 수: ${wss.clients.size}`);
    console.log('═══════════════════════════════════════════════════\n');

    // 클라이언트에게 환영 메시지 전송
    ws.send('서버에 성공적으로 연결되었습니다!');

    // 클라이언트로부터 메시지 수신
    ws.on('message', (message) => {
        const messageStr = message.toString();
        const timestamp = new Date().toLocaleString('ko-KR');
        
        console.log('┌─────────────────────────────────────────────────┐');
        console.log(`│ 📩 메시지 수신 [클라이언트 ID: ${clientId}]`);
        console.log('├─────────────────────────────────────────────────┤');
        console.log(`│ 시간: ${timestamp}`);
        console.log(`│ 내용: ${messageStr}`);
        console.log('└─────────────────────────────────────────────────┘\n');

        // 메시지 분석 및 로깅
        if (messageStr.includes('열기')) {
            console.log('🔓 스위치 열림 동작 감지!');
        } else if (messageStr.includes('닫기')) {
            console.log('🔒 스위치 닫힘 동작 감지!');
        }
        
        // 클라이언트에게 응답 전송
        ws.send(`메시지 수신 확인: "${messageStr}"`);
        console.log('');
    });

    // 클라이언트 연결 종료
    ws.on('close', () => {
        console.log('═══════════════════════════════════════════════════');
        console.log(`❌ 클라이언트 연결 종료 [ID: ${clientId}]`);
        console.log(`   IP 주소: ${clientIP}`);
        console.log(`   종료 시간: ${new Date().toLocaleString('ko-KR')}`);
        console.log(`   남은 연결된 클라이언트 수: ${wss.clients.size}`);
        console.log('═══════════════════════════════════════════════════\n');
    });

    // 에러 처리
    ws.on('error', (error) => {
        console.error('⚠️  WebSocket 에러 발생:');
        console.error(`   클라이언트 ID: ${clientId}`);
        console.error(`   에러: ${error.message}\n`);
    });
});

// 서버 에러 처리
wss.on('error', (error) => {
    console.error('❌ 서버 에러 발생:', error);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n🛑 서버 종료 중...');
    wss.clients.forEach((client) => {
        client.close();
    });
    wss.close(() => {
        server.close(() => {
            console.log('✅ 웹 서버와 WebSocket 서버가 정상적으로 종료되었습니다.');
            process.exit(0);
        });
    });
});

