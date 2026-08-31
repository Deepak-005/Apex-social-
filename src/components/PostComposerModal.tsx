import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  Image as ImageIcon,
  Film,
  Radio,
  Grid,
  Plus,
  Trash2,
  Bookmark,
  Check,
  RotateCcw,
  FileText,
  Sliders,
  Wand2,
  Eye,
  Music,
  MapPin,
  Calendar,
  Camera,
  Video,
  Mic,
  MicOff,
  VideoOff,
  HelpCircle,
  Send,
  Users,
  Flame,
  Heart,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Upload,
  FileAudio,
  FileVideo,
  Languages,
  Subtitles,
  Copy,
} from 'lucide-react';
import { User } from '../types';

export interface ImageFilterOption {
  id: string;
  name: string;
  cssFilter: string;
}

export const IMAGE_FILTERS: ImageFilterOption[] = [
  { id: 'normal', name: 'Normal', cssFilter: 'none' },
  { id: 'clarendon', name: 'Clarendon', cssFilter: 'contrast(1.2) brightness(1.25) saturate(1.35)' },
  { id: 'sepia', name: 'Sepia', cssFilter: 'sepia(0.85) contrast(1.1) brightness(0.95)' },
  { id: 'grayscale', name: 'Grayscale', cssFilter: 'grayscale(1) contrast(1.15)' },
  { id: 'juno', name: 'Juno', cssFilter: 'contrast(1.15) brightness(1.15) saturate(1.4) sepia(0.15)' },
  { id: 'lark', name: 'Lark', cssFilter: 'contrast(0.9) brightness(1.15) saturate(1.2)' },
  { id: 'valencia', name: 'Valencia', cssFilter: 'sepia(0.25) contrast(1.08) brightness(1.08) saturate(1.1)' },
  { id: 'vintage', name: 'Vintage', cssFilter: 'sepia(0.4) contrast(1.2) brightness(0.9) saturate(0.8)' },
  { id: 'cool', name: 'Cool', cssFilter: 'hue-rotate(180deg) saturate(1.2) contrast(1.1)' },
  { id: 'warm', name: 'Warm', cssFilter: 'sepia(0.3) saturate(1.3) hue-rotate(-10deg) brightness(1.05)' },
  { id: 'dramatic', name: 'Dramatic', cssFilter: 'contrast(1.5) saturate(1.2) brightness(0.9)' },
  { id: 'vibrant', name: 'Vibrant', cssFilter: 'saturate(2) contrast(1.1)' },
  { id: 'noir', name: 'Noir', cssFilter: 'grayscale(1) contrast(1.8) brightness(0.85)' },
];

export const SPEECH_LANGUAGES = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'es-ES', name: 'Spanish (Español)' },
  { code: 'fr-FR', name: 'French (Français)' },
  { code: 'de-DE', name: 'German (Deutsch)' },
  { code: 'it-IT', name: 'Italian (Italiano)' },
  { code: 'pt-BR', name: 'Portuguese (Brasil)' },
  { code: 'ja-JP', name: 'Japanese (日本語)' },
  { code: 'zh-CN', name: 'Chinese (Mandarin)' },
  { code: 'hi-IN', name: 'Hindi (हिन्दी)' },
  { code: 'ar-SA', name: 'Arabic (العربية)' },
  { code: 'ko-KR', name: 'Korean (한국어)' },
];

export type CreationMode = 'POST' | 'REEL' | 'STORY' | 'LIVE';

interface PostComposerModalProps {
  currentUser: User;
  onClose: () => void;
  onPostCreated: (postData: any) => void;
  onReelCreated?: (reelData: any) => void;
  onStoryCreated?: (storyData: any) => void;
  onLiveStarted?: (liveData: any) => void;
  initialMode?: CreationMode;
}

const DRAFT_STORAGE_KEY = 'post_composer_draft';

// Sample Reel Videos
const SAMPLE_REEL_VIDEOS = [
  {
    title: 'Neon Tokyo Night Ride 🌃',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-tokyo-traffic-at-night-41221-large.mp4',
    thumb: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Ocean Sunset Surf Waves 🌊',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-water-1164-large.mp4',
    thumb: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
  },
  {
    title: 'Minimalist Architecture Walk 🏛️',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-modern-city-buildings-4251-large.mp4',
    thumb: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
  },
];

// Sample Trending Audio Tracks
const TRENDING_AUDIO_TRACKS = [
  'Original Audio - ' + 'Current User',
  'Summer Vibes 2026 • Tropical Chill',
  'Synthwave Dreams • Midnight Beat',
  'Lo-Fi Study Beats • Chillhop',
  'Acoustic Sunset • Folk Acoustic',
];

export const PostComposerModal: React.FC<PostComposerModalProps> = ({
  currentUser,
  onClose,
  onPostCreated,
  onReelCreated,
  onStoryCreated,
  onLiveStarted,
  initialMode = 'POST',
}) => {
  const [creationMode, setCreationMode] = useState<CreationMode>(initialMode);

  // Common Toast State
  const [draftToast, setDraftToast] = useState<string | null>(null);

  // ----------------------------------------------------
  // MODE 1: POST STATES
  // ----------------------------------------------------
  const [caption, setCaption] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [newUrlInput, setNewUrlInput] = useState('');
  const [location, setLocation] = useState('');
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduledAt, setScheduledAt] = useState('');

  // Image Filter States
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [selectedFilterId, setSelectedFilterId] = useState('normal');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);
  const [showAdvancedAdjustments, setShowAdvancedAdjustments] = useState(false);

  // Draft states
  const [hasDraft, setHasDraft] = useState(false);

  // AI Assistant states
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiTone, setAiTone] = useState('trendy');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [showAiBox, setShowAiBox] = useState(false);

  // ----------------------------------------------------
  // WEB SPEECH API AUTO-CAPTIONING STATES
  // ----------------------------------------------------
  const [isSpeechListening, setIsSpeechListening] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState('');
  const [speechInterimTranscript, setSpeechInterimTranscript] = useState('');
  const [speechLanguage, setSpeechLanguage] = useState('en-US');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [showSpeechAutoCaptionBox, setShowSpeechAutoCaptionBox] = useState(false);
  const [uploadedFileMeta, setUploadedFileMeta] = useState<{ name: string; size: string; type: string } | null>(null);
  const [speechAutoCaptionsList, setSpeechAutoCaptionsList] = useState<{ timestamp: string; text: string }[]>([]);

  const recognitionRef = useRef<any>(null);
  const reelVideoElementRef = useRef<HTMLVideoElement | null>(null);
  const postMediaVideoElementRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const reelFileInputRef = useRef<HTMLInputElement | null>(null);
  const storyFileInputRef = useRef<HTMLInputElement | null>(null);

  // ----------------------------------------------------
  // MODE 2: REEL STATES
  // ----------------------------------------------------
  const [reelVideoUrl, setReelVideoUrl] = useState(SAMPLE_REEL_VIDEOS[0].url);
  const [reelCoverUrl, setReelCoverUrl] = useState(SAMPLE_REEL_VIDEOS[0].thumb);
  const [reelCaption, setReelCaption] = useState('');
  const [selectedMusic, setSelectedMusic] = useState(TRENDING_AUDIO_TRACKS[0]);

  // ----------------------------------------------------
  // MODE 3: STORY STATES
  // ----------------------------------------------------
  const [storyMediaUrl, setStoryMediaUrl] = useState(
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'
  );
  const [storyMediaType, setStoryMediaType] = useState<'image' | 'video'>('image');
  const [storyHasPoll, setStoryHasPoll] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('Which one is your favorite? 🤔');
  const [pollOpt1, setPollOpt1] = useState('Option A ✨');
  const [pollOpt2, setPollOpt2] = useState('Option B 🔥');
  const [isCloseFriendsOnly, setIsCloseFriendsOnly] = useState(false);

  // ----------------------------------------------------
  // MODE 4: LIVE STATES
  // ----------------------------------------------------
  const [liveTitle, setLiveTitle] = useState('Live Q&A with followers! 🚀');
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [micEnabled, setMicEnabled] = useState(true);
  const [liveViewersCount, setLiveViewersCount] = useState(42);
  const [liveChatMessages, setLiveChatMessages] = useState<
    { id: string; user: string; text: string; avatar: string }[]
  >([
    {
      id: '1',
      user: 'alex_dev',
      text: 'Hey! Glad you went live! 👋',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
    },
    {
      id: '2',
      user: 'sara_design',
      text: 'Love the setup! ❤️🔥',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80',
    },
  ]);
  const [newLiveMessage, setNewLiveMessage] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Calculate final computed CSS filter string for Post
  const activePreset = IMAGE_FILTERS.find((f) => f.id === selectedFilterId) || IMAGE_FILTERS[0];
  const isCustomAdjusted = brightness !== 100 || contrast !== 100 || saturate !== 100;

  const getComputedFilterString = () => {
    let base = activePreset.cssFilter;
    if (base === 'none') base = '';
    const custom = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%)`;
    if (!base && !isCustomAdjusted) return 'none';
    return `${base} ${isCustomAdjusted ? custom : ''}`.trim();
  };

  const computedFilterString = getComputedFilterString();

  // Load draft on mount for Post mode
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed) {
          if (parsed.caption) setCaption(parsed.caption);
          if (Array.isArray(parsed.mediaUrls)) setMediaUrls(parsed.mediaUrls);
          if (parsed.location) setLocation(parsed.location);
          if (parsed.isScheduled !== undefined) setIsScheduled(parsed.isScheduled);
          if (parsed.scheduledAt) setScheduledAt(parsed.scheduledAt);
          if (parsed.selectedFilterId) setSelectedFilterId(parsed.selectedFilterId);
          if (parsed.brightness !== undefined) setBrightness(parsed.brightness);
          if (parsed.contrast !== undefined) setContrast(parsed.contrast);
          if (parsed.saturate !== undefined) setSaturate(parsed.saturate);
          setHasDraft(true);
        }
      }
    } catch (err) {
      console.warn('Failed to parse post draft from localStorage:', err);
    }
  }, []);

  // Handle WebRTC Camera Stream for LIVE mode
  useEffect(() => {
    if (creationMode === 'LIVE' && cameraEnabled) {
      navigator.mediaDevices
        ?.getUserMedia({ video: true, audio: micEnabled })
        .then((stream) => {
          mediaStreamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.warn('Camera permission denied or unavailable:', err);
        });
    } else {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
      }
    }

    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
      }
    };
  }, [creationMode, cameraEnabled, micEnabled]);

  // Live Stream Simulation Ticker
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLiveActive) {
      interval = setInterval(() => {
        setLiveViewersCount((prev) => prev + Math.floor(Math.random() * 3) - 1);

        const randomComments = [
          'Awesome live! 🔥',
          'Greetings from NYC! 🗽',
          'Can you show us your workspace? 💻',
          'Subscribed! 💯',
          'Super cool content! ❤️',
        ];

        const randomUser = [
          { name: 'mika_code', avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=100&q=80' },
          { name: 'david_art', avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=100&q=80' },
          { name: 'elena_vibe', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80' },
        ];

        const pickedUser = randomUser[Math.floor(Math.random() * randomUser.length)];
        const pickedText = randomComments[Math.floor(Math.random() * randomComments.length)];

        setLiveChatMessages((prev) => [
          ...prev.slice(-15),
          { id: String(Date.now()), user: pickedUser.name, text: pickedText, avatar: pickedUser.avatar },
        ]);
      }, 4500);
    }
    return () => clearInterval(interval);
  }, [isLiveActive]);

  const showToast = (msg: string) => {
    setDraftToast(msg);
    setTimeout(() => {
      setDraftToast(null);
    }, 3000);
  };

  const handleSaveDraft = () => {
    const draftData = {
      caption,
      mediaUrls,
      location,
      isScheduled,
      scheduledAt,
      selectedFilterId,
      brightness,
      contrast,
      saturate,
      savedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draftData));
      setHasDraft(true);
      showToast('Draft saved successfully!');
    } catch (err) {
      console.error('Failed to save draft:', err);
    }
  };

  const handleDiscardDraft = () => {
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setHasDraft(false);
      setCaption('');
      setMediaUrls([]);
      setLocation('');
      setIsScheduled(false);
      setScheduledAt('');
      setSelectedFilterId('normal');
      setBrightness(100);
      setContrast(100);
      setSaturate(100);
      showToast('Draft discarded');
    } catch (err) {
      console.error('Failed to remove draft:', err);
    }
  };

  const handleAddMedia = () => {
    if (newUrlInput.trim()) {
      setMediaUrls([...mediaUrls, newUrlInput.trim()]);
      setNewUrlInput('');
      setActiveMediaIdx(mediaUrls.length);
    }
  };

  const handleRemoveMedia = (idx: number) => {
    const nextList = mediaUrls.filter((_, i) => i !== idx);
    setMediaUrls(nextList);
    if (activeMediaIdx >= nextList.length) {
      setActiveMediaIdx(Math.max(0, nextList.length - 1));
    }
  };

  const resetFilters = () => {
    setSelectedFilterId('normal');
    setBrightness(100);
    setContrast(100);
    setSaturate(100);
  };

  // ----------------------------------------------------
  // WEB SPEECH API RECOGNITION METHODS
  // ----------------------------------------------------
  const isSpeechSupported =
    typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);

  const startSpeechRecognition = (autoPlayMedia: boolean = false) => {
    if (!isSpeechSupported) {
      setSpeechError('Web Speech API is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    try {
      const SpeechRecognitionClass =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }

      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = speechLanguage;

      recognition.onstart = () => {
        setIsSpeechListening(true);
        setSpeechError(null);
        showToast('🎙️ Web Speech Auto-Captioning active...');

        if (autoPlayMedia) {
          if (creationMode === 'REEL' && reelVideoElementRef.current) {
            reelVideoElementRef.current.currentTime = 0;
            reelVideoElementRef.current.muted = false;
            reelVideoElementRef.current.play().catch(() => {});
          } else if (postMediaVideoElementRef.current) {
            postMediaVideoElementRef.current.currentTime = 0;
            postMediaVideoElementRef.current.muted = false;
            postMediaVideoElementRef.current.play().catch(() => {});
          }
        }
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let newFinal = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const transcriptChunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            newFinal += transcriptChunk;
          } else {
            interim += transcriptChunk;
          }
        }

        if (newFinal.trim()) {
          const trimmedFinal = newFinal.trim();
          setSpeechTranscript((prev) => {
            const updated = prev ? `${prev} ${trimmedFinal}` : trimmedFinal;
            return updated;
          });

          // Add timestamped closed captions item
          const now = new Date();
          const timeFormatted = `${String(now.getMinutes()).padStart(2, '0')}:${String(
            now.getSeconds()
          ).padStart(2, '0')}`;
          setSpeechAutoCaptionsList((prev) => [
            ...prev,
            { timestamp: timeFormatted, text: trimmedFinal },
          ]);
        }

        setSpeechInterimTranscript(interim);
      };

      recognition.onerror = (event: any) => {
        console.warn('Web Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setSpeechError(
            'Microphone access was denied. Please allow microphone permissions in your browser to auto-caption.'
          );
        } else if (event.error === 'no-speech') {
          // No speech detected yet, keep listening
        } else {
          setSpeechError(`Speech recognition: ${event.error}`);
        }
      };

      recognition.onend = () => {
        setIsSpeechListening(false);
        setSpeechInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      console.error('Failed to start Web Speech Recognition:', err);
      setSpeechError(err.message || 'Speech recognition initialization failed');
      setIsSpeechListening(false);
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // ignore
      }
    }
    setIsSpeechListening(false);
    setSpeechInterimTranscript('');
  };

  const handleApplySpeechToCaption = (mode: 'append' | 'replace' | 'subtitles') => {
    const textToApply = speechTranscript.trim() || speechInterimTranscript.trim();
    if (!textToApply) return;

    if (creationMode === 'REEL') {
      if (mode === 'replace') {
        setReelCaption(textToApply);
      } else if (mode === 'subtitles') {
        setReelCaption((prev) =>
          prev ? `${prev}\n\n[CC Auto-Captions]: "${textToApply}"` : `[CC Auto-Captions]: "${textToApply}"`
        );
      } else {
        setReelCaption((prev) => (prev ? `${prev} ${textToApply}` : textToApply));
      }
    } else if (creationMode === 'STORY') {
      if (mode === 'replace') {
        setPollQuestion(textToApply.slice(0, 80));
      }
    } else {
      // POST Mode
      if (mode === 'replace') {
        setCaption(textToApply);
      } else if (mode === 'subtitles') {
        setCaption((prev) =>
          prev ? `${prev}\n\n[CC Auto-Captions]: "${textToApply}"` : `[CC Auto-Captions]: "${textToApply}"`
        );
      } else {
        setCaption((prev) => (prev ? `${prev} ${textToApply}` : textToApply));
      }
    }

    showToast('✅ Auto-captions inserted successfully!');
  };

  const handleGenerateHashtagsFromSpeech = () => {
    const fullText = speechTranscript.trim();
    if (!fullText) return;

    const words = fullText
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(
        (w) =>
          w.length > 3 &&
          !['this', 'that', 'with', 'from', 'have', 'were', 'they', 'your', 'about', 'just', 'like'].includes(w)
      );

    const uniqueWords = Array.from(new Set(words)).slice(0, 5);
    if (uniqueWords.length > 0) {
      const hashtagStr = uniqueWords.map((w) => `#${w}`).join(' ');
      if (creationMode === 'REEL') {
        setReelCaption((prev) => (prev ? `${prev} ${hashtagStr}` : hashtagStr));
      } else {
        setCaption((prev) => (prev ? `${prev} ${hashtagStr}` : hashtagStr));
      }
      showToast(`Added ${uniqueWords.length} hashtags from speech recognition!`);
    }
  };

  // Upload handler for Audio, Video, or Photo files
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, targetMode: CreationMode) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const fileUrl = URL.createObjectURL(file);
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    const isVideo = file.type.startsWith('video/') || file.name.match(/\.(mp4|webm|ogg|mov|m4v)$/i);
    const isAudio = file.type.startsWith('audio/') || file.name.match(/\.(mp3|wav|ogg|m4a|aac|flac)$/i);

    setUploadedFileMeta({
      name: file.name,
      size: `${sizeMb} MB`,
      type: isVideo ? 'Video' : isAudio ? 'Audio' : 'Image',
    });

    if (targetMode === 'REEL') {
      setReelVideoUrl(fileUrl);
      setShowSpeechAutoCaptionBox(true);
      showToast(`🎬 Uploaded "${file.name}" — Web Speech Auto-Caption ready!`);
    } else if (targetMode === 'STORY') {
      setStoryMediaUrl(fileUrl);
      setStoryMediaType(isVideo ? 'video' : 'image');
      setShowSpeechAutoCaptionBox(true);
      showToast(`📸 Uploaded "${file.name}" to Story!`);
    } else {
      // POST Mode
      setMediaUrls((prev) => [...prev, fileUrl]);
      setActiveMediaIdx(mediaUrls.length);
      setShowSpeechAutoCaptionBox(true);
      showToast(`📁 Uploaded "${file.name}" — Web Speech Auto-Caption ready!`);
    }
  };

  const handleGenerateAiCaption = async () => {
    if (!aiPrompt.trim()) return;
    setIsGeneratingAi(true);

    try {
      const res = await fetch('/api/ai/caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt, tone: aiTone }),
      });
      const data = await res.json();
      if (data.caption) {
        const fullCaption = `${data.caption}\n\n${(data.hashtags || []).map((h: string) => `#${h}`).join(' ')}`;
        if (creationMode === 'REEL') {
          setReelCaption(fullCaption);
        } else {
          setCaption(fullCaption);
        }
        setShowAiBox(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  // Submit Handler for POST
  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && mediaUrls.length === 0) return;

    onPostCreated({
      caption,
      mediaUrls,
      location,
      isScheduled,
      scheduledAt,
      filter: computedFilterString,
    });

    localStorage.removeItem(DRAFT_STORAGE_KEY);
    onClose();
  };

  // Submit Handler for REEL
  const handleSubmitReel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reelVideoUrl) return;

    const reelData = {
      videoUrl: reelVideoUrl,
      thumbnailUrl: reelCoverUrl,
      caption: reelCaption,
      musicTitle: selectedMusic,
    };

    if (onReelCreated) {
      onReelCreated(reelData);
    } else {
      try {
        await fetch('/api/reels', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reelData),
        });
      } catch (err) {
        console.error(err);
      }
    }
    showToast('Reel published successfully!');
    setTimeout(onClose, 800);
  };

  // Submit Handler for STORY
  const handleSubmitStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storyMediaUrl) return;

    const pollData = storyHasPoll
      ? {
          question: pollQuestion,
          options: [
            { id: 'opt_1', text: pollOpt1, votesCount: 0 },
            { id: 'opt_2', text: pollOpt2, votesCount: 0 },
          ],
          totalVotes: 0,
        }
      : undefined;

    const storyData = {
      mediaUrl: storyMediaUrl,
      type: storyMediaType,
      privacy: isCloseFriendsOnly ? 'close_friends' : 'public',
      poll: pollData,
    };

    if (onStoryCreated) {
      onStoryCreated(storyData);
    } else {
      try {
        await fetch('/api/stories', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(storyData),
        });
      } catch (err) {
        console.error(err);
      }
    }
    showToast('Story published to your profile!');
    setTimeout(onClose, 800);
  };

  // Submit Handler for LIVE
  const handleStartLiveBroadcast = () => {
    setIsLiveActive(true);
    if (onLiveStarted) {
      onLiveStarted({ title: liveTitle, startedAt: new Date().toISOString() });
    }
    showToast('🔴 LIVE Broadcast Started!');
  };

  const handleSendLiveComment = () => {
    if (!newLiveMessage.trim()) return;
    setLiveChatMessages((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        user: currentUser.displayName,
        text: newLiveMessage.trim(),
        avatar: currentUser.avatar,
      },
    ]);
    setNewLiveMessage('');
  };

  const activePhotoUrl = mediaUrls[activeMediaIdx] || mediaUrls[0];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl text-slate-800 flex flex-col max-h-[94vh] relative transition-all">
        {/* Draft Toast Notification */}
        {draftToast && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 backdrop-blur-md text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 animate-in fade-in slide-in-from-top-2 border border-slate-700">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>{draftToast}</span>
          </div>
        )}

        {/* Top Header */}
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-white z-10">
          <div className="flex items-center gap-2.5">
            <img
              src={currentUser.avatar}
              alt={currentUser.displayName}
              className="w-8 h-8 rounded-full object-cover bg-slate-200 border border-slate-200"
            />
            <div>
              <span className="text-sm font-bold block text-slate-900">{currentUser.displayName}</span>
              <span className="text-[11px] font-semibold text-indigo-600 block">
                Instagram Creator Studio • {creationMode}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs (Instagram Style: POST | REELS | STORY | LIVE) */}
        <div className="bg-slate-900 text-white px-2 py-2 flex items-center justify-around border-b border-slate-800">
          {[
            { id: 'POST', label: 'POST', icon: Grid, color: 'text-indigo-400' },
            { id: 'REEL', label: 'REELS', icon: Film, color: 'text-rose-400' },
            { id: 'STORY', label: 'STORY', icon: ImageIcon, color: 'text-amber-400' },
            { id: 'LIVE', label: 'LIVE', icon: Radio, color: 'text-emerald-400', badge: 'LIVE' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = creationMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCreationMode(tab.id as CreationMode)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-md scale-105'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-slate-900' : tab.color}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="bg-rose-500 text-white text-[9px] px-1.5 py-0.2 rounded-full font-black animate-pulse">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ----------------------------------------------------------------- */}
        {/* MODE 1: POST COMPOSER */}
        {/* ----------------------------------------------------------------- */}
        {creationMode === 'POST' && (
          <form onSubmit={handleSubmitPost} className="p-4 space-y-4 overflow-y-auto flex-1">
            {/* Draft Restored Banner */}
            {hasDraft && (
              <div className="bg-indigo-50/80 border border-indigo-100 rounded-xl px-3 py-2 flex items-center justify-between text-xs text-indigo-900">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                  <span>Resumed from saved post draft</span>
                </div>
                <button
                  type="button"
                  onClick={handleDiscardDraft}
                  className="text-slate-500 hover:text-rose-600 font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Discard
                </button>
              </div>
            )}

            {/* Main Caption Input */}
            <div>
              <textarea
                rows={3}
                placeholder="What's happening in your world today? Add captions, #hashtags, @mentions..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 resize-none"
              />
            </div>

            {/* Caption Generator Buttons: Web Speech API & AI (Gemini) */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSpeechAutoCaptionBox(!showSpeechAutoCaptionBox)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
                    showSpeechAutoCaptionBox
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : isSpeechListening
                      ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>
                    {isSpeechListening
                      ? '● Recording Speech...'
                      : 'Web Speech Auto-Caption (Voice / Audio)'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowAiBox(!showAiBox)}
                  className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  <span>AI Caption & Hashtags</span>
                </button>
              </div>

              {/* Web Speech Auto-Captioning Widget */}
              {showSpeechAutoCaptionBox && (
                <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/70 via-purple-50/40 to-slate-50 p-3.5 space-y-3 shadow-xs">
                  {/* Header Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                        <Mic className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-slate-900">
                            Web Speech API Auto-Captioning
                          </span>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                              isSpeechListening
                                ? 'bg-rose-500 text-white animate-pulse'
                                : isSpeechSupported
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {isSpeechListening
                              ? '🔴 Transcribing'
                              : isSpeechSupported
                              ? 'Speech API Ready'
                              : 'Browser Unsupported'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 block">
                          Real-time speech recognition for spoken voice and audio/video tracks
                        </span>
                      </div>
                    </div>

                    {/* Language selector */}
                    <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-2 py-1 shadow-2xs">
                      <Languages className="w-3.5 h-3.5 text-slate-400" />
                      <select
                        value={speechLanguage}
                        onChange={(e) => setSpeechLanguage(e.target.value)}
                        className="text-[11px] bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
                      >
                        {SPEECH_LANGUAGES.map((lang) => (
                          <option key={lang.code} value={lang.code}>
                            {lang.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Uploaded File Info Pill if present */}
                  {uploadedFileMeta && (
                    <div className="bg-white/90 border border-slate-200 rounded-xl px-3 py-1.5 flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-2 text-slate-700">
                        {uploadedFileMeta.type === 'Video' ? (
                          <FileVideo className="w-4 h-4 text-rose-500" />
                        ) : uploadedFileMeta.type === 'Audio' ? (
                          <FileAudio className="w-4 h-4 text-indigo-500" />
                        ) : (
                          <ImageIcon className="w-4 h-4 text-emerald-500" />
                        )}
                        <span className="font-semibold truncate max-w-[200px]">
                          {uploadedFileMeta.name}
                        </span>
                        <span className="text-slate-400">({uploadedFileMeta.size})</span>
                      </div>
                      <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded-md">
                        {uploadedFileMeta.type} Attached
                      </span>
                    </div>
                  )}

                  {/* Recording Control Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    {!isSpeechListening ? (
                      <>
                        <button
                          type="button"
                          onClick={() => startSpeechRecognition(false)}
                          className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>Start Voice Auto-Captioning</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => startSpeechRecognition(true)}
                          className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs active:scale-95 transition-all"
                          title="Play uploaded media and transcribe simultaneous voice/audio"
                        >
                          <Play className="w-3.5 h-3.5 text-indigo-600" />
                          <span>Play Media & Transcribe</span>
                        </button>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 flex-1">
                        <button
                          type="button"
                          onClick={stopSpeechRecognition}
                          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all animate-pulse"
                        >
                          <MicOff className="w-3.5 h-3.5" />
                          <span>Stop Listening</span>
                        </button>

                        {/* Soundwave animation */}
                        <div className="flex items-center gap-1 bg-slate-900 text-white px-3 py-1.5 rounded-xl flex-1 justify-center h-8">
                          <div className="w-1 bg-rose-400 rounded-full animate-speech-wave [animation-delay:0ms]"></div>
                          <div className="w-1 bg-rose-400 rounded-full animate-speech-wave [animation-delay:150ms]"></div>
                          <div className="w-1 bg-rose-400 rounded-full animate-speech-wave [animation-delay:300ms]"></div>
                          <div className="w-1 bg-rose-400 rounded-full animate-speech-wave [animation-delay:450ms]"></div>
                          <div className="w-1 bg-rose-400 rounded-full animate-speech-wave [animation-delay:200ms]"></div>
                          <span className="text-[10px] font-bold text-slate-300 ml-2">
                            Listening live...
                          </span>
                        </div>
                      </div>
                    )}

                    {speechTranscript && (
                      <button
                        type="button"
                        onClick={() => {
                          setSpeechTranscript('');
                          setSpeechInterimTranscript('');
                          setSpeechAutoCaptionsList([]);
                        }}
                        className="text-[11px] text-slate-400 hover:text-slate-700 px-2 py-1 font-medium ml-auto"
                      >
                        Clear Transcript
                      </button>
                    )}
                  </div>

                  {/* Speech Error Banner */}
                  {speechError && (
                    <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-start gap-2">
                      <HelpCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">{speechError}</p>
                        <p className="text-[10px] text-amber-700">
                          Ensure microphone permissions are enabled in your browser settings.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Real-time Transcript Preview Box */}
                  <div className="p-3 bg-white border border-slate-200 rounded-xl min-h-[64px] max-h-40 overflow-y-auto space-y-1.5 shadow-2xs">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <span>
                        Live Speech Transcript (
                        {speechTranscript.split(/\s+/).filter(Boolean).length} words)
                      </span>
                      {isSpeechListening && (
                        <span className="text-emerald-600 animate-pulse">● Live Stream</span>
                      )}
                    </div>

                    <div className="text-xs text-slate-800 leading-relaxed break-words">
                      {speechTranscript ? (
                        <span className="font-medium text-slate-900">{speechTranscript}</span>
                      ) : !speechInterimTranscript ? (
                        <span className="text-slate-400 italic">
                          Speak into your microphone or play your uploaded audio/video to generate live auto-captions...
                        </span>
                      ) : null}
                      {speechInterimTranscript && (
                        <span className="text-indigo-600 italic font-semibold ml-1 bg-indigo-50 px-1.5 py-0.5 rounded">
                          {speechInterimTranscript}
                        </span>
                      )}
                    </div>

                    {/* Timed CC lines list if available */}
                    {speechAutoCaptionsList.length > 0 && (
                      <div className="pt-2 border-t border-slate-100 space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 block">
                          Auto-Generated Closed Caption Timestamps:
                        </span>
                        <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                          {speechAutoCaptionsList.map((item, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-lg text-slate-700 flex items-center gap-1"
                            >
                              <span className="font-mono text-[9px] text-slate-400 font-bold">
                                {item.timestamp}
                              </span>
                              <span className="font-medium truncate max-w-[120px]">
                                {item.text}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Toolbar for Captured Speech */}
                  {(speechTranscript || speechInterimTranscript) && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleApplySpeechToCaption('append')}
                        className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 shadow-2xs active:scale-95 transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Append to Caption</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleApplySpeechToCaption('replace')}
                        className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[11px] font-semibold flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <RotateCcw className="w-3 h-3 text-slate-500" />
                        <span>Replace Caption</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleApplySpeechToCaption('subtitles')}
                        className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <Subtitles className="w-3 h-3 text-emerald-400" />
                        <span>Embed as [CC]</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleGenerateHashtagsFromSpeech}
                        className="px-2.5 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-800 rounded-lg text-[11px] font-semibold flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <Sparkles className="w-3 h-3 text-purple-600" />
                        <span>#Hashtags</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const text = speechTranscript || speechInterimTranscript;
                          navigator.clipboard?.writeText(text);
                          showToast('📋 Copied transcript to clipboard!');
                        }}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[11px] ml-auto"
                        title="Copy Transcript"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {showAiBox && (
                <div className="mt-2.5 p-3 rounded-2xl bg-slate-50 border border-indigo-200 space-y-2.5 text-xs">
                  <p className="text-slate-800 font-semibold">
                    Describe what your photo or post is about:
                  </p>
                  <input
                    type="text"
                    placeholder="e.g. Sunset view over Tokyo skyline from Shibuya rooftop..."
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-2 text-slate-900 focus:outline-none focus:border-indigo-600"
                  />
                  <div className="flex items-center justify-between">
                    <select
                      value={aiTone}
                      onChange={(e) => setAiTone(e.target.value)}
                      className="bg-white border border-slate-200 text-slate-700 rounded-lg p-1.5 focus:outline-none"
                    >
                      <option value="trendy">Trendy & Engaging</option>
                      <option value="professional">Professional / Tech</option>
                      <option value="poetic">Poetic & Artistic</option>
                      <option value="humorous">Humorous & Witty</option>
                    </select>

                    <button
                      type="button"
                      onClick={handleGenerateAiCaption}
                      disabled={isGeneratingAi}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isGeneratingAi ? 'Generating...' : 'Generate Caption'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Media Upload & URL Input */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  Media Files (Video, Audio, or Images):
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*,audio/*,image/*"
                  onChange={(e) => handleFileUpload(e, 'POST')}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Video/Audio/Photo</span>
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Or paste image/video URL..."
                  value={newUrlInput}
                  onChange={(e) => setNewUrlInput(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
                <button
                  type="button"
                  onClick={handleAddMedia}
                  className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>

              {/* Sample Presets */}
              <div className="flex gap-2 pt-0.5 overflow-x-auto no-scrollbar">
                <span className="text-[11px] text-slate-400 my-auto font-medium">Presets:</span>
                {[
                  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=800&q=80',
                  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
                ].map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setMediaUrls([...mediaUrls, p]);
                      setActiveMediaIdx(mediaUrls.length);
                    }}
                    className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg text-slate-600 flex-shrink-0 border border-slate-200 font-medium"
                  >
                    Photo #{i + 1}
                  </button>
                ))}
              </div>

              {/* Media Carousel Thumbnails */}
              {mediaUrls.length > 0 && (
                <div className="grid grid-cols-4 gap-2 pt-1">
                  {mediaUrls.map((url, idx) => (
                    <div
                      key={idx}
                      onClick={() => setActiveMediaIdx(idx)}
                      className={`relative group rounded-xl overflow-hidden h-20 cursor-pointer bg-slate-100 border-2 transition-all ${
                        idx === activeMediaIdx
                          ? 'border-indigo-600 ring-2 ring-indigo-500/20 shadow-md'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt="preview"
                        style={{ filter: computedFilterString }}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveMedia(idx);
                        }}
                        className="absolute top-1 right-1 p-1 bg-white/90 text-rose-600 rounded-full shadow-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* CSS IMAGE FILTERS EDITOR BOX */}
              {mediaUrls.length > 0 && activePhotoUrl && (
                <div className="p-3.5 bg-slate-900 text-white rounded-2xl space-y-3 shadow-inner border border-slate-800">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Wand2 className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-bold text-slate-100">Photo Filter Studio</span>
                      <span className="text-[10px] bg-indigo-500/30 text-indigo-300 font-bold px-2 py-0.5 rounded-full border border-indigo-500/30">
                        {activePreset.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAdvancedAdjustments(!showAdvancedAdjustments)}
                        className="text-[11px] text-slate-300 hover:text-white flex items-center gap-1 font-semibold bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg transition-colors border border-slate-700"
                      >
                        <Sliders className="w-3 h-3 text-indigo-400" />
                        <span>Adjust</span>
                      </button>

                      {(selectedFilterId !== 'normal' || isCustomAdjusted) && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="text-[11px] text-rose-400 hover:text-rose-300 flex items-center gap-1 font-semibold px-2 py-1 rounded hover:bg-rose-950/40"
                        >
                          <RotateCcw className="w-3 h-3" /> Reset
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Filtered Photo Live Preview Stage */}
                  <div className="relative rounded-xl overflow-hidden bg-black aspect-video max-h-52 flex items-center justify-center border border-slate-800 shadow-2xl">
                    <img
                      src={activePhotoUrl}
                      alt="Filtered preview"
                      style={{ filter: computedFilterString }}
                      className="w-full h-full object-contain transition-all duration-300"
                    />
                    <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-white border border-white/10 flex items-center gap-1.5">
                      <Eye className="w-3 h-3 text-amber-400" />
                      <span>Live Filter Preview</span>
                    </div>
                  </div>

                  {/* Filter Presets Carousel */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-400 block">
                      Choose Filter Preset:
                    </span>
                    <div className="flex gap-2.5 overflow-x-auto pb-2 pt-1 no-scrollbar">
                      {IMAGE_FILTERS.map((f) => {
                        const isSelected = selectedFilterId === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => setSelectedFilterId(f.id)}
                            className={`flex flex-col items-center gap-1.5 flex-shrink-0 group/filter transition-all ${
                              isSelected ? 'scale-105' : 'opacity-70 hover:opacity-100'
                            }`}
                          >
                            <div
                              className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all relative shadow-md bg-slate-800 ${
                                isSelected
                                  ? 'border-amber-400 ring-2 ring-amber-400/40'
                                  : 'border-slate-700 group-hover/filter:border-slate-500'
                              }`}
                            >
                              <img
                                src={activePhotoUrl}
                                alt={f.name}
                                style={{ filter: f.cssFilter }}
                                className="w-full h-full object-cover"
                              />
                              {isSelected && (
                                <div className="absolute inset-0 bg-amber-500/20 flex items-center justify-center">
                                  <Check className="w-4 h-4 text-white drop-shadow-md font-bold" />
                                </div>
                              )}
                            </div>
                            <span
                              className={`text-[10px] font-bold tracking-tight ${
                                isSelected ? 'text-amber-300' : 'text-slate-300'
                              }`}
                            >
                              {f.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Fine-Tuning Sliders Drawer */}
                  {showAdvancedAdjustments && (
                    <div className="pt-2 border-t border-slate-800 grid grid-cols-3 gap-3 animate-in fade-in duration-200">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-300 font-semibold">
                          <span>Brightness</span>
                          <span>{brightness}%</span>
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="150"
                          value={brightness}
                          onChange={(e) => setBrightness(Number(e.target.value))}
                          className="w-full accent-amber-400 h-1 bg-slate-700 rounded-lg cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-300 font-semibold">
                          <span>Contrast</span>
                          <span>{contrast}%</span>
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="180"
                          value={contrast}
                          onChange={(e) => setContrast(Number(e.target.value))}
                          className="w-full accent-amber-400 h-1 bg-slate-700 rounded-lg cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-300 font-semibold">
                          <span>Saturation</span>
                          <span>{saturate}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="200"
                          value={saturate}
                          onChange={(e) => setSaturate(Number(e.target.value))}
                          className="w-full accent-amber-400 h-1 bg-slate-700 rounded-lg cursor-pointer"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Location & Scheduling */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
                <MapPin className="w-4 h-4 text-indigo-600" />
                <input
                  type="text"
                  placeholder="Add location (e.g. San Francisco)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="bg-transparent w-full text-slate-900 focus:outline-none placeholder-slate-400"
                />
              </div>

              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
                <Calendar className="w-4 h-4 text-indigo-600" />
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isScheduled}
                    onChange={(e) => setIsScheduled(e.target.checked)}
                    className="accent-indigo-600"
                  />
                  <span>Schedule Post</span>
                </label>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={handleSaveDraft}
                className="px-3.5 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-xl flex items-center gap-1.5 transition-colors"
              >
                <Bookmark className="w-3.5 h-3.5 text-indigo-600" />
                <span>Save Draft</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  Publish Post
                </button>
              </div>
            </div>
          </form>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* MODE 2: REEL COMPOSER */}
        {/* ----------------------------------------------------------------- */}
        {creationMode === 'REEL' && (
          <form onSubmit={handleSubmitReel} className="p-4 space-y-4 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Vertical Video Preview Box with Live CC Subtitle Overlay */}
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-[9/16] max-h-80 mx-auto w-full shadow-2xl border border-slate-800 flex items-center justify-center group">
                <video
                  ref={reelVideoElementRef}
                  src={reelVideoUrl}
                  controls
                  loop
                  muted
                  playsInline
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 bg-rose-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                  <Film className="w-3 h-3" /> REEL
                </div>

                {/* Closed-Caption (CC) Live Preview Sticker on Video */}
                {(speechTranscript || speechInterimTranscript || reelCaption) && (
                  <div className="absolute bottom-12 left-3 right-3 bg-black/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-center animate-in fade-in shadow-xl">
                    <div className="flex items-center justify-center gap-1 text-[9px] font-bold text-emerald-400 uppercase tracking-wider mb-0.5">
                      <Subtitles className="w-3 h-3" /> Auto-Caption CC
                    </div>
                    <p className="text-white text-xs font-semibold leading-tight line-clamp-2">
                      {speechInterimTranscript ? (
                        <span className="italic text-yellow-300">{speechInterimTranscript}</span>
                      ) : speechTranscript ? (
                        speechTranscript
                      ) : (
                        reelCaption
                      )}
                    </p>
                  </div>
                )}
              </div>

              {/* Reel Settings & Web Speech Auto-Caption Form */}
              <div className="space-y-3 text-xs">
                {/* Upload Reel Video File */}
                <div className="p-3 bg-rose-50/60 border border-rose-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <FileVideo className="w-4 h-4 text-rose-600" />
                      <span>Upload Reel Video File</span>
                    </span>
                    <input
                      ref={reelFileInputRef}
                      type="file"
                      accept="video/*,audio/*"
                      onChange={(e) => handleFileUpload(e, 'REEL')}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => reelFileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold flex items-center gap-1 shadow-xs cursor-pointer active:scale-95 transition-all"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Video</span>
                    </button>
                  </div>
                  {uploadedFileMeta && uploadedFileMeta.type === 'Video' && (
                    <p className="text-[11px] text-rose-800 font-medium truncate">
                      ✓ Selected: {uploadedFileMeta.name} ({uploadedFileMeta.size})
                    </p>
                  )}
                </div>

                {/* Preset sample videos */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Or Choose Sample Reel Video:
                  </label>
                  <div className="space-y-1.5">
                    {SAMPLE_REEL_VIDEOS.map((v, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setReelVideoUrl(v.url);
                          setReelCoverUrl(v.thumb);
                        }}
                        className={`w-full p-2 rounded-xl text-left flex items-center gap-2 border transition-all ${
                          reelVideoUrl === v.url
                            ? 'bg-rose-50 border-rose-400 text-rose-900 font-bold shadow-xs'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <img
                          src={v.thumb}
                          alt="sample"
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                        <span className="truncate flex-1">{v.title}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Web Speech Auto-Caption Studio for Reel */}
                <div className="rounded-2xl border border-rose-200/80 bg-gradient-to-br from-rose-50/70 via-pink-50/40 to-slate-50 p-3 space-y-2.5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-lg bg-rose-600 text-white flex items-center justify-center shadow-xs">
                        <Mic className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-bold text-slate-900 text-xs">
                        Web Speech Video Auto-Caption
                      </span>
                    </div>

                    <select
                      value={speechLanguage}
                      onChange={(e) => setSpeechLanguage(e.target.value)}
                      className="text-[10px] bg-white border border-slate-200 font-medium text-slate-700 rounded-lg p-1 focus:outline-none"
                    >
                      {SPEECH_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Speech Trigger Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {!isSpeechListening ? (
                      <>
                        <button
                          type="button"
                          onClick={() => startSpeechRecognition(true)}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold flex items-center gap-1 shadow-xs active:scale-95 transition-all text-xs"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Play Video & Auto-Caption</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => startSpeechRecognition(false)}
                          className="px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-bold flex items-center gap-1 active:scale-95 transition-all text-xs"
                        >
                          <Mic className="w-3.5 h-3.5 text-rose-600" />
                          <span>Voice Dictation</span>
                        </button>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 flex-1">
                        <button
                          type="button"
                          onClick={stopSpeechRecognition}
                          className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold flex items-center gap-1 shadow-xs animate-pulse text-xs"
                        >
                          <MicOff className="w-3.5 h-3.5" />
                          <span>Stop Listening</span>
                        </button>
                        <span className="text-[10px] font-bold text-rose-600 animate-pulse">
                          ● Transcribing video audio...
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Live speech preview */}
                  {(speechTranscript || speechInterimTranscript) && (
                    <div className="p-2.5 bg-white border border-rose-200 rounded-xl space-y-1.5">
                      <p className="text-xs text-slate-800 leading-tight">
                        <span className="font-semibold">{speechTranscript}</span>
                        {speechInterimTranscript && (
                          <span className="italic text-rose-600 ml-1">
                            {speechInterimTranscript}
                          </span>
                        )}
                      </p>
                      <div className="flex items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleApplySpeechToCaption('replace')}
                          className="px-2 py-1 bg-rose-600 text-white rounded-lg font-bold text-[10px]"
                        >
                          Set as Caption
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplySpeechToCaption('subtitles')}
                          className="px-2 py-1 bg-slate-900 text-white rounded-lg font-bold text-[10px] flex items-center gap-1"
                        >
                          <Subtitles className="w-3 h-3 text-emerald-400" />
                          <span>Add [CC]</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleGenerateHashtagsFromSpeech}
                          className="px-2 py-1 bg-pink-100 text-pink-800 rounded-lg font-semibold text-[10px]"
                        >
                          #Hashtags
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Audio / Music Track:
                  </label>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2">
                    <Music className="w-4 h-4 text-rose-500 flex-shrink-0" />
                    <select
                      value={selectedMusic}
                      onChange={(e) => setSelectedMusic(e.target.value)}
                      className="w-full bg-transparent text-slate-800 focus:outline-none font-medium"
                    >
                      {TRENDING_AUDIO_TRACKS.map((track, i) => (
                        <option key={i} value={track}>
                          🎵 {track}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Reel Caption & Hashtags:
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Write a catchy caption for your Reel... #viral #reels"
                    value={reelCaption}
                    onChange={(e) => setReelCaption(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-slate-900 focus:outline-none focus:border-rose-500 resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Share to Reels</span>
              </button>
            </div>
          </form>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* MODE 3: STORY COMPOSER */}
        {/* ----------------------------------------------------------------- */}
        {creationMode === 'STORY' && (
          <form onSubmit={handleSubmitStory} className="p-4 space-y-4 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Vertical Story Preview Box */}
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-[9/16] max-h-80 mx-auto w-full shadow-2xl border border-slate-800 flex items-center justify-center">
                {storyMediaType === 'video' ? (
                  <video
                    src={storyMediaUrl}
                    controls
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={storyMediaUrl}
                    alt="Story preview"
                    className="w-full h-full object-cover"
                  />
                )}

                {/* Story Overlay Sticker / Poll Preview */}
                {storyHasPoll && (
                  <div className="absolute inset-x-4 bottom-12 bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-2xl border border-slate-200 text-slate-900 text-center animate-in fade-in zoom-in-95">
                    <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-indigo-600 mb-1">
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>INTERACTIVE POLL</span>
                    </div>
                    <p className="text-xs font-bold mb-2">{pollQuestion}</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-indigo-50 text-indigo-900 font-bold p-2 rounded-xl border border-indigo-200">
                        {pollOpt1}
                      </div>
                      <div className="bg-rose-50 text-rose-900 font-bold p-2 rounded-xl border border-rose-200">
                        {pollOpt2}
                      </div>
                    </div>
                  </div>
                )}

                <div className="absolute top-2 left-2 bg-amber-500 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                  <ImageIcon className="w-3 h-3" /> 24H STORY
                </div>
              </div>

              {/* Story Options Form */}
              <div className="space-y-3 text-xs">
                {/* Upload Story Media File */}
                <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Upload className="w-4 h-4 text-amber-600" />
                    <div>
                      <span className="font-bold text-slate-800 block">Upload Story Photo / Video</span>
                      <span className="text-[10px] text-slate-500">Pick any image or video file</span>
                    </div>
                  </div>
                  <input
                    ref={storyFileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={(e) => handleFileUpload(e, 'STORY')}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => storyFileInputRef.current?.click()}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl shadow-xs"
                  >
                    Upload File
                  </button>
                </div>

                {/* Voice Auto-Caption Narration for Story */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <Mic className="w-4 h-4 text-indigo-600" />
                      <span>Web Speech Voice Narration</span>
                    </span>
                    {!isSpeechListening ? (
                      <button
                        type="button"
                        onClick={() => startSpeechRecognition(false)}
                        className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-[10px] flex items-center gap-1"
                      >
                        <Mic className="w-3 h-3" /> Dictate
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={stopSpeechRecognition}
                        className="px-2.5 py-1 bg-rose-600 text-white rounded-lg font-bold text-[10px] animate-pulse"
                      >
                        Stop
                      </button>
                    )}
                  </div>
                  {speechTranscript && (
                    <div className="text-[11px] bg-white border border-slate-200 p-2 rounded-xl text-slate-800">
                      <span>"{speechTranscript}"</span>
                      <button
                        type="button"
                        onClick={() => setPollQuestion(speechTranscript.slice(0, 80))}
                        className="block text-[10px] text-indigo-600 font-bold mt-1 hover:underline"
                      >
                        → Use as Poll Question
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Or Story Image / Media URL:
                  </label>
                  <input
                    type="url"
                    value={storyMediaUrl}
                    onChange={(e) => setStoryMediaUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Quick Presets */}
                <div className="flex gap-2">
                  {[
                    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=800&q=80',
                  ].map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setStoryMediaUrl(p)}
                      className="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-lg text-slate-700 font-medium border border-slate-200"
                    >
                      Photo #{idx + 1}
                    </button>
                  ))}
                </div>

                {/* Poll Sticker Toggle */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <label className="flex items-center justify-between cursor-pointer font-bold text-slate-800">
                    <span className="flex items-center gap-1.5">
                      <HelpCircle className="w-4 h-4 text-indigo-600" />
                      <span>Add Interactive Poll Sticker</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={storyHasPoll}
                      onChange={(e) => setStoryHasPoll(e.target.checked)}
                      className="accent-amber-500 w-4 h-4"
                    />
                  </label>

                  {storyHasPoll && (
                    <div className="space-y-2 pt-1 animate-in fade-in">
                      <input
                        type="text"
                        placeholder="Poll Question..."
                        value={pollQuestion}
                        onChange={(e) => setPollQuestion(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl p-2 text-slate-900 focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Option 1"
                          value={pollOpt1}
                          onChange={(e) => setPollOpt1(e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl p-2 text-slate-900 focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Option 2"
                          value={pollOpt2}
                          onChange={(e) => setPollOpt2(e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl p-2 text-slate-900 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Audience Privacy Toggle */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-600" />
                    <div>
                      <span className="font-bold text-slate-800 block">Close Friends Only</span>
                      <span className="text-[10px] text-slate-500">
                        Only shared with your private inner list
                      </span>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isCloseFriendsOnly}
                    onChange={(e) => setIsCloseFriendsOnly(e.target.checked)}
                    className="accent-emerald-600 w-4 h-4"
                  />
                </div>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold rounded-xl shadow-md flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Add to Your Story</span>
              </button>
            </div>
          </form>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* MODE 4: LIVE BROADCAST STUDIO */}
        {/* ----------------------------------------------------------------- */}
        {creationMode === 'LIVE' && (
          <div className="p-4 space-y-4 overflow-y-auto flex-1">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Main Camera Preview Screen */}
              <div className="md:col-span-2 relative rounded-2xl overflow-hidden bg-slate-950 aspect-video min-h-[220px] shadow-2xl border border-slate-800 flex items-center justify-center">
                {cameraEnabled ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform -scale-x-100"
                  />
                ) : (
                  <div className="text-center space-y-2 p-4 text-slate-400">
                    <VideoOff className="w-10 h-10 mx-auto text-slate-600" />
                    <p className="text-xs">Camera is turned off</p>
                  </div>
                )}

                {/* Live Status Overlay */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider flex items-center gap-1 shadow-md ${
                      isLiveActive
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-slate-800/90 text-slate-300 border border-slate-700'
                    }`}
                  >
                    <Radio className="w-3 h-3" />
                    {isLiveActive ? 'LIVE' : 'PREVIEW STUDIO'}
                  </span>

                  {isLiveActive && (
                    <span className="bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white/10 flex items-center gap-1">
                      <Users className="w-3 h-3 text-emerald-400" />
                      {liveViewersCount} viewers
                    </span>
                  )}
                </div>

                {/* Camera Control Bar */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-3 border border-white/10 text-white">
                  <button
                    type="button"
                    onClick={() => setCameraEnabled(!cameraEnabled)}
                    className={`p-2 rounded-full transition-colors ${
                      cameraEnabled ? 'bg-slate-800 hover:bg-slate-700' : 'bg-rose-600'
                    }`}
                  >
                    {cameraEnabled ? <Camera className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setMicEnabled(!micEnabled)}
                    className={`p-2 rounded-full transition-colors ${
                      micEnabled ? 'bg-slate-800 hover:bg-slate-700' : 'bg-rose-600'
                    }`}
                  >
                    {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Live Chat Ticker / Broadcast Setup Sidebar */}
              <div className="space-y-3 text-xs flex flex-col justify-between">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Live Broadcast Title:
                  </label>
                  <input
                    type="text"
                    value={liveTitle}
                    onChange={(e) => setLiveTitle(e.target.value)}
                    disabled={isLiveActive}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-slate-900 focus:outline-none focus:border-emerald-500 font-bold"
                  />
                </div>

                {/* Live Chat Simulation Ticker */}
                <div className="p-3 bg-slate-900 text-white rounded-2xl border border-slate-800 flex-1 flex flex-col max-h-48 overflow-hidden">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                    Live Stream Chat ({liveChatMessages.length})
                  </span>

                  <div className="space-y-2 overflow-y-auto flex-1 pr-1 text-[11px] no-scrollbar">
                    {liveChatMessages.map((msg) => (
                      <div key={msg.id} className="flex items-start gap-1.5">
                        <img
                          src={msg.avatar}
                          alt="avatar"
                          className="w-4 h-4 rounded-full object-cover mt-0.5"
                        />
                        <div>
                          <span className="font-bold text-emerald-400">{msg.user}: </span>
                          <span className="text-slate-200">{msg.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {isLiveActive && (
                    <div className="flex gap-1.5 pt-2 border-t border-slate-800 mt-2">
                      <input
                        type="text"
                        placeholder="Say something live..."
                        value={newLiveMessage}
                        onChange={(e) => setNewLiveMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendLiveComment()}
                        className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-slate-100 text-[11px] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleSendLiveComment}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white p-1 rounded-lg"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Live Action Button */}
                <div>
                  {!isLiveActive ? (
                    <button
                      type="button"
                      onClick={handleStartLiveBroadcast}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
                    >
                      <Radio className="w-4 h-4 animate-pulse" />
                      <span>GO LIVE NOW</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsLiveActive(false);
                        showToast('Live broadcast ended');
                      }}
                      className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold rounded-xl shadow-lg flex items-center justify-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      <span>END LIVE STREAM</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
