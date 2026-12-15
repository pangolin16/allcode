(function () {
  if (document.querySelector('nav.navbar')) {
    return;
  }

  const navSrc = document.currentScript.src;
  const navBase = navSrc.substring(0, navSrc.lastIndexOf('/') + 1);
  const pageBase = location.href.substring(0, location.href.lastIndexOf('/') + 1);
  const p = navBase === pageBase ? '' : '../';

  const style = document.createElement('style');
  style.textContent = `
    .auth-btn {
      background: none;
      border: none;
      cursor: pointer;
      padding: 10px 15px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 500;
      color: var(--dark-color, #333);
      border-radius: 5px;
      font-family: inherit;
      font-size: inherit;
      transition: color 0.3s, background 0.3s;
    }
    .auth-btn:hover {
      color: var(--primary-color, #4891ff);
      background: rgba(72, 145, 255, 0.05);
    }
    .auth-avatar {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      object-fit: cover;
    }
    .auth-name {
      font-size: 0.9em;
    }
    .navbar {
      position: sticky;
      top: 0;
      z-index: 999;
      padding: 15px 20px;
      background: #fff;
    }
    .navbar .container {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 1100px;
      margin: 0 auto;
    }
    .navbar ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .navbar .main-menu ul {
      display: flex;
      align-items: center;
    }
    .navbar ul a {
      display: flex;
      align-items: center;
      padding: 10px 15px;
      color: var(--dark-color, #333);
      text-decoration: none;
    }
    .navbar ul a:hover {
      color: var(--primary-color, #4891ff);
    }
    .hamburger-button,
    .mobile-menu {
      display: none;
    }
    .hamburger-button {
      padding: 10px;
      border: 0;
      background: none;
      cursor: pointer;
    }
    .hamburger-line {
      width: 30px;
      height: 3px;
      margin: 6px 0;
      background: var(--dark-color, #333);
    }

    @media (max-width: 670px) {
      .navbar .main-menu {
        display: none;
      }
      .hamburger-button {
        display: block;
      }
      .navbar .mobile-menu {
        position: fixed;
        top: 0;
        right: -300px;
        z-index: 100;
        display: block;
        width: 250px;
        height: 100%;
        padding-top: 80px;
        background: #fff;
        box-shadow: -5px 0 15px rgba(0, 0, 0, 0.1);
        transition: right 0.3s ease-in-out;
      }
      .navbar .mobile-menu.active {
        right: 0;
      }
      .navbar .mobile-menu ul {
        padding: 0 20px;
      }
      .navbar .mobile-menu li {
        margin: 15px 0;
      }
    }
  `;
  document.head.appendChild(style);

  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.innerHTML = `
    <div class="container">
      <div class="logo">
        <a href="${p}index.html">
          <img src="${p}images/panlogo.svg" alt="logo" />
        </a>
      </div>
      <div class="main-menu">
        <ul>
          <li>
            <a href="${p}index.html">
              <i class="fa-solid fa-house"></i>
            </a>
          </li>
          <li>
            <a href="${p}Calendar/calendar.html">
              <i class="fa-solid fa-calendar-days"></i>
            </a>
          </li>
          <li>
            <button class="auth-btn">
              <i class="fa-solid fa-user"></i>
            </button>
          </li>
        </ul>
      </div>
      <button class="hamburger-button">
        <div class="hamburger-line"></div>
        <div class="hamburger-line"></div>
        <div class="hamburger-line"></div>
      </button>
      <div class="mobile-menu">
        <ul>
          <li>
            <a href="${p}index.html">
              <i class="fa-solid fa-house"></i>
            </a>
          </li>
          <li>
            <a href="${p}Calendar/calendar.html">
              <i class="fa-solid fa-calendar-days"></i>
            </a>
          </li>
          <li>
            <button class="auth-btn">
              <i class="fa-solid fa-user"></i>
            </button>
          </li>
        </ul>
      </div>
    </div>
  `;

  document.currentScript.insertAdjacentElement('afterend', nav);

  nav.querySelector('.hamburger-button').addEventListener('click', function () {
    nav.querySelector('.mobile-menu').classList.toggle('active');
  });

  const authScript = document.createElement('script');
  authScript.type = 'module';
  authScript.src = `${p}auth/google-auth.js`;
  document.head.appendChild(authScript);
})();
