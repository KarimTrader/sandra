// Ambient droplet field — soft glass glow orbs (radial highlight, heavy blur, not flat circles)
  (function(){
    const field = document.getElementById('dropletField');
    const palette = [
      ['rgba(255,255,255,.5)','rgba(224,68,122,.5)'],
      ['rgba(255,255,255,.4)','rgba(156,26,76,.45)'],
      ['rgba(255,255,255,.45)','rgba(204,156,82,.4)'],
      ['rgba(255,255,255,.4)','rgba(246,169,196,.4)']
    ];
    for(let i=0;i<7;i++){
      const d = document.createElement('div');
      d.className='droplet';
      const size = 160 + Math.random()*260;
      const [hi, lo] = palette[i % palette.length];
      d.style.width = size+'px'; d.style.height = size+'px';
      d.style.left = (Math.random()*100)+'%';
      d.style.top = (Math.random()*100)+'%';
      d.style.background = `radial-gradient(circle at 32% 30%, ${hi}, ${lo} 42%, transparent 72%)`;
      d.style.filter = 'blur(' + (36 + Math.random()*24) + 'px)';
      d.style.opacity = (0.35 + Math.random()*0.25).toFixed(2);
      d.style.animationDelay = (Math.random()*8)+'s';
      d.style.animationDuration = (18+Math.random()*16)+'s';
      field.appendChild(d);
    }
  })();

  // Reveal on scroll (single elements + staggered groups)
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:.15});
  document.querySelectorAll('.reveal, .stagger').forEach(el=>io.observe(el));

  // Navbar scroll state
  const siteHeader = document.getElementById('siteHeader');
  let lastScrollState = false;
  window.addEventListener('scroll', ()=>{
    const scrolled = window.scrollY > 40;
    if(scrolled !== lastScrollState){
      siteHeader.classList.toggle('scrolled', scrolled);
      lastScrollState = scrolled;
    }
  }, { passive:true });

  // Hero parallax — subtle, disabled if reduced motion preferred
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroBg = document.querySelector('.hero-bg');
  if(heroBg && !prefersReducedMotion){
    window.addEventListener('scroll', ()=>{
      const y = window.scrollY;
      if(y < window.innerHeight * 1.2){
        heroBg.style.transform = `translateY(${y * 0.18}px) scale(1.08)`;
      }
    }, { passive:true });
  }

  // Animated stat counters (hero)
  const statEls = document.querySelectorAll('.stat b[data-count]');
  if(statEls.length){
    const statIO = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 1200;
        const start = performance.now();
        function tick(now){
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if(p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        statIO.unobserve(el);
      });
    }, { threshold: .6 });
    statEls.forEach(el => statIO.observe(el));
  }

  // Tilt-on-hover for product & service cards
  if(!prefersReducedMotion){
    document.querySelectorAll('.prod-card, .svc-card').forEach(card=>{
      card.addEventListener('mousemove', (e)=>{
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(1000px) rotateX(${(-py*7).toFixed(2)}deg) rotateY(${(px*7).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', ()=>{
        card.style.transform = '';
      });
    });

    // Magnetic hover for primary CTA buttons
    document.querySelectorAll('.btn-primary').forEach(btn=>{
      btn.addEventListener('mousemove', (e)=>{
        const r = btn.getBoundingClientRect();
        const mx = (e.clientX - r.left) / r.width - 0.5;
        const my = (e.clientY - r.top) / r.height - 0.5;
        btn.style.transform = `translate(${(mx*10).toFixed(1)}px, ${(my*8 - 3).toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', ()=>{ btn.style.transform = ''; });
    });
  }

  // Mobile nav toggle
  const burger = document.getElementById('burger');
  const navUl = document.querySelector('.nav-links ul');
  burger.addEventListener('click', ()=>{
    const open = navUl.classList.toggle('mobile-open');
    burger.classList.toggle('open', open);
  });
  navUl.querySelectorAll('a').forEach(a=>{
    a.addEventListener('click', ()=>{
      navUl.classList.remove('mobile-open');
      burger.classList.remove('open');
    });
  });

  // Service picker (single-select)
  const opts = document.querySelectorAll('.svc-opt');
  let selectedService = null;
  opts.forEach(o=>{
    o.addEventListener('click', ()=>{
      opts.forEach(x=>x.classList.remove('active'));
      o.classList.add('active');
      selectedService = o.dataset.val;
    });
  });

  // Product "Précommander" buttons -> scroll to booking + prefill note
  document.querySelectorAll('[data-service]').forEach(btn=>{
    btn.addEventListener('click', ()=> openBooking(btn));
  });
  function openBooking(el){
    const svc = el.dataset.service;
    document.getElementById('reserver').scrollIntoView({behavior:'smooth'});
    setTimeout(()=>{
      document.getElementById('fNote').value = 'Précommande : ' + svc;
    }, 500);
  }

  function submitBooking(){
    const name = document.getElementById('fName').value.trim();
    const phone = document.getElementById('fPhone').value.trim();
    const date = document.getElementById('fDate').value;
    const time = document.getElementById('fTime').value;
    const note = document.getElementById('fNote').value.trim();

    if(!name || !phone){
      showToast('Merci de renseigner votre nom et votre téléphone 🙏');
      return;
    }

    let msg = `Bonjour Prestige Capillaire by Sandy ✨%0A`;
    msg += `Je souhaite prendre rendez-vous.%0A%0A`;
    msg += `👤 Nom : ${encodeURIComponent(name)}%0A`;
    msg += `📞 Téléphone : ${encodeURIComponent(phone)}%0A`;
    if(selectedService) msg += `💆 Prestation : ${encodeURIComponent(selectedService)}%0A`;
    if(date) msg += `📅 Date souhaitée : ${encodeURIComponent(date)}%0A`;
    if(time) msg += `🕐 Heure souhaitée : ${encodeURIComponent(time)}%0A`;
    if(note) msg += `📝 Message : ${encodeURIComponent(note)}%0A`;

    showToast('✨ Redirection vers WhatsApp…');
    setTimeout(()=>{
      window.open(`https://wa.me/237697731299?text=${msg}`, '_blank');
    }, 700);
  }

  function showToast(text){
    const t = document.getElementById('toast');
    t.textContent = text;
    t.classList.add('show');
    setTimeout(()=> t.classList.remove('show'), 3200);
  }