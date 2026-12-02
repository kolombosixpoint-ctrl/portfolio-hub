const canvas = document.getElementById('whiteboard');
const ctx = canvas.getContext('2d');
const chatInput = document.getElementById('chatInput');
const sendMessage = document.getElementById('sendMessage');
const messageList = document.querySelector('.message-list');

let drawing = false;
let lastX = 0;
let lastY = 0;

function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

canvas.addEventListener('pointerdown', (event) => {
  drawing = true;
  const point = getCanvasPoint(event);
  lastX = point.x;
  lastY = point.y;
});

canvas.addEventListener('pointermove', (event) => {
  if (!drawing) return;
  const point = getCanvasPoint(event);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1c5ef3';
  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(point.x, point.y);
  ctx.stroke();
  lastX = point.x;
  lastY = point.y;
});

canvas.addEventListener('pointerup', () => {
  drawing = false;
});

canvas.addEventListener('pointerleave', () => {
  drawing = false;
});

sendMessage.addEventListener('click', () => {
  const text = chatInput.value.trim();
  if (!text) return;

  const message = document.createElement('div');
  message.className = 'message outgoing';
  message.innerHTML = `
    <div class="author">Teacher</div>
    <div class="bubble">${text}</div>
  `;

  messageList.appendChild(message);
  chatInput.value = '';
  messageList.scrollTop = messageList.scrollHeight;
});

chatInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    sendMessage.click();
  }
});
