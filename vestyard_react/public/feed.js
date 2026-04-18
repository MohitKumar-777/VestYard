// feed.js - Dedicated feed logic (modular)

// ✅ Connect to Socket.IO (your backend)
const socket = io("http://localhost:3001/", {
  withCredentials: true,
});

// ✅ DOM Elements
const postInput = document.getElementById("post");
const attachFileBtn = document.querySelector('.op:nth-child(1)'); // "File"
const attachPhotoBtn = document.querySelector('.op:nth-child(2)'); // "Photo"
const attachVideoBtn = document.querySelector('.op:nth-child(3)'); // "Video"
const sendBtn = document.getElementById("sendit");
const feedContainer = document.querySelector(".mid");

// ✅ Hidden file input
const fileInput = document.createElement("input");
fileInput.type = "file";
fileInput.accept = "image/*,video/*,application/pdf,application/msword,.doc,.docx";
fileInput.style.display = "none";
document.body.appendChild(fileInput);

let selectedFile = null;
let selectedTag = "REIT"; // Default tag

// ✅ Attachment button handlers
attachFileBtn.addEventListener("click", () => {
  fileInput.accept = ".pdf,.doc,.docx,application/msword";
  fileInput.onchange = () => (selectedFile = fileInput.files[0]);
  fileInput.click();
});

attachPhotoBtn.addEventListener("click", () => {
  fileInput.accept = "image/*";
  fileInput.onchange = () => (selectedFile = fileInput.files[0]);
  fileInput.click();
});

attachVideoBtn.addEventListener("click", () => {
  fileInput.accept = "video/*";
  fileInput.onchange = () => (selectedFile = fileInput.files[0]);
  fileInput.click();
});

// ✅ Send Post
sendBtn.addEventListener("click", async () => {
  const content = postInput.value.trim();

  if (!content && !selectedFile) {
    alert("Post must have text or a file");
    return;
  }

  const formData = new FormData();
  if (content) formData.append("content", content);
  if (selectedFile) formData.append("attachments", selectedFile);
  formData.append("tag", selectedTag);

  try {
    const res = await fetch("http://localhost:3001/feed", {
      body: formData,
      credentials: "include",
    });

    if (res.ok) {
      const post = await res.json();
      postInput.value = "";
      selectedFile = null;
      renderPost(post);
    } else {
      const error = await res.json();
      console.error("❌ Post failed:", error);
    }
  } catch (err) {
    console.error("🚨 Network error:", err);
  }
});

// ✅ Load existing posts on page load
async function loadFeed() {
  try {
    const res = await fetch("http://localhost:3001/feed", {
      credentials: "include",
    });
    if (res.ok) {
      const posts = await res.json();
      posts.forEach(renderPost);
    }
  } catch (err) {
    console.error("Failed to load feed:", err);
  }
}

// ✅ Render a post in the feed
// ✅ Render a post in the feed
function renderPost(post) {
  const postEl = document.createElement("div");
  postEl.classList.add("rpost");
  postEl.dataset.postId = post.post_id;

  const createdAt = new Date(post.createdAt).toLocaleDateString();

  let attachmentHTML = "";
  if (post.attachments && post.attachments.length > 0) {
    post.attachments.forEach(att => {
      if (att.type === "image") {
        attachmentHTML += `<img src="${att.url}" alt="attachment" style="max-width:100%;border-radius:8px;margin:10px 0;">`;
      } else if (att.type === "video") {
        attachmentHTML += `<video controls style="max-width:100%;border-radius:8px;"><source src="${att.url}" type="video/mp4"></video>`;
      } else {
        attachmentHTML += `<a href="${att.url}" target="_blank" style="color:#007bff;">📎 ${att.filename}</a><br>`;
      }
    });
  }

  postEl.innerHTML = `
    <div class="postby">
      <div class="ppic"><img src="${post.author.profile_picture || 'ko.png'}" alt="" class="picuser"></div>
      <div class="nn">
        <div class="pname">${post.author.name || 'Unknown'}</div>
        <div class="dname">@${post.author.username || 'user'}</div>
      </div>
    </div>

    <div class="userpost">
      <div class="aboutpost">${post.content || ''}</div>
      ${attachmentHTML}
      <div class="postoptions">
        <div class="op1" id="like-btn-${post.post_id}">
          <img src="push.png" alt="" class="prog">
          <div class="in">0</div>
        </div>
        <div class="op1" id="dislike-btn-${post.post_id}">
          <img src="downarrow.png" alt="" class="prog">
          <div class="in">0</div>
        </div>
        <div class="op1" id="comment-btn-${post.post_id}">
          <img src="cmt.png" alt="" class="prog">
          <div class="in">0</div>
        </div>
        <div class="op1" id="share-btn-${post.post_id}">
          <img src="share.png" alt="" class="prog">
        </div>
        <div class="op1" id="save-btn-${post.post_id}">
          <img src="saved.svg" alt="" class="prog">
          <div class="in">0</div>
        </div>
      </div>
    </div>

    <div style="font-size:0.8em;color:#aaa;margin:5px 0;">${createdAt} • ${post.tag}</div>
  `;

  // Initialize interactions
  setupLikeDislike(postEl, post.post_id);
  setupComment(postEl, post.post_id);
  setupShare(postEl, post.post_id);

  // Insert into DOM
  const firstPost = feedContainer.querySelector(".rpost");
  if (firstPost) {
    feedContainer.insertBefore(postEl, firstPost);
  } else {
    feedContainer.appendChild(postEl);
  }
}

// ✅ Setup Like/Dislike for a post
function setupLikeDislike(postEl, post_id) {
  const likeBtn = postEl.querySelector(`#like-btn-${post_id}`);
  const dislikeBtn = postEl.querySelector(`#dislike-btn-${post_id}`);
  const likeCount = postEl.querySelector(`#like-btn-${post_id} .in`);
  const dislikeCount = postEl.querySelector(`#dislike-btn-${post_id} .in`);

  if (!likeBtn || !dislikeBtn || !likeCount || !dislikeCount) {
    console.error('❌ Like buttons not found for post:', post_id);
    return;
  }

  let userLike = null; // 'LIKE', 'DISLIKE', or null

  // Load initial like counts
  fetch(`http://localhost:3001/feed/${post_id}/like`, {
    credentials: 'include'
  })
    .then(res => {
      if (!res.ok) throw new Error('Failed to load likes');
      return res.json();
    })
    .then(counts => {
      likeCount.textContent = counts.LIKE || 0;
      dislikeCount.textContent = counts.DISLIKE || 0;
    })
    .catch(err => {
      console.error('Failed to load likes:', err);
    });

  // Like handler
  likeBtn.addEventListener('click', () => {
    const type = userLike === 'LIKE' ? null : 'LIKE';
    sendLike(post_id, type, likeCount, dislikeCount);
    userLike = type;
  });

  // Dislike handler
  dislikeBtn.addEventListener('click', () => {
    const type = userLike === 'DISLIKE' ? null : 'DISLIKE';
    sendLike(post_id, type, likeCount, dislikeCount);
    userLike = type;
  });
}

// ✅ Send Like/Dislike
async function sendLike(post_id, type, likeCount, dislikeCount) {
  try {
    const res = await fetch(`http://localhost:3001/feed/${post_id}/like`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type })
    });

    if (res.ok) {
      const counts = await res.json();
      likeCount.textContent = counts.LIKE;
      dislikeCount.textContent = counts.DISLIKE;
    } else {
      console.error('❌ Like failed:', await res.json());
    }
  } catch (err) {
    console.error('🚨 Network error:', err);
  }
}

// ✅ Setup Comment
function setupComment(postEl, post_id) {
  const commentBtn = postEl.querySelector(`#comment-btn-${post_id}`);
  commentBtn?.addEventListener('click', async () => {
    const content = prompt("Enter your comment:");
    if (!content) return;

    const res = await fetch(`http://localhost:3001/feed/${post_id}/comment`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });

    if (res.ok) {
      const { count } = await res.json();
      const commentCount = postEl.querySelector(`#comment-btn-${post_id} .in`);
      commentCount.textContent = count;
    }
  });
}

// ✅ Setup Share
function setupShare(postEl, post_id) {
  const shareBtn = postEl.querySelector(`#share-btn-${post_id}`);
  shareBtn?.addEventListener('click', () => {
    const link = `${window.location.origin}/feed.html?post=${post_id}`;
    navigator.clipboard.writeText(link).then(() => {
      alert("Link copied to clipboard!");
    });
  });
}

// ✅ Real-Time: New Post
socket.on("post:created", (post) => {
  renderPost(post);
});

// ✅ Real-Time: Post Deleted
socket.on("post:deleted", (post_id) => {
  const postEl = document.querySelector(`[data-post-id="${post_id}"]`);
  if (postEl) postEl.remove();
});

// ✅ Real-Time: Update likes
socket.on('post:liked', ({ post_id, likes }) => {
  const postEl = document.querySelector(`[data-post-id="${post_id}"]`);
  if (postEl) {
    const likeCount = postEl.querySelector(`#like-btn-${post_id} .in`);
    const dislikeCount = postEl.querySelector(`#dislike-btn-${post_id} .in`);
    if (likeCount) likeCount.textContent = likes.LIKE;
    if (dislikeCount) dislikeCount.textContent = likes.DISLIKE;
  }
});

// ✅ Real-Time: Update comments
socket.on('post:commented', ({ post_id, count }) => {
  const postEl = document.querySelector(`[data-post-id="${post_id}"]`);
  if (postEl) {
    const commentCount = postEl.querySelector(`#comment-btn-${post_id} .in`);
    if (commentCount) commentCount.textContent = count;
  }
});

// ✅ Load feed on page load
loadFeed();