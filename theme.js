// 어두운 화면이 기본. 단추로 밝은 화면을 고르면 다음 방문에도 기억한다
{
  const root = document.documentElement;
  let saved;
  try { saved = localStorage.getItem('theme'); } catch {}
  if (saved === 'light') root.dataset.theme = 'light';
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme');
    const label = () => button.setAttribute('aria-label', root.dataset.theme ? '어두운 화면으로 바꾸기' : '밝은 화면으로 바꾸기');
    label();
    button.addEventListener('click', () => {
      if (root.dataset.theme) delete root.dataset.theme; else root.dataset.theme = 'light';
      try { localStorage.setItem('theme', root.dataset.theme || 'dark'); } catch {}
      label();
    });
  });
}
