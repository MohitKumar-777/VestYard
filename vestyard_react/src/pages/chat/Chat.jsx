import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '../components/ThemeContext';
import './Chat.css';
import ThemeSwitch from '../components/ThemeSwitch';
import axios from 'axios';
import { useAuth } from '../../AuthContext';
import io from 'socket.io-client';

// Create socket instance but don't connect automatically
const socket = io('http://localhost:3001', { autoConnect: false });


const api = axios.create({
  baseURL: 'http://localhost:3001',
  withCredentials: true,
});

export default function Chat() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [currentDashboard, setCurrentDashboard] = useState('op');
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [error, setError] = useState(null); // Add error state
  const messagesEndRef = useRef(null);
  const messageListRef = useRef(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    const scrollToBottom = () => {
      if (messageListRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = messageListRef.current;
        if (scrollHeight - scrollTop - clientHeight < 100) {
          messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    const timer = setTimeout(scrollToBottom, 0);
    return () => clearTimeout(timer);
  }, [messages]);

  // Socket setup
  useEffect(() => {
    if (user) {
      if (!socket.connected) {
        socket.auth = { userId: user.user_id };
        socket.connect();
      }

      const handleConnect = () => {
        console.log('Connected to socket');
      };

      const handleNewMessage = (newMessage) => {
        console.log('Received new message:', newMessage);

        if (newMessage.chatRoom !== selectedConversation?.id) {
          console.log(`Ignoring message for room ${newMessage.chatRoom}, current: ${selectedConversation?.id}`);
          return;
        }

        const formattedMessage = {
          ...newMessage,
          senderId: newMessage.senderId ? newMessage.senderId.toString() : newMessage.senderId,
          sender: newMessage.sender
            ? {
              ...newMessage.sender,
              user_id: newMessage.sender.user_id
                ? newMessage.sender.user_id.toString()
                : newMessage.sender.user_id,
            }
            : newMessage.sender,
          time: newMessage.time || (
            newMessage.createdAt
              ? new Date(newMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          ),
        };

        console.log('Formatted socket message:', formattedMessage);

        setMessages((prev) => {
          const messageExists = prev.some((msg) => msg.id === formattedMessage.id);
          if (messageExists) {
            return prev;
          }
          return [...prev, formattedMessage];
        });
      };

      const handleSocketError = (err) => {
        console.error('Socket error:', err);
        setError('Failed to connect to chat server');
      };

      socket.on('connect', handleConnect);
      socket.on('message:new', handleNewMessage);
      socket.on('error', handleSocketError);

      return () => {
        socket.off('connect', handleConnect);
        socket.off('message:new', handleNewMessage);
        socket.off('error', handleSocketError);
        socket.disconnect();
      };
    }
  }, [user, selectedConversation]);

  // Join/leave room based on selected conversation
  useEffect(() => {
    if (!socket.connected || !selectedConversation) return;

    const currentRoomId = selectedConversation.id;
    console.log(`Joining room: ${currentRoomId}`);
    socket.emit('joinRoom', currentRoomId);

    return () => {
      if (socket.connected && currentRoomId) {
        console.log(`Leaving room: ${currentRoomId}`);
        socket.emit('leaveRoom', currentRoomId);
      }
    };
  }, [selectedConversation]);

  // Fetch conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await api.get('/profile/users');
        const userConversations = response.data.map((user) => ({
          id: `dm:${user.user_id}`,
          name: user.name || user.username || user.email,
          avatar: user.profile_picture,
          lastMessage: 'Click to start chatting',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          unread: 0,
        }));
        setConversations(userConversations);
      } catch (error) {
        console.error('Failed to fetch conversations:', error);
        setError('Failed to load conversations');
      }
    };

    if (user) {
      fetchConversations();
    }
  }, [user]);

  // Fetch messages for selected conversation
  useEffect(() => {
    const fetchMessages = async () => {
      if (selectedConversation) {
        try {
          setMessages([]);
          setError(null); // Clear previous errors
          const response = await api.get(`/chat/${selectedConversation.id}/messages`);
          const formattedMessages = response.data.map((msg) => ({
            ...msg,
            senderId: msg.senderId ? msg.senderId.toString() : msg.senderId,
            sender: msg.sender
              ? {
                ...msg.sender,
                user_id: msg.sender.user_id ? msg.sender.user_id.toString() : msg.sender.user_id,
              }
              : msg.sender,
            time: new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            chatRoom: selectedConversation.id, // Ensure chatRoom is included
          }));

          console.log('Fetched messages:', formattedMessages);
          console.log('Current user ID:', user?.user_id);
          setMessages(formattedMessages);

          if (formattedMessages.length > 0) {
            try {
              const lastMessage = formattedMessages[formattedMessages.length - 1];
              if (lastMessage.senderId !== user?.user_id) {
                await api.post('/chat/receipt', {
                  messageId: lastMessage.id,
                  status: 'read',
                });
              }
            } catch (receiptError) {
              console.error('Failed to update receipt:', receiptError);
            }
          }
        } catch (error) {
          console.error('Failed to fetch messages:', error);
          setError('Failed to load messages: ' + (error.response?.data?.error || 'Server error'));
        }
      }
    };

    fetchMessages();
  }, [selectedConversation, user]);

  const handleConversationClick = (conversation) => {
    setSelectedConversation(conversation);
    setError(null); // Clear error on conversation switch
  };

  const sendMessage = async () => {
    if (!input.trim() || !selectedConversation) return;

    const messageContent = input.trim();
    setInput('');

    try {
      const tempId = `temp-${Date.now()}`;
      const tempMsg = {
        id: tempId,
        content: messageContent,
        senderId: user.user_id.toString(),
        chatRoom: selectedConversation.id,
        sender: {
          user_id: user.user_id.toString(),
          name: user.name,
          profile_picture: user.profile_picture,
        },
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isTemp: true,
      };

      console.log('Created temp message:', tempMsg);
      setMessages((prev) => [...prev, tempMsg]);

      const formData = new FormData();
      formData.append('content', messageContent);

      const response = await api.post(`/chat/${selectedConversation.id}/send`, formData);
      const serverMsgId = response.data.id;

      const formattedServerMsg = {
        ...response.data,
        senderId: response.data.senderId ? response.data.senderId.toString() : response.data.senderId,
        chatRoom: selectedConversation.id,
        sender: response.data.sender
          ? {
            ...response.data.sender,
            user_id: response.data.sender.user_id
              ? response.data.sender.user_id.toString()
              : response.data.sender.user_id,
          }
          : response.data.sender,
        time: new Date(response.data.createdAt).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      console.log('Server response message:', formattedServerMsg);

      setMessages((prev) =>
        prev
          .map((msg) => (msg.id === tempId ? formattedServerMsg : msg))
          .filter((msg, index, self) => index === self.findIndex((m) => m.id === msg.id && !m.isTemp))
      );
    } catch (error) {
      console.error('Failed to send message:', error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id.toString().startsWith('temp-')
            ? { ...msg, content: msg.content + ' (Failed to send)', error: true }
            : msg
        )
      );
      setError('Failed to send message');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleGridClick = () => {
    if (currentDashboard === 'op') {
      setCurrentDashboard('in');
      navigate('/dashboard-in');
    } else {
      setCurrentDashboard('op');
      navigate('/dashboard-op');
    }
  };

  return (
    <ThemeProvider>
      <header className="chat-header-main">
        <div className="logo">Vestyard</div>
        <div className="theme-switch-container">
          <ThemeSwitch />
        </div>
      </header>

      <div
        className="chat-root"
        style={{
          display: 'grid',
          gridTemplateColumns: '350px 1fr',
          transition: 'grid-template-columns 0.3s ease',
        }}
      >
        <div className="left-sidebar">
          <div className="sidebar-header">
            <span>Messages</span>
            <button className="new-chat-btn">+</button>
          </div>
          <div className="search-bar">
            <input type="text" placeholder="Search conversations" />
          </div>
          <div className="contacts-list">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                className={`conv-row ${selectedConversation?.id === conv.id ? 'active' : ''}`}
                onClick={() => handleConversationClick(conv)}
              >
                <div className="avatar circle" />
                <div className="conv-content">
                  <div className="row-top">
                    <span className="name">{conv.name}</span>
                    <span className="time">{conv.time}</span>
                  </div>
                  <div className="row-bottom">
                    <span className="last-message">{conv.lastMessage}</span>
                    {conv.unread > 0 && <span className="badge">{conv.unread}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="chat-panel">
          <div className="chat-header">
            <div className="avatar circle" />
            <div className="chat-info">
              <h3>{selectedConversation?.name || 'Select a conversation'}</h3>
              <span className="status online">Online</span>
            </div>
          </div>

          <div className="message-list" ref={messageListRef}>
            {error && (
              <div className="error-message" style={{ color: 'red', padding: '10px', textAlign: 'center' }}>
                {error}
              </div>
            )}
            {messages.map((msg) => {
              console.log('Message sender check:', {
                msgId: msg.id,
                msgSenderId: msg.senderId,
                msgSenderUserId: msg.sender?.user_id,
                currentUserId: user?.user_id,
                content: msg.content,
                chatRoom: msg.chatRoom,
              });

              const isFromCurrentUser =
                (msg.senderId && msg.senderId.toString() === user?.user_id?.toString()) ||
                (msg.sender &&
                  msg.sender.user_id &&
                  msg.sender.user_id.toString() === user?.user_id?.toString());

              return (
                <div
                  key={msg.id}
                  className={`message ${isFromCurrentUser ? 'me' : 'them'} ${msg.error ? 'error' : ''}`}
                >
                  <div className="bubble">{msg.content}</div>
                  <div className="time">{msg.time}</div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <div className="composer-container">
            <div className="composer">
              <textarea
                placeholder="Type a message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
              />
              <button
                className="send-btn"
                onClick={sendMessage}
                disabled={!input.trim() || !selectedConversation}
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="dock-container">
        <div className="dock">
          {[
            { label: 'Home', path: '/home' },
            { label: 'Listing', path: '/listing' },
            { label: 'Consultation', path: '/consultation' },
            { label: 'Chat', path: '/chat' },
          ].map((item) => (
            <button
              key={item.label}
              className="dock-button"
              onClick={() => {
                navigate(item.path);
              }}
            >
              {item.label}
            </button>
          ))}
          <div className="dock-divider"></div>
          <button className="dock-grid-button" onClick={handleGridClick}>
            <div className="grid-container">
              <div className="grid-dot"></div>
              <div className="grid-dot"></div>
              <div className="grid-dot"></div>
              <div className="grid-dot"></div>
            </div>
          </button>
        </div>
      </div>
    </ThemeProvider>
  );
}