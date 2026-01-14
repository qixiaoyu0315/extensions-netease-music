import { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Volume1, Heart, HeartOff, Music } from 'lucide-react';
import './App.css';

const API_BASE = 'http://localhost:3000';

function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchState = async () => {
    try {
      const res = await fetch(`${API_BASE}/state`);
      const data = await res.json();
      setIsPlaying(data.state === 'playing');
      setIsLiked(data.isLiked);
      setTitle(data.title || '');
      setError(null);
    } catch (err) {
      setError('Backend not connected');
    }
  };

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 2000); // 频率调高一点，响应更快
    return () => clearInterval(interval);
  }, []);

  const control = async (endpoint: string) => {
    try {
      await fetch(`${API_BASE}/${endpoint}`, { method: 'POST' });
      fetchState();
    } catch (err) {
      setError('Action failed');
    }
  };

  return (
    <div className="widget-container">
      <div className="music-widget">
        <div className="widget-header">
          <Music size={14} />
          <div className="song-title">{title || 'Netease Music'}</div>
        </div>
        
        <div className="controls-main">
          <button className="icon-btn" onClick={() => control('previous')}>
            <SkipBack size={20} />
          </button>
          
          <button className="icon-btn play-btn" onClick={() => control('toggle')}>
            {isPlaying ? <Pause size={24} /> : <Play size={24} fill="currentColor" />}
          </button>
          
          <button className="icon-btn" onClick={() => control('next')}>
            <SkipForward size={20} />
          </button>
        </div>

        <div className="controls-secondary">
          <button className="icon-btn small" onClick={() => control('volume-down')}>
            <Volume1 size={14} />
          </button>
          <button className="icon-btn small" onClick={() => control('volume-up')}>
            <Volume2 size={14} />
          </button>
          <button className="icon-btn small" onClick={() => control('like')}>
            <Heart 
              size={14} 
              fill={isLiked ? "#ff6b6b" : "none"} 
              color={isLiked ? "#ff6b6b" : "currentColor"} 
            />
          </button>
        </div>

        {error && <div className="error-msg">{error}</div>}
      </div>
    </div>
  );
}

export default App;
