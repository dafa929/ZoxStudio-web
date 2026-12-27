(() => {
  const cfg = window.ZOX_CONFIG || {};
  const root = document.getElementById('publicReleases');
  const adminRoot = document.getElementById('adminReleaseFeed');
  const isConfigured = cfg.githubOwner && cfg.githubRepo &&
    cfg.githubOwner !== 'GITHUB_USERNAME' && cfg.githubRepo !== 'REPOSITORY_NAME';
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));
  const dateText = value => {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('id-ID',{year:'numeric',month:'short',day:'numeric'});
  };
  function empty(target, message) {
    if (target) target.innerHTML = `<div class="release-empty">${esc(message)}</div>`;
  }
  function renderRelease(release) {
    const assets = (release.assets || []).map(asset => {
      const filename = esc(asset.name);
      const size = (asset.size / 1048576).toFixed(1) + ' MB';
      return `<a class="release-download" href="${esc(asset.browser_download_url)}" target="_blank" rel="noopener">${filename} <small>${size}</small> ↗</a>`;
    }).join('');
    const body = esc((release.body || 'Tidak ada catatan rilis.').trim());
    const tag = esc(release.tag_name || release.name || 'Release');
    const title = esc(release.name || release.tag_name || 'Untitled release');
    return `<article class="release-card">
      <div class="release-meta"><span>${tag}</span><span>${dateText(release.published_at || release.created_at)}</span>${release.prerelease?'<span class="release-prerelease">PRE-RELEASE</span>':''}</div>
      <h3>${title}</h3><p class="release-notes">${body.replace(/\r?\n/g,'<br>')}</p>
      <div class="release-assets">${assets || '<span class="release-no-assets">Belum ada file unduhan pada rilis ini.</span>'}</div>
      <a class="release-page" href="${esc(release.html_url)}" target="_blank" rel="noopener">Detail rilis di GitHub ↗</a>
    </article>`;
  }
  async function loadReleases() {
    const targets = [root, adminRoot].filter(Boolean);
    if (!targets.length) return;
    if (!isConfigured) {
      targets.forEach(t => empty(t, 'Feed belum dihubungkan. Atur githubOwner dan githubRepo di config.js.'));
      return;
    }
    targets.forEach(t => empty(t, 'Memuat update terbaru...'));
    const url = `https://api.github.com/repos/${encodeURIComponent(cfg.githubOwner)}/${encodeURIComponent(cfg.githubRepo)}/releases?per_page=${Math.min(Math.max(Number(cfg.releasesPerPage)||12,1),100)}`;
    try {
      const response = await fetch(url, {headers:{'Accept':'application/vnd.github+json'}});
      if (!response.ok) throw new Error(response.status === 404 ? 'Repository tidak ditemukan atau belum public.' : `GitHub API error (${response.status}).`);
      const releases = await response.json();
      if (!Array.isArray(releases) || !releases.length) {
        targets.forEach(t => empty(t, 'Belum ada rilis publik. Terbitkan rilis pertama melalui GitHub Releases.'));
        return;
      }
      const html = releases.map(renderRelease).join('');
      targets.forEach(t => t.innerHTML = html);
      document.querySelectorAll('[data-release-updated]').forEach(el => el.textContent = 'Terakhir diperiksa: ' + new Date().toLocaleTimeString('id-ID'));
    } catch (error) {
      targets.forEach(t => empty(t, `Tidak dapat memuat update: ${error.message} Coba lagi nanti.`));
    }
  }
  window.ZoxReleaseFeed = { refresh: loadReleases };
  document.addEventListener('DOMContentLoaded', () => {
    loadReleases();
    const interval = Math.max(Number(cfg.refreshIntervalMs)||300000,60000);
    setInterval(loadReleases, interval);
    document.querySelectorAll('[data-refresh-releases]').forEach(btn => btn.addEventListener('click', loadReleases));
  });
})();
