import React, { useState, useEffect, useRef } from 'react';
import { ImagePlus, Sparkles, History, Download, Trash2, Maximize2, Loader2, Image as ImageIcon, Settings, X, Key } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { db, saveGeneration, getHistory } from './db';

const API_URL = 'https://ai.t8star.cn/v1/images/generations';
const API_TOKEN = 'sk-2eaQ0QY5P2eweu8E1AYeCQFTD8qWpV0KtjkKKR0PTbvR5pLv';

const ASPECT_RATIOS = [
  { label: '头像', sub: '正方形', value: '1:1' },
  { label: '壁纸', sub: '宽屏', value: '16:9' },
  { label: '短视频', sub: '竖屏', value: '9:16' },
  { label: '人像', sub: '3:4', value: '3:4' },
  { label: '摄影', sub: '单反', value: '3:2' },
  { label: '海报', sub: '2:3', value: '2:3' },
  { label: '经典', sub: '4:3', value: '4:3' },
  { label: '全景', sub: '超宽', value: '21:9' }
];

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isHD, setIsHD] = useState(false); // Toggle for 2K resolution
  const [refImages, setRefImages] = useState([]); // Array of { id, preview, base64 }
  const [isGenerating, setIsGenerating] = useState(false);
  const [generations, setGenerations] = useState([]);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('gpt_image_api_key') || '');
  const [showSettings, setShowSettings] = useState(false);
  const fileInputRef = useRef(null);

  // Load history on mount
  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const history = await getHistory();
    setGenerations(history);
  };

  const handleApiKeyChange = (value) => {
    setApiKey(value);
    localStorage.setItem('gpt_image_api_key', value);
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    files.forEach(file => {
      const id = Math.random().toString(36).substr(2, 9);
      const preview = URL.createObjectURL(file);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setRefImages(prev => [...prev, { id, preview, base64: reader.result }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeRefImage = (id) => {
    setRefImages(prev => prev.filter(img => img.id !== id));
  };

  const generateImage = async () => {
    if (!prompt.trim()) return;

    setIsGenerating(true);
    try {
      const payload = {
        model: 'gpt-image-2',
        prompt: prompt,
        aspect_ratio: aspectRatio,
        size: isHD ? '2k' : '1024x1024',
        image: refImages.map(img => img.base64)
      };

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey || API_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      
      // Handle the response format based on typical OpenAI-like responses
      // { data: [{ url: "..." }] }
      const imageUrl = data.data?.[0]?.url;
      
      if (imageUrl) {
        await saveGeneration({
          prompt,
          imageUrl,
          aspectRatio,
          model: 'gpt-image-2'
        });
        await loadHistory();
        setPrompt('');
      } else {
        console.error('No image URL in response', data);
        alert('Generation failed: ' + (data.error?.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('API Error:', error);
      alert('Network Error. Please check console.');
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteGeneration = async (id) => {
    await db.generations.delete(id);
    await loadHistory();
  };

  const updateAspectRatio = (ratio) => {
    setAspectRatio(ratio);
    
    // Update prompt text if it doesn't already have the ratio or replace existing one
    setPrompt(prev => {
      const arRegex = /\d+:\d+/g;
      const newAr = ratio;
      if (arRegex.test(prev)) {
        return prev.replace(arRegex, newAr);
      } else {
        return prev.trim() ? `${prev.trim()} ${newAr}` : newAr;
      }
    });
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'var(--accent-gradient)', padding: '0.5rem', borderRadius: '10px' }}>
              <Sparkles size={24} color="white" />
            </div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: '700', letterSpacing: '-0.02em' }}>GPT-IMAGE-2 PRO</h1>
          </div>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            style={{ background: 'transparent', border: 'none', color: showSettings ? 'var(--accent-primary)' : 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.2s' }}
          >
            <Settings size={20} />
          </button>
        </header>

        <AnimatePresence>
          {showSettings && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              style={{ overflow: 'hidden', marginBottom: '1.5rem' }}
            >
              <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '12px', padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <label style={{ margin: 0, fontSize: '0.75rem' }}>API Configuration</label>
                  <X size={14} style={{ cursor: 'pointer', opacity: 0.5 }} onClick={() => setShowSettings(false)} />
                </div>
                <div style={{ position: 'relative' }}>
                  <Key size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', opacity: 0.4 }} />
                  <input 
                    type="password"
                    placeholder="Enter your API Key (Optional)"
                    value={apiKey}
                    onChange={(e) => handleApiKeyChange(e.target.value)}
                    style={{ 
                      width: '100%', 
                      padding: '0.6rem 0.6rem 0.6rem 2rem', 
                      background: 'rgba(0,0,0,0.2)', 
                      border: '1px solid var(--glass-border)', 
                      borderRadius: '8px', 
                      fontSize: '0.8rem',
                      color: 'white'
                    }}
                  />
                </div>
                <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'var(--accent-gradient)', borderRadius: '8px', opacity: 0.9 }}>
                  <p style={{ fontSize: '0.7rem', color: 'white', fontWeight: '600', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Sparkles size={12} /> 没有 API KEY？
                  </p>
                  <a 
                    href="https://ai.t8star.cn/register?aff=eC5w67217" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    style={{ fontSize: '0.7rem', color: 'white', textDecoration: 'underline', fontWeight: '500' }}
                  >
                    点击此处注册获取令牌
                  </a>
                  <p style={{ fontSize: '0.6rem', color: 'rgba(255,255,255,0.8)', marginTop: '0.4rem', lineHeight: '1.4' }}>
                    注册登录后，充值金额并创建“令牌”，复制后粘贴到上方输入框即可。
                  </p>
                </div>
                <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
                  设置将保存在本地浏览器中。留空则使用系统默认 Key。
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="form-group">
          <label>Prompt</label>
          <textarea 
            rows="5" 
            placeholder="Describe what you want to see..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Aspect Ratio</label>
          <div className="aspect-grid">
            {ASPECT_RATIOS.map((ratio) => (
              <div 
                key={ratio.value}
                className={`aspect-option ${aspectRatio === ratio.value ? 'active' : ''}`}
                onClick={() => updateAspectRatio(ratio.value)}
              >
                <div style={{ fontSize: '1rem', fontWeight: '700', letterSpacing: '0.05em' }}>{ratio.value}</div>
                <div style={{ fontSize: '0.65rem', opacity: 0.6, marginTop: '2px' }}>{ratio.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="form-group" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', background: 'var(--glass-bg)', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Maximize2 size={18} style={{ color: isHD ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
            <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>高清增强 (2K)</span>
          </div>
          <label className="switch">
            <input 
              type="checkbox" 
              checked={isHD} 
              onChange={(e) => setIsHD(e.target.checked)} 
            />
            <span className="slider round"></span>
          </label>
        </div>

        <div className="form-group">
          <label>Reference Images (Multiple)</label>
          <div className="upload-container">
            <div className="ref-image-grid">
              {refImages.map((img) => (
                <div key={img.id} className="ref-image-item">
                  <img src={img.preview} alt="Reference" />
                  <button 
                    className="remove-btn"
                    onClick={() => removeRefImage(img.id)}
                  >
                    <Trash2 size={12} color="white" />
                  </button>
                </div>
              ))}
              <div className="upload-box" onClick={() => fileInputRef.current?.click()}>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  hidden 
                  multiple
                  accept="image/*" 
                  onChange={handleImageUpload} 
                />
                <ImagePlus size={20} />
                <span style={{ fontSize: '0.7rem' }}>Add</span>
              </div>
            </div>
          </div>
        </div>

        <button 
          className="btn-generate" 
          disabled={isGenerating || !prompt.trim()}
          onClick={generateImage}
        >
          {isGenerating ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <Loader2 className="animate-spin" size={20} />
              Generating...
            </div>
          ) : (
            'START GENERATE'
          )}
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        <div className="bg-blob blob-1"></div>
        <div className="bg-blob blob-2"></div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '600' }}>Generation Result</h2>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <History size={16} />
            History ({generations.length})
          </div>
        </div>

        {generations.length === 0 && !isGenerating ? (
          <div className="empty-state">
            <ImageIcon className="empty-icon" />
            <p>Your generated artistic masterpieces will appear here</p>
            <p style={{ fontSize: '0.8rem', opacity: 0.5 }}>Enter a prompt on the left to begin</p>
          </div>
        ) : (
          <div className="gallery-grid">
            {isGenerating && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="image-card shimmer"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Loader2 className="animate-spin" size={32} style={{ marginBottom: '1rem' }} />
                  <p>Dreaming up...</p>
                </div>
              </motion.div>
            )}
            
            <AnimatePresence>
              {generations.map((gen) => (
                <motion.div 
                  key={gen.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="image-card"
                >
                  <img src={gen.imageUrl} alt={gen.prompt} loading="lazy" />
                  <div className="image-overlay">
                    <p style={{ fontSize: '0.85rem', marginBottom: '1rem', lineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {gen.prompt}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        onClick={() => window.open(gen.imageUrl, '_blank')}
                        style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', cursor: 'pointer' }}
                      >
                        <Maximize2 size={16} color="white" />
                      </button>
                      <button 
                        onClick={() => deleteGeneration(gen.id)}
                        style={{ padding: '0.5rem', background: 'rgba(255,100,100,0.2)', border: '1px solid rgba(255,100,100,0.3)', borderRadius: '8px', cursor: 'pointer' }}
                      >
                        <Trash2 size={16} color="#ff6b6b" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}
