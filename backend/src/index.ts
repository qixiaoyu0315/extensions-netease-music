import express from 'express';
import cors from 'cors';
import NeteaseMusicController, { NeteaseMusic } from '@chyroc/netease-music-controller';

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

// Helper for music control
const controlMusic = async (res: express.Response, action: () => Promise<void>) => {
  try {
    await action();
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

app.get('/state', async (req, res) => {
  try {
    const state = await NeteaseMusicController.getPlayState();
    let stateStr = 'unknown';
    if (state === NeteaseMusic.PlayState.Playing) stateStr = 'playing';
    else if (state === NeteaseMusic.PlayState.Paused) stateStr = 'paused';
    else if (state === NeteaseMusic.PlayState.Exit) stateStr = 'stopped';
    
    res.json({ state: stateStr, rawState: state });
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

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
