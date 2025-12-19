// Client-side app script for Settings and Chat pages.
(function(){
  // Utilities
  const $ = sel => document.querySelector(sel)
  const $$ = sel => Array.from(document.querySelectorAll(sel))

  // Simple toast helper (non-blocking)
  function showToast(msg, duration = 2000){
    try{
      const t = document.createElement('div')
      t.className = 'site-toast'
      t.textContent = msg
      document.body.appendChild(t)
      // allow styles to apply then show
      requestAnimationFrame(()=> t.classList.add('visible'))
      setTimeout(()=>{
        t.classList.remove('visible')
        t.addEventListener('transitionend', ()=> t.remove(), { once: true })
      }, duration)
    }catch(e){ console.warn('Toast failed', e) }
  }

  // Settings page logic
  function initSettings(){
    const form = document.getElementById('settingsForm')
    if(!form) return
    const avatarFile = $('#avatarFile')
    const avatarBtn = $('#avatarBtn')
    const avatarPreview = $('#avatarPreview') // legacy, may not exist
    const displayName = $('#displayName')
    const email = $('#settingsEmail')
    const theme = $('#themeSelect')
    const saveBtn = $('#saveSettings')
    const personality = $('#personality')
    const about = $('#about')
    const hobbies = $('#hobbies')
    const likes = $('#likes')
    const currentPassword = $('#currentPassword')
    const newPassword = $('#newPassword')
    const confirmPassword = $('#confirmPassword')
    const changePassword = $('#changePassword')

    // load saved profile (shared)
    const saved = JSON.parse(localStorage.getItem('profile')||'{}')
    if(saved.name) displayName.value = saved.name
    if(saved.email) email.value = saved.email || ''
    if(saved.avatar){
      // create inline preview inside avatar circle
      const btn = document.getElementById('avatarBtn')
      if(btn){ btn.style.backgroundImage = `url(${saved.avatar})`; btn.querySelector('.plus')?.classList.add('hidden') }
    }
    if(saved.theme) document.documentElement.dataset.theme = saved.theme, theme.value = saved.theme
    // live preview when the theme select changes
    if(theme){
      theme.addEventListener('change', ()=>{
        document.documentElement.dataset.theme = theme.value
      })
    }
    if(saved.personality) personality.value = saved.personality
    if(saved.about) about.value = saved.about
    if(saved.hobbies) hobbies.value = saved.hobbies
    if(saved.likes) likes.value = saved.likes

    // avatar circle click -> open hidden file input
    if(avatarBtn && avatarFile){
      avatarBtn.addEventListener('click', ()=> avatarFile.click())
      avatarFile.addEventListener('change', e=>{
        const f = e.target.files && e.target.files[0]
        if(!f) return
        const reader = new FileReader()
        reader.onload = ()=>{
          const btn = document.getElementById('avatarBtn')
          if(btn){ btn.style.backgroundImage = `url(${reader.result})`; btn.querySelector('.plus')?.classList.add('hidden') }
          saved.avatar = reader.result
        }
        reader.readAsDataURL(f)
      })
    }

    // Save profile details
    saveBtn.addEventListener('click', ()=>{
      const profile = JSON.parse(localStorage.getItem('profile')||'{}')
      profile.name = displayName.value || ''
      profile.email = email.value || profile.email || ''
      profile.theme = theme.value || 'default'
      profile.avatar = saved.avatar || profile.avatar || ''
      profile.personality = personality.value || ''
      profile.about = about.value || ''
      profile.hobbies = hobbies.value || ''
      profile.likes = likes.value || ''
      localStorage.setItem('profile', JSON.stringify(profile))
      document.documentElement.dataset.theme = profile.theme
      saveBtn.textContent = 'Saved ✔'
      // update then redirect to profile page so the user sees their updated profile
      setTimeout(()=>{
        saveBtn.textContent = 'Save profile'
        // if we're on the pages folder, redirect relative to it
        const base = window.location.pathname.includes('/pages/') ? '' : ''
        // redirect to pages/profile.html
        window.location.href = 'profile.html'
      }, 900)
    })

    // Change password handling
    changePassword && changePassword.addEventListener('click', ()=>{
      const profile = JSON.parse(localStorage.getItem('profile')||'{}')
      const stored = profile.password || null
      // If a stored password exists, require current password
      if(stored && (!currentPassword.value || currentPassword.value !== stored)){
        alert('Current password is incorrect')
        return
      }
      if(!newPassword.value){ alert('Enter a new password'); return }
      if(newPassword.value !== confirmPassword.value){ alert('Passwords do not match'); return }
      profile.password = newPassword.value
      localStorage.setItem('profile', JSON.stringify(profile))
      alert('Password updated — use this to sign in')
      currentPassword.value = ''
      newPassword.value = ''
      confirmPassword.value = ''
    })
  }

  // Chat page logic
  function initChat(){
    const convList = $('#conversations')
    const newConvBtn = $('#newConvBtn')
    const messagesEl = $('#messages')
    const chatTitle = document.querySelector('.chat-title')
    const chatInput = $('#chatInput')
    const sendBtn = $('#sendBtn')

    if(!convList) return

    let conversations = JSON.parse(localStorage.getItem('conversations')||'[]')
    let currentId = localStorage.getItem('currentConv') || null

    function saveConvs(){ localStorage.setItem('conversations', JSON.stringify(conversations)) }

    function renderConversations(){
      convList.innerHTML = ''
      conversations.forEach(c=>{
        const li = document.createElement('li')
        li.className = 'conv-item'
        li.textContent = c.name
        li.dataset.id = c.id
        if(c.id === currentId) li.classList.add('active')
        li.addEventListener('click', ()=>{ openConversation(c.id) })
        convList.appendChild(li)
      })
    }

    function openConversation(id){
      currentId = id
      localStorage.setItem('currentConv', id)
      const conv = conversations.find(x=>x.id===id)
      chatTitle.textContent = conv ? conv.name : 'Conversation'
      renderConversations()
      renderMessages()
    }

    function renderMessages(){
      messagesEl.innerHTML = ''
      if(!currentId) return
      const conv = conversations.find(x=>x.id===currentId)
      (conv.messages||[]).forEach(m=>{
        const div = document.createElement('div')
        div.className = 'msg '+(m.from==='me'?'me':'them')
        div.innerHTML = `<div class="bubble">${escapeHtml(m.text)}</div>`
        messagesEl.appendChild(div)
      })
      messagesEl.scrollTop = messagesEl.scrollHeight
    }

    function sendMessage(text){
      if(!currentId || !text.trim()) return
      const conv = conversations.find(x=>x.id===currentId)
      conv.messages = conv.messages || []
      conv.messages.push({ from:'me', text })
      saveConvs()
      renderMessages()
      animateHeart(messagesEl)
      // simple bot reply for feel
      setTimeout(()=>{
        conv.messages.push({ from:'them', text: `💌 ${text.split(' ').slice(0,6).join(' ')}...` })
        saveConvs(); renderMessages()
      }, 800)
    }

    newConvBtn.addEventListener('click', ()=>{
      const name = prompt('Name for the new conversation (e.g., "Ava")') || ('Friend '+(conversations.length+1))
      const id = 'c_'+Date.now()
      conversations.unshift({ id, name, messages: [] })
      saveConvs(); renderConversations(); openConversation(id)
    })

    sendBtn.addEventListener('click', ()=>{ sendMessage(chatInput.value); chatInput.value=''; chatInput.focus(); })
    chatInput.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); sendBtn.click(); } })

    function animateHeart(parent){
      const heart = document.createElement('span')
      heart.className = 'send-heart'
      heart.textContent = '❤'
      parent.appendChild(heart)
      setTimeout(()=> heart.remove(), 900)
    }

    function escapeHtml(s){ return (s+'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]) }

    // initialize
    if(conversations.length===0){ conversations = [{ id:'c_welcome', name:'Welcome', messages:[{from:'them', text:'Hi there! Say hello to start a conversation 💕'}]}]; saveConvs(); }
    renderConversations()
    if(!currentId) openConversation(conversations[0].id)
  }

  // Auth: sign-up and login wiring
  function initAuth(){
    // sign-up
    const signForm = document.querySelector('form[action][method="post"][novalidate]')
    // Better detect by unique ids on pages
    const signSubmit = document.querySelector('#signupName') ? document.querySelector('#signupName').closest('form') : null
    const loginForm = document.querySelector('#signupEmail') && document.getElementById('signupPassword') && document.querySelector('#signupEmail').closest('form')

    // handle signupForm if present
    const signFormEl = document.getElementById('signupForm')
    if(signFormEl){
      signFormEl.addEventListener('submit', e=>{
        e.preventDefault()
        const name = document.getElementById('signupName').value
        const email = document.getElementById('signupEmail').value
        const password = document.getElementById('signupPassword').value
        if(!email || !password){ alert('Enter email and password'); return }
        const profile = JSON.parse(localStorage.getItem('profile')||'{}')
        profile.name = name
        profile.email = email
        profile.password = password
        localStorage.setItem('profile', JSON.stringify(profile))
        localStorage.setItem('currentUser', email)
        alert('Account created — redirected to home')
        window.location.href = '../index.html'
      })
    }

    // handle loginForm if present
    const loginFormEl = document.getElementById('loginForm')
    if(loginFormEl){
      loginFormEl.addEventListener('submit', e=>{
        e.preventDefault()
        const email = document.getElementById('signupEmail').value
        const password = document.getElementById('signupPassword').value
        const profile = JSON.parse(localStorage.getItem('profile')||'{}')
        if(profile.email === email && profile.password === password){
          localStorage.setItem('currentUser', email)
          alert('Signed in — redirecting')
          window.location.href = '../index.html'
        } else { alert('Invalid credentials') }
      })
    }
  }

  // Run initializers on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', ()=>{
    // load site config (served file) so default model is available to all clients
    fetch('/config/site-config.json').then(r=> r.json()).then(cfg=>{
      window.SITE_CONFIG = cfg || {}
      window.DEFAULT_MODEL = cfg && cfg.defaultModel ? cfg.defaultModel : null
    }).catch(()=>{
      window.SITE_CONFIG = {}
      window.DEFAULT_MODEL = null
    }).finally(()=>{
      // Apply theme precedence: localStorage.siteTheme -> site config -> profile saved theme
      try{
        const localSite = localStorage.getItem('siteTheme')
        if(localSite){ document.documentElement.dataset.theme = localSite }
        else if(window.SITE_CONFIG && window.SITE_CONFIG.theme){ document.documentElement.dataset.theme = window.SITE_CONFIG.theme }
        else {
          try{
            const profile = JSON.parse(localStorage.getItem('profile')||'{}')
            if(profile && profile.theme) document.documentElement.dataset.theme = profile.theme
          }catch(e){}
        }
      }catch(e){}

      initSettings()
      initChat()
      initAuth()
      initProfile()
      populateHomeUser()
      updateAuthVisibility()
      initSignOut()
      // populate admin display and wire admin controls if present
      const el = document.getElementById('currentDefaultModel')
      if(el) el.textContent = window.DEFAULT_MODEL || 'none'
      const themeSelect = document.getElementById('adminThemeSelect')
      const applyBtn = document.getElementById('adminSaveThemeBtn')
      const persistBtn = document.getElementById('adminPersistThemeBtn')
      const msg = document.getElementById('adminThemeMsg')
      if(themeSelect){
        // set to current site config
        themeSelect.value = (window.SITE_CONFIG && window.SITE_CONFIG.theme) || 'default'
        applyBtn && applyBtn.addEventListener('click', ()=>{
          const v = themeSelect.value
          document.documentElement.dataset.theme = v
          localStorage.setItem('siteTheme', v)
          showToast('Theme applied for this browser')
          if(msg) msg.textContent = 'Theme applied locally. Use "Persist to config" to update site default (requires repo change).'
        })
        persistBtn && persistBtn.addEventListener('click', ()=>{
          // We cannot write to server from static client; show instructions
          showToast('To persist, update /config/site-config.json on the server')
          if(msg) msg.textContent = 'To persist for all visitors, update /config/site-config.json on the server or commit the change to the repo.'
        })
        // Reset theme button
        const resetBtn = document.getElementById('adminResetThemeBtn')
        if(resetBtn){
          resetBtn.addEventListener('click', ()=>{
            try{ localStorage.removeItem('siteTheme') }catch(e){}
            document.documentElement.dataset.theme = 'default'
            showToast('Theme reset to default')
            if(msg) msg.textContent = 'Theme cleared locally. Reload the page if needed.'
          })
        }
      }
    })
  })

  // Hide or show nav links for auth depending on signed-in state
  function updateAuthVisibility(){
    const currentUser = localStorage.getItem('currentUser')
    const navLogin = document.getElementById('nav-login')
    const navSignup = document.getElementById('nav-signup')
    try{
      if(currentUser){ if(navLogin) navLogin.style.display = 'none'; if(navSignup) navSignup.style.display = 'none' }
      else { if(navLogin) navLogin.style.display = ''; if(navSignup) navSignup.style.display = '' }
    }catch(e){}
  }

  // Sign out button handler (usable on profile or other pages)
  function initSignOut(){
    const btn = document.getElementById('signOutBtn')
    if(!btn) return
    btn.addEventListener('click', e=>{
      e.preventDefault()
      localStorage.removeItem('currentUser')
      // optional: keep profile but remove signed-in flag
      showToast('Signed out')
      // update header/menu
      populateHomeUser()
      updateAuthVisibility()
      // If we're on profile page, don't redirect — show login prompt instead
      if(window.location.pathname.includes('profile.html')){
        showProfileLoginPrompt()
        return
      }
      // else redirect to home
      window.location.href = window.location.pathname.includes('/pages/') ? '../index.html' : 'index.html'
    })
  }

  // Populate profile page (if present)
  function initProfile(){
    const nameEl = document.getElementById('profileName')
    const card = document.querySelector('.profile-card')
    if(!nameEl || !card) return

    const currentUser = localStorage.getItem('currentUser')
    // If not signed in, show a login prompt instead of profile details
    if(!currentUser){
      showProfileLoginPrompt()
      return
    }

    const profile = JSON.parse(localStorage.getItem('profile')||'{}')
    // If signed in but no profile exists (no name/email), direct to settings to create one
    if(!profile || !profile.email || !profile.name){
      // ensure settings email is prefilled from currentUser
      try{
        const profileObj = JSON.parse(localStorage.getItem('profile')||'{}')
        profileObj.email = currentUser
        localStorage.setItem('profile', JSON.stringify(profileObj))
      }catch(e){}
      // If we're already in pages folder, settings.html is relative
      const settingsPath = window.location.pathname.includes('/pages/') ? 'settings.html' : 'pages/settings.html'
      window.location.href = settingsPath
      return
    }

    document.getElementById('profileName').textContent = profile.name || 'Your name'
    document.getElementById('profileEmail').textContent = profile.email || ''
    const avatarEl = document.getElementById('profileAvatar')
    if(avatarEl && profile.avatar) avatarEl.style.backgroundImage = `url(${profile.avatar})`, avatarEl.querySelector('.plus')?.classList?.add('hidden')
    document.getElementById('profileAbout').textContent = profile.about || '—'
    document.getElementById('profilePersonality').textContent = profile.personality || '—'
    document.getElementById('profileHobbies').textContent = profile.hobbies || '—'
    document.getElementById('profileLikes').textContent = profile.likes || '—'
    // Populate stats: conversations, messages, matches
    try{
      const convs = JSON.parse(localStorage.getItem('conversations')||'[]')
      const convCount = convs.length
      const msgCount = convs.reduce((s,c)=> s + (c.messages? c.messages.length:0), 0)
      const matches = JSON.parse(localStorage.getItem('matches')||'[]')
      const matchCount = matches.length
      const elConvs = document.getElementById('statConvs')
      const elMsgs = document.getElementById('statMsgs')
      const elMatches = document.getElementById('statMatches')
      if(elConvs) elConvs.textContent = convCount
      if(elMsgs) elMsgs.textContent = msgCount
      if(elMatches) elMatches.textContent = matchCount
    }catch(e){ /* ignore */ }
  }

  // Replace profile card content with a login prompt
  function showProfileLoginPrompt(){
    const card = document.querySelector('.profile-card')
    if(!card) return
    // fade out existing card content, swap HTML, then fade in
    card.classList.add('fade-out')
    setTimeout(()=>{
      card.innerHTML = `
        <div style="padding:28px;text-align:center">
          <h2>Please sign in to view this profile</h2>
          <p style="color:#6b7280">You must be signed in to see profile details.</p>
          <div style="display:flex;gap:12px;justify-content:center;margin-top:18px">
            <a class="btn" href="/pages/login.html">Sign In</a>
            <a class="btn" href="/pages/sign.html">Create Account</a>
          </div>
        </div>
      `
      // reveal
      requestAnimationFrame(()=>{
        card.classList.remove('fade-out')
        card.classList.add('fade-in')
        // cleanup after animation
        setTimeout(()=> card.classList.remove('fade-in'), 420)
      })
      // update header and nav visibility
      populateHomeUser()
      updateAuthVisibility()
    }, 220)
  }

  // Populate small home/header user area with name + avatar when signed in
  function populateHomeUser(){
    const container = document.getElementById('homeUser')
    if(!container) return
    container.innerHTML = ''
    const currentUser = localStorage.getItem('currentUser')
    const profile = JSON.parse(localStorage.getItem('profile')||'{}')
    // If user is signed in show avatar + name linking to profile
    if(currentUser && profile.email === currentUser){
      const a = document.createElement('a')
      a.href = '/pages/profile.html'
      a.style.display = 'flex'
      a.style.alignItems = 'center'
      a.style.gap = '8px'
      a.style.textDecoration = 'none'
      a.style.color = 'inherit'

      const avatar = document.createElement('div')
      avatar.id = 'homeAvatar'
      avatar.style.width = '40px'
      avatar.style.height = '40px'
      avatar.style.borderRadius = '50%'
      avatar.style.backgroundSize = 'cover'
      avatar.style.backgroundPosition = 'center'
      avatar.style.backgroundColor = '#eee'
      if(profile.avatar) avatar.style.backgroundImage = `url(${profile.avatar})`

      const span = document.createElement('span')
      span.id = 'homeName'
      span.style.fontWeight = '600'
      span.textContent = profile.name || currentUser

      a.appendChild(avatar)
      a.appendChild(span)
      container.appendChild(a)
      return
    }

    // Not signed in: show Account button and small popup menu linking to Login/Sign Up
    container.style.position = 'relative'
    const btn = document.createElement('button')
    btn.id = 'acctBtn'
    btn.textContent = 'Account'
    btn.className = 'btn'
    btn.style.padding = '6px 10px'
    btn.style.fontSize = '14px'
    btn.setAttribute('aria-haspopup','true')

    const menu = document.createElement('div')
    menu.className = 'acct-menu'
    menu.style.display = 'none'
    menu.style.position = 'absolute'
    menu.style.right = '0'
    menu.style.top = '46px'
    menu.style.minWidth = '160px'
    menu.style.background = 'var(--card-bg, #fff)'
    menu.style.boxShadow = '0 6px 18px rgba(0,0,0,0.12)'
    menu.style.borderRadius = '8px'
    menu.style.padding = '8px'
    menu.style.zIndex = '60'

    // Use absolute paths so links work from any page
    menu.innerHTML = `<a href="/pages/login.html" style="display:block;padding:8px 6px;border-radius:6px;text-decoration:none;color:inherit">Sign In</a><a href="/pages/sign.html" style="display:block;padding:8px 6px;border-radius:6px;text-decoration:none;color:inherit">Create Account</a>`

    btn.addEventListener('click', e=>{
      e.stopPropagation()
      menu.style.display = menu.style.display === 'block' ? 'none' : 'block'
    })

    // close when clicking outside
    document.addEventListener('click', ()=>{ menu.style.display = 'none' })

    container.appendChild(btn)
    container.appendChild(menu)
  }

})();
