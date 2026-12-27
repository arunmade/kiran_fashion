// Simple scroll reveal and active nav link highlighting
document.addEventListener('DOMContentLoaded', function() {
  // Scroll reveal with intersection observer
  const sections = document.querySelectorAll('.section');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  sections.forEach(section => {
    observer.observe(section);
  });
  
  // Highlight active nav link based on scroll position
  const navLinks = document.querySelectorAll('nav a');
  
  function setActiveLink() {
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      const isActive = scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight;
      
      navLinks.forEach(link => {
        link.classList.toggle('active', isActive);
      });
    });
  }
  
  window.addEventListener('scroll', setActiveLink);
  setActiveLink(); // Initial check
  
  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});
