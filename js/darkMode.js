const darkModeToggle = document.getElementById("darkModeToggle");
      const prefersDarkScheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
      );
      const currentTheme = localStorage.getItem("theme");

      const sunIcon = `<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2.2"/>
        <path d="M12 2V4M12 20V22M4.92993 4.92993L6.33999 6.33999M17.6599 17.6599L19.0699 19.0699M2 12H4M20 12H22M6.33999 17.6599L4.92993 19.0699M19.0699 4.92993L17.6599 6.33999" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`;
      const moonIcon = `<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;

      if (
        currentTheme === "dark" ||
        (!currentTheme && prefersDarkScheme.matches)
      ) {
        document.body.classList.add("dark-mode");
        updateButton(true);
      } else {
        updateButton(false);
      }

      darkModeToggle.addEventListener("click", () => {
        const isDark = document.body.classList.toggle("dark-mode");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        updateButton(isDark);
      });

      // 图标表示当前所处模式：太阳=日间，月亮=夜间；点击可切换
      function updateButton(isDark) {
        darkModeToggle.innerHTML = isDark ? moonIcon : sunIcon;
        const label = isDark
          ? "当前夜间模式，点击切换日间模式"
          : "当前日间模式，点击切换夜间模式";
        darkModeToggle.title = label;
        darkModeToggle.setAttribute("aria-label", label);
      }
