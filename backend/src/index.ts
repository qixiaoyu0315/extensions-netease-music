import express from 'express';
import cors from 'cors';
import NeteaseMusicController, { NeteaseMusic } from '@chyroc/netease-music-controller';
import { exec } from 'child_process';
import { promisify } from 'util';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';

const execAsync = promisify(exec);
const app = express();
const port = 3000;
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

app.use(cors());
app.use(express.json());

// WebSocket connection handling
wss.on('connection', (ws, req) => {
  const url = new URL(req.url || '', `http://${req.headers.host}`);
  const appParam = url.searchParams.get('app');
  console.log(`New WS connection. App: ${appParam}`);

  ws.on('message', (message) => {
    console.log(`Received message: ${message}`);
  });

  ws.on('error', console.error);
});

// Helper for music control
const controlMusic = async (res: express.Response, action: () => Promise<void>) => {
  try {
    await action();
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

async function getDetailedInfo() {
  const script = `
    tell application "System Events"
      if exists process "NeteaseMusic" then
        tell process "NeteaseMusic"
          try
            set songTitle to name of window 1
            set isLiked to false
            try
              if exists menu item "取消喜欢" of menu "控制" of menu bar item "控制" of menu bar 1 then
                set isLiked to true
              end if
            end try
            return songTitle & "|" & isLiked
          on error
            return "Unknown|false"
          end try
        end tell
      else
        return "Not Running|false"
      end if
    end tell
  `;
  try {
    const { stdout } = await execAsync(`osascript -e '${script}'`);
    const parts = stdout.trim().split('|');
    return { 
      title: parts[0] || 'Unknown', 
      isLiked: parts[1] === 'true' 
    };
  } catch {
    return { title: 'Unknown', isLiked: false };
  }
}

app.get('/state', async (req, res) => {
  try {
    const state = await NeteaseMusicController.getPlayState();
    let stateStr = 'unknown';
    if (state === NeteaseMusic.PlayState.Playing) stateStr = 'playing';
    else if (state === NeteaseMusic.PlayState.Paused) stateStr = 'paused';
    else if (state === NeteaseMusic.PlayState.Exit) stateStr = 'stopped';
    
    const details = await getDetailedInfo();
    
    res.json({ 
      state: stateStr, 
      rawState: state,
      ...details
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/play', async (req, res) => {
  await controlMusic(res, NeteaseMusicController.play);
});

app.post('/pause', async (req, res) => {
  await controlMusic(res, NeteaseMusicController.pause);
});

app.post('/next', async (req, res) => {
  await controlMusic(res, NeteaseMusicController.nextTrack);
});

app.post('/previous', async (req, res) => {
  await controlMusic(res, NeteaseMusicController.previousTrack);
});

app.post('/toggle', async (req, res) => {
  try {
    const state = await NeteaseMusicController.getPlayState();
    if (state === NeteaseMusic.PlayState.Playing) {
      await NeteaseMusicController.pause();
    } else {
      await NeteaseMusicController.play();
    }
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/volume-up', async (req, res) => {
  await controlMusic(res, NeteaseMusicController.turnUpVolume);
});

app.post('/volume-down', async (req, res) => {
  await controlMusic(res, NeteaseMusicController.turnDownVolume);
});

app.post('/like', async (req, res) => {
  await controlMusic(res, NeteaseMusicController.likeTrack);
});

app.post('/dislike', async (req, res) => {
  await controlMusic(res, NeteaseMusicController.dislikeTrack);
});

app.post('/toggle-lyrics', async (req, res) => {
  await controlMusic(res, NeteaseMusicController.toggleLyrics);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Backend server listening at http://0.0.0.0:${port}`);
  console.log(`WebSocket server ready at ws://0.0.0.0:${port}/ws`);
});
