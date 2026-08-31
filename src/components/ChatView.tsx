import React, { useState, useEffect, useRef } from 'react';
import {
  Phone,
  Video,
  Send,
  Image as ImageIcon,
  Mic,
  ShieldCheck,
  Search,
  MoreVertical,
  CheckCheck,
  Smile,
  Trash2,
  X,
  Upload,
  Maximize2,
  Plus,
  Sparkles,
  Paperclip,
} from 'lucide-react';
import { Conversation, ChatMessage, User } from '../types';
import { InstagramChatSkeleton } from './InstagramLoadingUI';

interface ChatViewProps {
  conversations: Conversation[];
  currentUser: User;
  onStartCall: (recipient: User, type: 'voice' | 'video') => void;
  isLoading?: boolean;
}

// Sample Image Presets for instant attachments
const SAMPLE_IMAGE_PRESETS = [
  {
    name: 'Sunset Beach',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Abstract Art',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Modern Architecture',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Creator Workspace',
    url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
  },
];

export const ChatView: React.FC<ChatViewProps> = ({
  conversations,
  currentUser,
  onStartCall,
  isLoading = false,
}) => {
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(
    conversations[0] || null
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Image Attachment & File Upload States
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const [isAttachMenuOpen, setIsAttachMenuOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const recipient = selectedConv?.participants.find((p) => p.id !== currentUser.id);

  // Load messages when conversation changes
  useEffect(() => {
    if (selectedConv) {
      fetch(`/api/chats/${selectedConv.id}/messages`)
        .then((res) => res.json())
        .then((data) => setMessages(data.messages || []))
        .catch(console.error);
    }
  }, [selectedConv]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, attachedImage]);

  // File Selection via Input
  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (PNG, JPG, WEBP, GIF)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setAttachedImage(event.target.result as string);
        setAttachedFileName(file.name);
        setIsAttachMenuOpen(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    e.target.value = '';
  };

  // Drag & Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  // Send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !attachedImage) || !selectedConv) return;

    const newMsgObj = {
      text: inputText.trim(),
      mediaUrl: attachedImage || undefined,
      mediaType: attachedImage ? 'image' : undefined,
      recipientId: recipient?.id,
    };

    try {
      const res = await fetch(`/api/chats/${selectedConv.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMsgObj),
      });
      const data = await res.json();
      if (data.message) {
        setMessages((prev) => [...prev, data.message]);
        setInputText('');
        setAttachedImage(null);
        setAttachedFileName(null);
        setIsAttachMenuOpen(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredConversations = conversations.filter((c) =>
    c.participants.some(
      (p) =>
        p.id !== currentUser.id &&
        (p.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.username.toLowerCase().includes(searchQuery.toLowerCase()))
    )
  );

  if (isLoading) {
    return <InstagramChatSkeleton />;
  }

  return (
    <div className="w-full h-[85vh] bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-sm relative">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Left List of Conversations */}
      <div className="w-full md:w-80 border-r border-slate-200 flex flex-col bg-slate-50/50">
        {/* Top Search */}
        <div className="p-3 border-b border-slate-200 space-y-2 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Messages</h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-indigo-600" /> E2E Encrypted
            </span>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-700">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search chats..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent w-full text-slate-900 focus:outline-none placeholder-slate-400"
            />
          </div>
        </div>

        {/* Conversations Scroll */}
        <div className="flex-1 overflow-y-auto space-y-1 p-2">
          {filteredConversations.map((conv) => {
            const partner = conv.participants.find((p) => p.id !== currentUser.id);
            const isSelected = selectedConv?.id === conv.id;

            return (
              <div
                key={conv.id}
                onClick={() => setSelectedConv(conv)}
                className={`p-3 rounded-xl cursor-pointer flex items-center gap-3 transition-colors ${
                  isSelected
                    ? 'bg-indigo-50 border border-indigo-200 text-indigo-900 font-medium shadow-2xs'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <div className="relative flex-shrink-0">
                  <img
                    src={partner?.avatar}
                    alt={partner?.displayName}
                    className="w-10 h-10 rounded-full object-cover bg-slate-200"
                  />
                  {partner?.isOnline && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                  )}
                </div>

                <div className="flex-1 truncate">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {partner?.displayName}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {conv.lastMessage
                        ? new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-1">
                    {conv.lastMessage?.mediaUrl ? (
                      <span className="text-indigo-600 font-medium flex items-center gap-1">
                        <ImageIcon className="w-3 h-3 inline" /> Photo
                      </span>
                    ) : (
                      conv.lastMessage?.text || 'Start a conversation'
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Active Chat Window */}
      {selectedConv && recipient ? (
        <div
          className="flex-1 flex flex-col bg-white relative"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {/* Drag & Drop Visual Overlay */}
          {isDraggingOver && (
            <div className="absolute inset-0 z-40 bg-indigo-600/90 backdrop-blur-md flex flex-col items-center justify-center text-white border-4 border-dashed border-white rounded-2xl m-2 animate-in fade-in duration-150">
              <Upload className="w-12 h-12 mb-2 animate-bounce" />
              <p className="text-base font-bold">Drop your image here to attach</p>
              <p className="text-xs text-indigo-200">PNG, JPG, WEBP, or GIF</p>
            </div>
          )}

          {/* Header */}
          <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50 z-10">
            <div className="flex items-center gap-3">
              <img
                src={recipient.avatar}
                alt={recipient.displayName}
                className="w-10 h-10 rounded-full object-cover bg-slate-200"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-slate-900">
                    {recipient.displayName}
                  </span>
                  {recipient.isVerified && (
                    <span className="text-blue-500 text-xs">✓</span>
                  )}
                </div>
                <span className="text-[11px] text-emerald-600 block font-medium">
                  {recipient.isOnline ? 'Online now' : 'Last seen recently'}
                </span>
              </div>
            </div>

            {/* WebRTC Calling Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => onStartCall(recipient, 'voice')}
                title="Start Voice Call"
                className="p-2 text-slate-600 hover:text-indigo-600 bg-white hover:bg-indigo-50 border border-slate-200 rounded-xl transition-colors shadow-2xs"
              >
                <Phone className="w-4 h-4" />
              </button>
              <button
                onClick={() => onStartCall(recipient, 'video')}
                title="Start Video Call"
                className="p-2 text-slate-600 hover:text-indigo-600 bg-white hover:bg-indigo-50 border border-slate-200 rounded-xl transition-colors shadow-2xs"
              >
                <Video className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/30">
            {messages.map((msg) => {
              const isMine = msg.senderId === currentUser.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[80%] sm:max-w-[70%] p-3 rounded-2xl text-xs leading-relaxed ${
                      isMine
                        ? 'bg-indigo-600 text-white rounded-br-none shadow-xs'
                        : 'bg-white text-slate-800 rounded-bl-none border border-slate-200 shadow-2xs'
                    }`}
                  >
                    {/* Attached Image inside Chat Message Bubble */}
                    {msg.mediaUrl && (
                      <div className="mb-2 relative rounded-xl overflow-hidden border border-black/10 group/img cursor-pointer shadow-xs">
                        <img
                          src={msg.mediaUrl}
                          alt="Attached media"
                          onClick={() => setLightboxImage(msg.mediaUrl!)}
                          className="w-full max-h-64 object-cover rounded-xl transition-transform duration-200 group-hover/img:scale-105"
                        />
                        <button
                          onClick={() => setLightboxImage(msg.mediaUrl!)}
                          className="absolute bottom-2 right-2 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity backdrop-blur-xs"
                          title="View Fullscreen"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {/* Text content */}
                    {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}

                    {/* Timestamp & Read Status */}
                    <div className="flex items-center justify-end gap-1 mt-1 text-[10px] opacity-75">
                      <span>
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      {isMine && <CheckCheck className="w-3 h-3" />}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Attachment Preview Bar (When an image is attached) */}
          {attachedImage && (
            <div className="px-4 py-2.5 bg-indigo-50/90 border-t border-indigo-100 flex items-center justify-between animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center gap-3">
                <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-indigo-200 shadow-xs flex-shrink-0">
                  <img
                    src={attachedImage}
                    alt="Attached preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <span className="text-xs font-bold text-indigo-900 block truncate max-w-xs">
                    {attachedFileName || 'Image Attached'}
                  </span>
                  <span className="text-[10px] text-indigo-600 font-medium">
                    Ready to send with your message
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAttachedImage(null);
                  setAttachedFileName(null);
                }}
                className="p-1 text-indigo-400 hover:text-indigo-800 hover:bg-indigo-100/80 rounded-full transition-colors"
                title="Remove attachment"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Attachment Quick Menu Drawer */}
          {isAttachMenuOpen && (
            <div className="p-3 bg-white border-t border-slate-200 animate-in slide-in-from-bottom-2 duration-150 shadow-md z-20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-indigo-600" />
                  Attach Media or Photos
                </span>
                <button
                  type="button"
                  onClick={() => setIsAttachMenuOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Upload Action Button */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2.5 px-3 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all"
              >
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>Upload Image from Device</span>
              </button>

              {/* Sample Presets Grid */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Or pick a sample photo preset:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SAMPLE_IMAGE_PRESETS.map((preset, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        setAttachedImage(preset.url);
                        setAttachedFileName(preset.name);
                        setIsAttachMenuOpen(false);
                      }}
                      className="group cursor-pointer rounded-xl overflow-hidden border border-slate-200 hover:border-indigo-400 relative aspect-video bg-slate-100 transition-all shadow-2xs hover:shadow-sm"
                    >
                      <img
                        src={preset.url}
                        alt={preset.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-1.5">
                        <span className="text-[10px] font-bold text-white truncate">
                          {preset.name}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Message Input Bar */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 border-t border-slate-200 bg-white flex items-center gap-2 z-10"
          >
            <button
              type="button"
              onClick={() => setIsAttachMenuOpen(!isAttachMenuOpen)}
              className={`p-2 rounded-xl border transition-all ${
                isAttachMenuOpen || attachedImage
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 border-slate-200'
              }`}
              title="Attach Image"
            >
              <ImageIcon className="w-4 h-4" />
            </button>

            <input
              type="text"
              placeholder={
                attachedImage
                  ? `Add a caption for image...`
                  : `Message ${recipient.displayName}...`
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 placeholder-slate-400"
            />

            <button
              type="submit"
              disabled={!inputText.trim() && !attachedImage}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-all active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
          Select a chat to start messaging
        </div>
      )}

      {/* FULLSCREEN LIGHTBOX MODAL FOR CHAT IMAGES */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center justify-center">
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute -top-12 right-0 p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={lightboxImage}
              alt="Fullscreen chat attachment"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-white/10"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

