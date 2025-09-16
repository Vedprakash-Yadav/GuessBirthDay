document.addEventListener('DOMContentLoaded', function () {
  const canvas = document.getElementById('scratchCard');
  const ctx = canvas.getContext('2d');
  const scratchResult = document.getElementById('scratch-result');
  const scratchValue = document.getElementById('scratch-value');
  const wheelForm = document.getElementById('wheelForm') || createHiddenScratchForm();

  // Random reward values
  const rewardOptions = [1, 2, 7];
  const reward = rewardOptions[Math.floor(Math.random() * rewardOptions.length)];
  scratchValue.innerText = reward;

  let isDrawing = false;

  // Fill canvas with "scratch" layer
  ctx.fillStyle = '#999';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  canvas.addEventListener('mousedown', () => isDrawing = true);
  canvas.addEventListener('mouseup', () => isDrawing = false);
  canvas.addEventListener('mouseleave', () => isDrawing = false);

  canvas.addEventListener('mousemove', scratch);
  canvas.addEventListener('touchstart', () => isDrawing = true);
  canvas.addEventListener('touchend', () => isDrawing = false);
  canvas.addEventListener('touchmove', scratchTouch);

  function scratch(e) {
    if (!isDrawing) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    clearCircle(x, y);
    checkReveal();
  }

  function scratchTouch(e) {
    if (!isDrawing || e.touches.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    clearCircle(x, y);
    checkReveal();
  }

  function clearCircle(x, y) {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, 2 * Math.PI);
    ctx.fill();
  }

  function checkReveal() {
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;

    for (let i = 0; i < pixels.data.length; i += 4) {
      if (pixels.data[i + 3] < 128) cleared++; // alpha channel
    }

    const percentCleared = cleared / (canvas.width * canvas.height) * 100;
    if (percentCleared > 50) {
      showResult();
    }
  }

  function showResult() {
    canvas.style.pointerEvents = 'none';
    scratchResult.classList.remove('hidden');

    // Delay submit to show result for 2 seconds
    setTimeout(() => {
      document.getElementById('scratchAttempts').value = reward;
      wheelForm.submit();
    }, 2000);
  }

  function createHiddenScratchForm() {
    const form = document.createElement('form');
    form.id = 'wheelForm';
    form.method = 'POST';
    form.action = window.location.href;

    const modeInput = document.createElement('input');
    modeInput.type = 'hidden';
    modeInput.name = 'mode';
    modeInput.value = 'scratch';

    const attemptsInput = document.createElement('input');
    attemptsInput.type = 'hidden';
    attemptsInput.name = 'attempts';
    attemptsInput.id = 'scratchAttempts';

    form.appendChild(modeInput);
    form.appendChild(attemptsInput);
    document.body.appendChild(form);
    return form;
  }
});
