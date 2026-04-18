import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ThemeProvider } from '../components/ThemeContext';
import './Home.css';
import ThemeSwitch from '../components/ThemeSwitch';
import { AuthContext } from '../../AuthContext';
import { feedAPI } from '../../services/api';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [currentDashboard, setCurrentDashboard] = useState('op');
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [error, setError] = useState(null);
  const [postContent, setPostContent] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedTag, setSelectedTag] = useState('REIT');

  // Add home-page class to body
  useEffect(() => {
    document.body.classList.add('home-page');
    return () => {
      document.body.classList.remove('home-page');
    };
  }, []);

  const handleGridClick = () => {
    console.log('Grid button clicked, current dashboard:', currentDashboard);
    if (currentDashboard === 'op') {
      setCurrentDashboard('in');
      console.log('Navigating to dashboard-in');
      navigate('/dashboard-in');
    } else {
      setCurrentDashboard('op');
      console.log('Navigating to dashboard-op');
      navigate('/dashboard-op');
    }
  };

  // Fetch posts using feedAPI
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoadingPosts(true);
        const data = await feedAPI.getPosts();
        setPosts(data);
      } catch (error) {
        console.error("Error fetching posts:", error);
        setError('Failed to fetch posts. Please try again.');
      } finally {
        setLoadingPosts(false);
      }
    };
    fetchPosts();
  }, []);

  const handlePost = async () => {
    if (!postContent.trim() && !selectedFile && !selectedPhoto && !selectedVideo) {
      alert('Post cannot be empty.');
      return;
    }
    if (!user) {
      alert('You must be logged in to post.');
      return;
    }
    setError(null);

    // Prepare attachments array for api.js
    const attachments = [];
    if (selectedFile) attachments.push(selectedFile);
    if (selectedPhoto) attachments.push(selectedPhoto);
    if (selectedVideo) attachments.push(selectedVideo);

    const postData = {
      content: postContent.trim(),
      tag: selectedTag,
      attachments
    };

    try {
      const newPost = await feedAPI.createPost(postData);
      // New post won't have the computed fields like isLiked by default unless backend returns them
      // Assuming backend create returns the raw post. We might need to augment it.
      // Ideally backend create should also return the shaped object.
      // For now, let's assume standard structure + defaults
      const formattedPost = {
        ...newPost,
        likes: 0,
        dislikes: 0,
        isLiked: false,
        comments: 0
      };

      setPosts((prevPosts) => [formattedPost, ...prevPosts]);
      setPostContent('');
      setSelectedFile(null);
      setSelectedPhoto(null);
      setSelectedVideo(null);
      setSelectedTag('REIT');
    } catch (error) {
      console.error("Error creating post:", error);
      setError(`Failed to create post: ${error.message || 'Unknown error'}`);
    }
  };

  const handleLike = async (postId, currentIsLiked) => {
    if (!user) {
      alert('You must be logged in to like a post.');
      return;
    }
    try {
      // Optimistic update
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.post_id === postId
            ? {
              ...post,
              isLiked: !currentIsLiked,
              likes: currentIsLiked ? post.likes - 1 : post.likes + 1
            }
            : post
        )
      );

      const type = currentIsLiked ? null : "LIKE";
      const counts = await feedAPI.toggleLike(postId, type);

      // Re-sync with server response to be sure
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.post_id === postId
            ? { ...post, likes: counts.LIKE } // Update with actual count from server
            : post
        )
      );
    } catch (error) {
      console.error("Error liking post:", error);
      // Revert optimistic update on error
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.post_id === postId
            ? {
              ...post,
              isLiked: currentIsLiked,
              likes: currentIsLiked ? post.likes + 1 : post.likes - 1
            }
            : post
        )
      );
      setError('Failed to like post.');
    }
  };

  const handleComment = (postId) => {
    console.log(`Commenting on post ${postId}`);
  };

  const handleShare = async (postId) => {
    const postUrl = `${window.location.origin}/post/${postId}`;
    try {
      await navigator.clipboard.writeText(postUrl);
      alert('Post link copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy: ', err);
      alert('Failed to copy link.');
    }
  };

  const handleFileSelect = (e) => {
    console.log('File selected:', e.target.files[0].name);
    setSelectedFile(e.target.files[0]);
    setSelectedPhoto(null);
    setSelectedVideo(null);
  };

  const handlePhotoSelect = (e) => {
    console.log('Photo selected:', e.target.files[0].name);
    setSelectedPhoto(e.target.files[0]);
    setSelectedFile(null);
    setSelectedVideo(null);
  };

  const handleVideoSelect = (e) => {
    console.log('Video selected:', e.target.files[0].name);
    setSelectedVideo(e.target.files[0]);
    setSelectedFile(null);
    setSelectedPhoto(null);
  };

  console.log('Home Render:', { loadingPosts, error, postsLength: posts.length });

  return (
    <ThemeProvider>
      <div className="home-container">
        <header className="home-header">
          <div className="logo">Vestyard</div>
          <nav>
            <a href="#about">About</a>
            <a href="#contact">Contact Us</a>
          </nav>
          <div className="theme-switch-container">
            <ThemeSwitch />
          </div>
        </header>
        <div className="main-content">
          <div className="sidebar">
            <div className="profile-avatar"></div>
            <h2>{user?.name || 'Guest'}</h2>
            <p className="handle">@{user?.email.split('@')[0] || 'guest'}</p>
            <div className="stats">
              <div className="stat">
                <span className="number">2300</span>
                <span className="label">Followers</span>
              </div>
              <div className="stat">
                <span className="number">2300</span>
                <span className="label">Following</span>
              </div>
              <div className="stat">
                <span className="number">2300</span>
                <span className="label">Posts</span>
              </div>
            </div>
            <button className="edit-profile-btn">Edit Profile</button>
          </div>
          <div className="feed">
            <div className="post-composer">
              <div className="avatar-placeholder"></div>
              <div className="composer-content">
                <textarea
                  placeholder="What is on your mind today?"
                  rows="3"
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                ></textarea>
                <div className="composer-actions">
                  <select value={selectedTag} onChange={(e) => setSelectedTag(e.target.value)} className="tag-select">
                    <option value="REIT">REIT</option>
                    <option value="SSB">SSB</option>
                  </select>
                  <input type="file" id="file-upload" style={{ display: 'none' }} onChange={handleFileSelect} />
                  <button className="file-btn" onClick={() => document.getElementById('file-upload').click()}>File</button>
                  <input type="file" id="video-upload" accept="video/*" style={{ display: 'none' }} onChange={handleVideoSelect} />
                  <button className="video-btn" onClick={() => document.getElementById('video-upload').click()}>Video</button>
                  <input type="file" id="photo-upload" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoSelect} />
                  <button className="attach-btn" onClick={() => document.getElementById('photo-upload').click()}>Image</button>
                  <button className="post-btn" onClick={handlePost}>Post</button>
                </div>
                {(selectedFile || selectedPhoto || selectedVideo) && (
                  <div className="selected-media-preview">
                    {selectedFile && <p>Selected File: {selectedFile.name}</p>}
                    {selectedPhoto && <p>Selected Photo: {selectedPhoto.name}</p>}
                    {selectedVideo && <p>Selected Video: {selectedVideo.name}</p>}
                  </div>
                )}
              </div>
            </div>
            {loadingPosts && <p>Loading posts...</p>}
            {error && <p className="error-message">{error}</p>}
            <div className="postbg">
              {posts.map(post => (
                <div key={post.post_id} className="post">
                  <div className="post-content-box">
                    <div className="post-header">
                      <img src={post.author.profile_picture || "https://via.placeholder.com/40"} alt="Profile" className="avatar-placeholder" />
                      <div className="user-info">
                        <div className="username">{post.author.name || 'Anonymous'}</div>
                        <div className="handle">@{post.author.email.split('@')[0]}</div>
                        <div className="timestamp">{new Date(post.createdAt).toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="post-content">
                      {post.content}
                      {post.attachments && post.attachments.length > 0 && (
                        <div className="post-attachments">
                          {post.attachments.map((attachment, index) => (
                            <div key={index} className="attachment-item">
                              {attachment.type === 'image' && <img src={attachment.url} alt={attachment.filename} style={{ maxWidth: '100%', height: 'auto' }} />}
                              {attachment.type === 'video' && <video src={attachment.url} controls style={{ maxWidth: '100%', height: 'auto' }} />}
                              {attachment.type === 'raw' && <a href={attachment.url} target="_blank" rel="noopener noreferrer">{attachment.filename}</a>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="post-actions-box">
                    <div className="action-item" onClick={() => handleLike(post.post_id, post.isLiked)}>
                      <span className={`action-icon ${post.isLiked ? 'liked' : ''}`}>👍</span>
                      <span>{post.likes}</span>
                    </div>
                    <div className="action-item" onClick={() => handleComment(post.post_id)}>
                      <span className="action-icon">💬</span>
                      <span>{post.comments}</span>
                    </div>
                    <div className="action-item" onClick={() => handleShare(post.post_id)}>
                      <span className="action-icon">✈️</span>
                      <span>{post.shares}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="right-sidebar">
            <h3>Latest News</h3>
          </div>
          <div className="dock-container">
            <div className="dock">
              {[
                { label: 'Home', path: '/home' },
                { label: 'Listing', path: '/listing' },
                { label: 'Consultation', path: '/consultation' },
                { label: 'Chat', path: '/chat' }
              ].map((item) => (
                <button
                  key={item.label}
                  className="dock-button"
                  onClick={() => {
                    console.log('Dock button clicked:', item.label, 'navigating to:', item.path);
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
        </div>
      </div>
    </ThemeProvider>
  );
};

export default Home;