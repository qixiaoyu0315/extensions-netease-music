import { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Volume1, Heart, Music } from 'lucide-react';
import './App.css';

const API_BASE = `http://${window.location.hostname}:3000`;

function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isHorizontal, setIsHorizontal] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 监听尺寸变化实现响应式
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        // 修改为 4 倍宽度触发长条模式
        setIsHorizontal(width > height * 4);
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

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
    const interval = setInterval(fetchState, 2000);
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
    <div className="widget-container" ref={containerRef}>
      <div className={`music-widget ${isHorizontal ? 'is-horizontal' : ''}`}>
        <div className="widget-header">
          <Music size={14} className="music-icon" />
          {!isHorizontal && (
            <div className="song-title">
              {title && title !== 'Unknown' && title !== 'Not Running' ? title : 'Netease Music'}
            </div>
          )}
        </div>
        
        <div className="controls-wrapper">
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
        </div>

        {error && !isHorizontal && <div className="error-msg">{error}</div>}
      </div>
    </div>
  );
}

export default App;
