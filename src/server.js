import http from 'node:http';
import path from 'node:path';
import skia from 'skia-canvas';
import { YugiohCard } from 'yugioh-card';
import yugiohDemo from './assets/demo/yugioh-demo.js';
import { createCardHandler } from './server/card-handler.js';

const PORT = 3000;

async function renderDemo(signal) {
  // Vite 的图片 import 是浏览器 URL，Skia 需要本地文件路径。
  const card = new YugiohCard({
    data: { ...yugiohDemo, image: path.resolve('./src/assets/image/blue-eyes-old.jpg') },
    resourcePath: path.resolve('./src/assets/yugioh-card'),
    skia,
  });
  try {
    // 直接编码已绘制的画布，避免重复分配导出画布和生成 base64。
    await new Promise(resolve => {
      signal.addEventListener('abort', resolve, { once: true });
      card.leafer.waitViewCompleted(resolve);
    });
    signal.throwIfAborted();
    return await card.leafer.canvas.view.toBuffer('png');
  } finally {
    card.leafer.destroy();
  }
}

const startServer = () => {
  const server = http.createServer(createCardHandler(renderDemo));
  // 端口占用等异常必须显式监听，否则未捕获的 error 事件会直接终止进程
  server.on('error', err => {
    console.error('[server] 服务异常:', err);
  });
  server.listen(PORT, () => {
    console.log(`server is running at http://localhost:${PORT}`);
  });
  return server;
};

const previousServer = globalThis.__server__;
if (previousServer) {
  // close 是异步的，必须等旧实例释放端口后再监听；closeAllConnections 避免 keep-alive 连接拖住 close
  previousServer.close(() => {
    globalThis.__server__ = startServer();
  });
  previousServer.closeAllConnections?.();
} else {
  globalThis.__server__ = startServer();
}
